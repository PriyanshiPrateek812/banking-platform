import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { Transfer } from './entities/transfer.entity';

@Controller('transfers')
export class TransfersController {
    constructor(
        private readonly transfersService: TransfersService,
    ){}

    @Post()
    create(@Body() dto: CreateTransferDto): Promise<Transfer> {
        return this.transfersService.create(dto);
    }

    @Get()
    findAll(): Promise<Transfer[]>{
        return this.transfersService.findAll();
    }

    @Get('/:id')
    findById(
        //throws 400 Bad Request Err if id is not in valid uuid format
        @Param('id', ParseUUIDPipe) id: string
    ){
        return this.transfersService.findById(id);
    }
}
