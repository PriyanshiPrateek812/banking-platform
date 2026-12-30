import { IsDecimal, IsUUID, Matches } from "class-validator";

export class CreateAccountDto{
    @IsUUID()
    customerId: string;

    @Matches(/^\d{1,16}(\.\d{1,2})?$/,{
        message: 'initialBalance must be a non-negative amount with up to 2 decimal places.',
    })
    initialBalance: string;
}