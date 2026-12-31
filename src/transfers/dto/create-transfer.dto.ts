import { IsNotEmpty, IsString, IsUUID, Matches, MaxLength } from "class-validator"

export class CreateTransferDto {

    @IsUUID()
    sourceAccountId: string;

    @IsUUID()
    destinationAccountId: string;

    @Matches(/^(?!0+(\.0{1,2})?$)\d{1,16}(\.\d{1,2})?$/,{
        message: 'Transfer amount must be greater than 0 with up to 2 decimal places.',
    })
    amount: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    requestReference: string;
}