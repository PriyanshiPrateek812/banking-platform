import { Controller, Get, Param, ParseUUIDPipe, Query } from "@nestjs/common";
import { TransferAuditsService } from "./transfer-audit.service";
import { FindTransferAuditDto } from "./dto/transfer-audit.dto";
import { AuditMetaData } from "./interfaces/audit-data.interface";
import { TransferAudit } from "./entities/transfer-audit.entity";

@Controller('transfers-audit')
export class TransferAuditsController{
    constructor(
        private readonly auditServices: TransferAuditsService,
    ){}

    @Get()
    findAll(@Query() filters: FindTransferAuditDto): Promise<AuditMetaData>{
        return this.auditServices.findAll(filters);
    }
    
    @Get('transfer/:id')
    findByTransferId(@Param('id', ParseUUIDPipe) id: string): Promise<TransferAudit[]>{
        return this.auditServices.findByTransferId(id);
    }

    @Get(':id')
    findById(@Param('id', ParseUUIDPipe) id: string): Promise<TransferAudit>{
        return this.auditServices.findById(id);
    }
}