import { Module } from '@nestjs/common';
import { StatementsController } from './statements.controller';
import { StatementsService } from './statements.service';
import { Accounts } from '../accounts/entities/account.entity';
import { Transfer } from '../transfers/entities/transfer.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Transfer, 
      Accounts,
    ]),
  ],
  controllers: [StatementsController],
  providers: [StatementsService]
})
export class StatementsModule {}
