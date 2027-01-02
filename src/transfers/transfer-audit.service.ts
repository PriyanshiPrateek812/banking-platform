import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { TransferAudit } from "./entities/transfer-audit.entity";
import { Repository } from "typeorm";
import { AuditMetaData } from "./interfaces/audit-data.interface";
import { FindTransferAuditDto } from "./dto/transfer-audit.dto";

@Injectable()
export class TransferAuditsService{
    constructor(
        @InjectRepository(TransferAudit)
        private readonly auditRepo: Repository<TransferAudit>,
    ){}
    
    async findAll(filters: FindTransferAuditDto): Promise<AuditMetaData>{
        const {page, limit} = filters;
        const [data, total] = await this.auditRepo.findAndCount({
            order:{
                createdAt: 'DESC',
                id: 'ASC',
            },
            skip: (page-1)*limit,
            take: limit,
        });

        return{
            data,
            meta:{
                total,
                page,
                limit,
                totalPages: Math.ceil(total/limit),
            }
        }
    }

    async findById(id: string): Promise<TransferAudit>{
        const audit = await this.auditRepo.findOneBy({id});
        if(!audit){
            throw new NotFoundException('Transfer audit not found');
        }
        return audit;
    }

    findByTransferId(transferId: string): Promise<TransferAudit[]>{
        return this.auditRepo.find({
            where: {transferId},
            order: {createdAt: 'ASC'},
        })
    }
}