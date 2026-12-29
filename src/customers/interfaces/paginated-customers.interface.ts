import { Customer } from "../entities/customer.entity";

export interface PaginatedCustomers{
    data: Customer[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}