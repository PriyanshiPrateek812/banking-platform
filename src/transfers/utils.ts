import { BadRequestException } from "@nestjs/common";

export function toPaise(value: string): bigint {
    if (!/^\d{1,16}(\.\d{1,2})?$/.test(value)) {
        throw new BadRequestException('Invalid monetary amount');
    }
    
    const [whole, fraction=''] = value.split('.');

    return(
        BigInt(whole)*100n + BigInt(fraction.padEnd(2, '0'))
    );
}

export function paiseToRupees(value: bigint): string {
    const rupees = value/100n;
    const paise = value%100n;

    return `${rupees}.${paise.toString().padStart(2, '0')}`;
}