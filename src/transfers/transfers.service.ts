import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, QueryFailedError } from 'typeorm';

import { Accounts } from '../accounts/entities/account.entity';
import { Transfer } from './entities/transfer.entity';
import { TransferStatus } from './enums/transfer-status.enum';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { paiseToRupees, toPaise } from './utils';
import { TransferAudit } from './entities/transfer-audit.entity';
import { TransferAuditEvent } from './enums/transfer-audit-event.enum';

@Injectable()
export class TransfersService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateTransferDto): Promise<Transfer> {
    //My transfer service uses PostgreSQL transactions through TypeORM. It locks both account rows using pessimistic write locks, acquiring them in a consistent order to reduce deadlocks. It checks balances after acquiring the locks, updates both accounts, and saves the transfer within the same transaction. If an operation fails before commit, the transaction rolls back.
    const sourceId = dto.sourceAccountId.toLowerCase();
    const destinationId = dto.destinationAccountId.toLowerCase();

    // 1. Validate business rules

    if (sourceId === destinationId) {
      throw new BadRequestException(
        'Source and destination accounts must be different',
      );
    }

    const amount = toPaise(dto.amount);

    if (amount <= 0n) {
      throw new BadRequestException(
        'Transfer amount must be greater than zero',
      );
    }
    
    try {
      // 2. Start database transaction

      return await this.dataSource.transaction(async (manager) => {
        const accountRepo = manager.getRepository(Accounts);
        const transferRepo = manager.getRepository(Transfer);
        const auditRepo = manager.getRepository(TransferAudit);

        // 3. Check whether this request already exists

        const existingTransfer = await transferRepo.findOneBy({
          requestReference: dto.requestReference,
        });

        if (existingTransfer) {
          return this.handleExistingTransfer(existingTransfer, dto);
        }

        // 4. Lock accounts in a consistent order

        const accountIds = [
          sourceId,
          destinationId,
        ].sort();

        const accounts = new Map<string, Accounts>();

        for (const id of accountIds) {
          const account = await accountRepo
            .createQueryBuilder('account')
            .setLock('pessimistic_write')
            .where('account.id = :id', { id })
            .getOne();

          if (!account) {
            throw new NotFoundException(
              `Account not found: ${id}`,
            );
          }

          accounts.set(account.id, account);
        }
        // 4.1 Check again for existing transfer after acquiring locks to handle concurrent requests
        const existingTransfer2 = await transferRepo.findOneBy({
          requestReference: dto.requestReference,
        });

        if (existingTransfer2) {
          return this.handleExistingTransfer(existingTransfer2, dto);
        }
        // 5. Get source and destination accounts

        const source = accounts.get(sourceId);
        const destination = accounts.get(destinationId);

        if (!source || !destination) {
          throw new NotFoundException('Account not found');
        }

        // 6. Convert balances into integer paise

        const sourceBalance = toPaise(source.balance);
        const destinationBalance = toPaise(destination.balance);

        // 7. Check sufficient balance

        if (sourceBalance < amount) {
          throw new BadRequestException('Insufficient balance');
        }

        const newSourceBalance = sourceBalance - amount;

        const newDestinationBalance =
          destinationBalance + amount;

        // numeric(18,2) supports at most this many paise.

        if (newDestinationBalance > 999999999999999999n) {
          throw new BadRequestException(
            'Destination balance exceeds the supported limit',
          );
        }

        // 8. Update balances

        source.balance = paiseToRupees(newSourceBalance);

        destination.balance = paiseToRupees(
          newDestinationBalance,
        );

        await accountRepo.save(source);

        await accountRepo.save(destination);

        // 9. Create transfer record

        const transfer = transferRepo.create({
          sourceAccountId: sourceId,
          destinationAccountId: destinationId,
          amount: paiseToRupees(amount),
          requestReference: dto.requestReference,
          status: TransferStatus.COMPLETED,
        });

        // 10. Save transfer

        const savedTransfer = await transferRepo.save(transfer);

        // 11. Save audit record 
        const audit = auditRepo.create({
          transferId: savedTransfer.id,
          eventType: TransferAuditEvent.COMPLETED,

          sourceBalanceBefore: paiseToRupees(sourceBalance),
          sourceBalanceAfter: paiseToRupees(newSourceBalance),

          destinationBalanceBefore: paiseToRupees(destinationBalance),
          destinationBalanceAfter: paiseToRupees(newDestinationBalance),
        })
        await auditRepo.save(audit);
        return savedTransfer;
// Save source
//     ↓
// Save destination
//     ↓
// Save transfer
//     ↓
// Return from callback
//     ↓
// TypeORM sends COMMIT
//     ↓
// PostgreSQL releases locks
//     ↓
// Transaction promise resolves
//If an error occurs, PostgreSQL releases the locks when the transaction rolls back.
      });

      // TypeORM commits before the transaction promise resolves.
    } catch (error) {
      // 12. Handle a duplicate reference inserted concurrently.
      // The failed transaction has already been rolled back.

      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        const existingTransfer = await this.dataSource
          .getRepository(Transfer)
          .findOneBy({
            requestReference: dto.requestReference,
          });

        if (existingTransfer) {
          return this.handleExistingTransfer(existingTransfer, dto);
        }
      }

      // Preserve NestJS exceptions and unexpected database errors.
      throw error;
    }
  }

  private handleExistingTransfer(
    transfer: Transfer,
    dto: CreateTransferDto,
  ): Transfer {
    const sameRequest =
      transfer.sourceAccountId ===
        dto.sourceAccountId.toLowerCase() &&
      transfer.destinationAccountId ===
        dto.destinationAccountId.toLowerCase() &&
      toPaise(transfer.amount) === toPaise(dto.amount);

    if (!sameRequest) {
      throw new ConflictException(
        'Request reference was already used for a different transfer',
      );
    }

    if (transfer.status !== TransferStatus.COMPLETED) {
      throw new ConflictException(
        'Transfer with this reference is not completed',
      );
    }

    return transfer;
  }

  findAll(): Promise<Transfer[]> {
    return this.dataSource.getRepository(Transfer).find();
  }

  async findById(id: string): Promise<Transfer> {
    const transfer = await this.dataSource.getRepository(Transfer).findOneBy({id});
    if(!transfer){
      throw new NotFoundException('Transfer not found');
    }
    return transfer;
  }
}