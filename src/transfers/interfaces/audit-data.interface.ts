import { TransferAudit } from "../entities/transfer-audit.entity";

export interface AuditData{
    data: TransferAudit[],
    meta:{
        total: number,
        page: number,
        limit: number,
        totalPages: number,
    }
}