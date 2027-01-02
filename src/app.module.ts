import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersModule } from './customers/customers.module';
import { AccountsModule } from './accounts/accounts.module';
import { TransfersModule } from './transfers/transfers.module';
import { StatementsModule } from './statements/statements.module';

@Module({
  imports: [
    //Loads the application's environment configuration.
    ConfigModule.forRoot({
      isGlobal: true, 
    }),

    //Configures the database connection using ConfigService.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',

        host: config.getOrThrow<string>('DB_HOST'),

        port: Number(config.getOrThrow<string>('DB_PORT')),

        username: config.getOrThrow<string>('DB_USERNAME'),

        password: config.getOrThrow<string>('DB_PASSWORD'),

        database: config.getOrThrow<string>('DB_NAME'),

        autoLoadEntities: true,

        //TypeORM automatically updates the database schema based on entity definitions.
        // Use this only for your disposable local learning database. Schema synchronization can alter or remove existing data. We'll replace it with migrations before treating the project as deployment-ready.
        synchronize: true,
      }),
    }),

    CustomersModule,

    AccountsModule,

    TransfersModule,

    StatementsModule,
  ],
})
export class AppModule {}