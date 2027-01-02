import { IsDateString, IsEnum, IsInt, IsOptional, IsUUID, Max, Min } from "class-validator";
import { StatementType } from "../enums/statement-type.enum";
import { Type } from "class-transformer";
import { SortOrder } from "../enums/sort-order.enum";

export class FindStatementsDto{
    @IsUUID()
    accountId: string;

    @IsOptional()
    @IsEnum(StatementType)
    type?: StatementType;

    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder?: SortOrder;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    //endDate?: string is TypeScript-only. @IsOptional() tells runtime validation to skip date validation when endDate is missing/""/null/undefined.
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @Type(()=> Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(()=> Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number=10;
    
}