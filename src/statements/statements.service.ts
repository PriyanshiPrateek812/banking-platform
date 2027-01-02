import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Accounts } from '../accounts/entities/account.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transfer } from '../transfers/entities/transfer.entity';
import { TransferStatus } from '../transfers/enums/transfer-status.enum';
import { FindStatementsDto } from './dto/find-statements.dto';
import { SortOrder } from './enums/sort-order.enum';
import { StatementType } from './enums/statement-type.enum';
import { StatementsMetaData } from './interfaces/StatementsMetaData.interface';

@Injectable()
export class StatementsService {
    constructor(
        @InjectRepository(Accounts)
        private readonly accountRepo: Repository<Accounts>,

        @InjectRepository(Transfer)
        private readonly transferRepo: Repository<Transfer>,
    ) {}

    async findByAccountId(filters: FindStatementsDto): Promise<StatementsMetaData>{
        
        const account = await this.accountRepo.findOneBy({
            id: filters.accountId,
        });

        if(!account){
            throw new NotFoundException('Account not found');
        }

        const query = this.transferRepo.createQueryBuilder('t');
        
        if(filters.type){
            if(filters.type===StatementType.CREDIT){
                query.where('t.destinationAccountId = :accountId',
                    { accountId: account.id },
                );
            }
            else{
                query.where('t.sourceAccountId = :accountId',
                    { accountId: account.id },
                );
            }
        }
        else{
            query.where(
                '(t.sourceAccountId = :accountId OR t.destinationAccountId = :accountId)',
                { accountId: account.id },
            );
        }

        if(
            filters.startDate && 
            filters.endDate &&
            new Date(filters.startDate) >= new Date(filters.endDate)
        ){
            throw new BadRequestException(
                'startDate must be before endDate',
            );
        }

        if(filters.startDate){
            query.andWhere('t.createdAt >= :startDate',{
                startDate: filters.startDate,
            });
        }

        if(filters.endDate){
            query.andWhere('t.createdAt < :endDate',{
                endDate: filters.endDate,
            });
        }

        const sortOrder = filters.sortOrder ?? SortOrder.DESC;
        const status = TransferStatus.COMPLETED;
        const orderBy = 'createdAt';
        const {page, limit} = filters;
        
        query.andWhere('t.status = :status',{
            status: TransferStatus.COMPLETED,
        })
        .orderBy('t.createdAt', sortOrder)
        .addOrderBy('t.id', 'ASC')
        .skip((page-1)*limit)
        .take(limit)
        
        const [transfers, total] = await query.getManyAndCount();
        // console.log("TRANSFERS: ", transfers);
        //Postman doesn't remove undefined valued fields. Nest serializes the response as JSON, and JSON.stringify omits object properties whose value is undefined.
        const transfersList = transfers.map((transfer)=>({
            transferId: transfer.id,
            requestReference: transfer.requestReference,
            type: transfer.sourceAccountId.toLowerCase() === account.id.toLowerCase()
                ? StatementType.DEBIT
                : StatementType.CREDIT,
            amount: transfer.amount,
            createdAt: transfer.createdAt,
        }));

        return {
            data: transfersList,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        }
    }
}
