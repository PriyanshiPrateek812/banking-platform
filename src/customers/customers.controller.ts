import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { FindCustomerDto } from './dto/find-customer.dto';

@Controller('customers')
export class CustomersController {
    constructor(private readonly customersService: CustomersService){}

    @Post()
    create(
        @Body() dto: CreateCustomerDto
    ){
        return this.customersService.create(dto);
    }

    // @Get()
    // findAll(){
    //     return this.customersService.findAll();
    // }

    @Get()
    findAllByFilters(@Query() filters: FindCustomerDto){
        // console.log("QUERY: ", filterDto);
        return this.customersService.findAllByFilters(filters);
    }

    //Putting fixed routes before parameter routes is a standard convention.
    @Get('meta')
    findWithMetaData(@Query() filters: FindCustomerDto){
        return this.customersService.findWithMetaData(filters);
    }

    @Get('/:id')
    findById(
        //throws 400 Bad Request Err if id is not in valid uuid format
        @Param('id', ParseUUIDPipe) id: string
    ){
        return this.customersService.findById(id);
    }
}
