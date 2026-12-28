import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { Repository } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepo: Repository<Customer>,
        //A repository provides methods for interacting with a particular entity. Nest supplies the repository associated with the Customer entity. This lets the service work with database operations through an injected dependency.
    ){}
    
    create(dto: CreateCustomerDto): Promise<Customer>{
        const customer = this.customerRepo.create({
            name: dto.name,
            mobile: dto.mobile,
            city: dto.city,
            state: dto.state,
        });
        return this.customerRepo.save(customer);
    }

    findAll(): Promise<Customer[]>{
        return this.customerRepo.find();
    }

    async findById(id: string): Promise<Customer>{
        const customer = await this.customerRepo.findOneBy({id});
        if(!customer){
            throw new NotFoundException('Customer not found');
        }
        return customer;
    }
}
