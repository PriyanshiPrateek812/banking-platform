import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { FindCustomerDto } from './dto/find-customer.dto';
import { PaginatedCustomers } from './interfaces/paginated-customers.interface';
import { CustomerSortBy } from './enums/customer-sort-by.enum';
import { SortOrder } from './enums/customer-sort-order.enum';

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

    // findAll(): Promise<Customer[]>{
    //     return this.customerRepo.find();
    // }

    private buildCustomerQuery(
        filters: FindCustomerDto
    ): SelectQueryBuilder<Customer>{
        const query = this.customerRepo.createQueryBuilder('c');

        //wildcard+ILIKE
        if(filters.name){
            query.andWhere('c.name ILIKE :name',{
                name: `%${filters.name}%`,
            })
        }

        if(filters.city){
            query.andWhere('c.city = :city',{
                city: filters.city,
            });
        }
        
        if(filters.state){
            query.andWhere('c.state = :state',{
                state: filters.state,
            });
        }

        if(filters.status){
            query.andWhere('c.status = :status',{
                status: filters.status,
            })
        }

        if(filters.mobile){
            // console.log("Filters mobile: ", filters.mobile)
            // %2B -> + and %20 -> space
            //As + is decoded to a space
            query.andWhere('c.mobile = :mobile',{
                mobile: filters.mobile,
            })
        }

        //First DTO Validation
        //Next business validation
        if (
            filters.startDate &&
            filters.endDate &&
            new Date(filters.startDate) >= new Date(filters.endDate)
        ) {
            throw new BadRequestException(
                'startDate must be before endDate',
            );
        }   

        if(filters.startDate){
            query.andWhere('c.createdAt >= :startDate',{
                startDate: filters.startDate,
            })
        }

        if(filters.endDate){
            query.andWhere('c.createdAt < :endDate',{
                endDate: filters.endDate,
            })
        }

        const sortBy = filters.sortBy ?? CustomerSortBy.ID; //HELPS IN CONSISTENT ORDERING*
        //The ID provides a consistent tie-breaker when multiple customers have the same name or creation timestamp.
        // Why is consistent ordering important? Imagine two customers have the same creation time. If the database returns them in a different order on each request, page boundaries can shift.
        //A consistent order makes pagination predictable when the underlying data hasn't changed. New inserts or updates can still shift offset-based pages. CURSOR PAGINATION*
        const sortOrder = filters.sortOrder ?? SortOrder.ASC;

        query
        .orderBy(`c.${sortBy}`, sortOrder)
        .addOrderBy('c.id', 'ASC');

        const { page, limit } = filters;
        query.skip((page - 1) * limit);
        query.take(limit);

        return query;
    }

    async findAllByFilters(
        filters: FindCustomerDto
    ): Promise<Customer[]>{
        
        return this.buildCustomerQuery(filters).getMany();
    }

    async findPaginated(
        filters: FindCustomerDto
    ): Promise<PaginatedCustomers>{
        const {page, limit} = filters;
        // const customers = await this.findAllByFilters(filters);
        
        // return {
        //     data: customers,
        //     meta: {
        //         total: customers.length,
        //         page,
        //         limit,
        //         totalPages: Math.ceil(customers.length/limit)
        //     },
        // }
        const query = this.buildCustomerQuery(filters);

        query.orderBy('c.id', 'ASC');

        const [customers, total] = await query.getManyAndCount();

        return {
            data: customers,
            meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            },
        };
        
    }
    async findById(id: string): Promise<Customer>{
        const customer = await this.customerRepo.findOneBy({id});
        if(!customer){
            throw new NotFoundException('Customer not found');
        }
        return customer;
    }
}
