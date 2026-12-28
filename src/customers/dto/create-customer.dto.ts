import { IsNotEmpty, IsString, MaxLength } from "class-validator";
import { Trim } from "../../common/decorators/trim.decorator";

export class CreateCustomerDto {

    @Trim()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @Trim()
    @IsString({message: "Mobile number should be a string"})
    @IsNotEmpty()
    @MaxLength(20)
    mobile: string;

    @Trim()
    @IsString()
    @IsNotEmpty() //Value cannot be empty, null or undefined -> Value can be " "
    @MaxLength(100)
    city: string;

    @Trim()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    state: string;
}
//Without validations we can get QueryFailedErr: like value too long etc...