import { StatementType } from "../enums/statement-type.enum"

export interface StatementItem{
    transferId: string,
    requestReference: string,
    type: StatementType,
    amount: string,
    createdAt: Date,
}

export interface StatementsMetaData{
    data: StatementItem[],
    meta: {
        total: number,
        page: number,
        limit: number,
        totalPages: number,
    }

}