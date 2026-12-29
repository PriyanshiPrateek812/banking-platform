import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { CustomerStatus } from "../entities/customer-status.enum";
import { Type } from "class-transformer";
import { CustomerSortBy } from "../enums/customer-sort-by.enum";
import { SortOrder } from "../enums/customer-sort-order.enum";

export class FindCustomerDto{

    //For Filters:

    //ordering is only for readability
    @IsOptional() //tells the runtime validator to skip validation when the value is missing or null.
    @IsString()
    name?: string; //name?: for telling TS that name can be absent

    @IsOptional()
    @IsString()
    mobile?: string;

    @IsOptional()
    @IsString()
    city?: string;

    @IsOptional()
    @IsString()
    state?: string;

    @IsOptional()
    @IsEnum(CustomerStatus)
    status?: CustomerStatus;

    //For Pagination:

    //transformation happens before validation in NestJS's ValidationPipe. The written order doesn't determine the validation sequence here.
    @IsOptional()
    @Type(()=>Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(()=>Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;

    @IsOptional()
    @IsEnum(CustomerSortBy)
    sortBy?: CustomerSortBy;

    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder?: SortOrder;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

}