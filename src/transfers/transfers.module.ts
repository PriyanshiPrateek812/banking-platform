import { Module } from '@nestjs/common';
import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transfer } from './entities/transfer.entity';
import { Accounts } from '../accounts/entities/account.entity';
import { TransferAudit } from './entities/transfer-audit.entity';
import { TransferAuditsController } from './transfer-audit.controller';
import { TransferAuditsService } from './transfer-audit.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ 
      Transfer, 
      Accounts,
      TransferAudit, 
    ]),
  ],
  controllers: [
    TransfersController,
    TransferAuditsController,
  ],
  providers: [
    TransfersService,
    TransferAuditsService,
  ],
})
export class TransfersModule {}
