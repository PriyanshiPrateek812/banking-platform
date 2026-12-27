import { Injectable } from '@nestjs/common';

@Injectable()
export class CustomersService {
    getCustomers(){
        return[
            {
                "id": 1,
                "name": "Aarav Sharma",
                "city": "Pune"
            },
            {
                "id": 2,
                "name": "Meera Shah",
                "city": "Mumbai"
            }
        ]
    }
}
