import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CustomerStatus } from "./customer-status.enum";

@Entity('customers')
export class Customer{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({length: 100})
    name: string;

    @Column({length: 20})
    mobile: string; //A phone number isn't used in arithmetic. It may contain leading zeros or a country code.

    @Column({ length: 100})
    city: string;

    @Column({ length: 100})
    state: string;

    @Column({
        type: 'enum',
        enum: CustomerStatus,
        default: CustomerStatus.ACTIVE,
    })
    status: CustomerStatus;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;

}