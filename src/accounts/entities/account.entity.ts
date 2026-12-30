import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Customer } from "../../customers/entities/customer.entity";

@Entity('account')
@Check('Check_accounts_balance_nonnegative', '"balance">=0') //For PG to enforce this in case of updation
export class Accounts{
    
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    customerId: string; //A foreign key is a database constraint that requires a reference to match a key in another table.

    //Many accounts can belong to one customer.
    @ManyToOne(()=> Customer, {
        nullable: false, //every account must belong to a customer.
    })
    @JoinColumn({name: 'customerId'}) //customerId is a foreign key referencing customers.id.
    customer: Customer;

    @Column({
        type: 'numeric',
        precision: 18, //total number of decimal digits
        scale: 2, //number of digits after the decimal points
        default: 0,
    })
    balance: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;

}