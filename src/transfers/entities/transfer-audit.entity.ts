import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Transfer } from "./transfer.entity";
import { TransferAuditEvent } from "../enums/transfer-audit-event.enum";

@Entity('transfer_audit')
export class TransferAudit {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column({ type: 'uuid' })
    transferId: string;

    @ManyToOne(()=> Transfer, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({ name: 'transferId' })
    transfer: Transfer;

    @Column({
        type: 'enum',
        enum: TransferAuditEvent,
    })  
    eventType: TransferAuditEvent;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 2,
    })
    sourceBalanceBefore: string;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 2,
    })
    sourceBalanceAfter: string;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 2,
    })
    destinationBalanceBefore: string;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 2,
    })
    destinationBalanceAfter: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;
}