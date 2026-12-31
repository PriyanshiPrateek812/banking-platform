import { Module } from '@nestjs/common';
import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transfer } from './entities/transfer.entity';
import { Accounts } from '../accounts/entities/account.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ Transfer, Accounts ]),
  ],
  controllers: [TransfersController],
  providers: [TransfersService]
})
export class TransfersModule {}
