import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Accounts } from './entities/account.entity';
import { Repository } from 'typeorm';
import { Customer } from '../customers/entities/customer.entity';
import { CreateAccountDto } from './dto/create-account.dto';

@Injectable()
export class AccountsService {
    constructor(
        @InjectRepository(Accounts)
        private readonly accountRepo: Repository<Accounts>,

        @InjectRepository(Customer)
        private readonly customerRepo: Repository<Customer>,
    ){}

    async create(dto: CreateAccountDto): Promise<Accounts>{
        const customer = await this.customerRepo.findOneBy({
            id: dto.customerId,
        });

        if(!customer){
            throw new NotFoundException('Customer not found');
        }

        const account = this.accountRepo.create({
            customerId: customer.id,
            balance: dto.initialBalance,
        });

        return this.accountRepo.save(account);
    }

    findAllAccounts(): Promise<Accounts[]>{
        return this.accountRepo.find();
    }
}
