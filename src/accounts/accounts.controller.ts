import { Body, Controller, Get, Post } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { Accounts } from './entities/account.entity';

@Controller('account')
export class AccountsController {
    constructor(
        private readonly accountsService: AccountsService,
    ){}

    @Post()
    create(@Body() dto: CreateAccountDto): Promise<Accounts>{
        return this.accountsService.create(dto);
    }

    @Get()
    findAllAccounts(): Promise<Accounts[]>{
        return this.accountsService.findAllAccounts();
    }
}
