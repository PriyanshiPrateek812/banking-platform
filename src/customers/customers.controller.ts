import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Controller('customers')
export class CustomersController {
    constructor(private readonly customersService: CustomersService){}

    @Post()
    create(
        @Body() dto: CreateCustomerDto
    ){
        return this.customersService.create(dto);
    }

    @Get()
    findAll(){
        return this.customersService.findAll();
    }

    @Get('/:id')
    findById(
        //throws 400 Bad Request Err if id is not in valid uuid format
        @Param('id', ParseUUIDPipe) id: string
    ){
        return this.customersService.findById(id);
    }
}
