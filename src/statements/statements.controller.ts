import { Controller, Get, ParseUUIDPipe, Query } from '@nestjs/common';
import { StatementsService } from './statements.service';
import { FindStatementsDto } from './dto/find-statements.dto';

@Controller('statements')
export class StatementsController {
    constructor(
        private readonly statementsService: StatementsService,
    ){}

    @Get()
    findByAccountId(
        @Query() filters: FindStatementsDto,
    ){
        return this.statementsService.findByAccountId(filters);
    }

}
