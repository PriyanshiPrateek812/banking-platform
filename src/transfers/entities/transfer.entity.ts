import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { TransferStatus } from "../enums/transfer-status.enum";
import { Accounts } from "../../accounts/entities/account.entity";

@Entity('transfer')
export class Transfer{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    sourceAccountId: string;

    @Column({ type: 'uuid' })
    destinationAccountId: string;

    @ManyToOne(() => Accounts, {
        nullable: false,
        onDelete: 'RESTRICT', //prevents deleting an account while transfers reference it.
    })
    @JoinColumn({ name: 'sourceAccountId' })
    sourceAccount: Accounts;

    @ManyToOne(() => Accounts, {
        nullable: false,
        onDelete: 'RESTRICT', 
    })
    @JoinColumn({ name: 'destinationAccountId' })
    destinationAccount: Accounts;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 2,
        default: 0,
    })
    amount: string;

    @Column({ 
        type: 'enum', 
        enum: TransferStatus,
    })
    status: TransferStatus;

    @Column({
        type: 'varchar',
        length: 100,
        unique: true,
    })
    requestReference: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;

}