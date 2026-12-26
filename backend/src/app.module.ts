import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CustomerModule } from './modules/customer/customer.module';
import { AdminModule } from './modules/admin/admin.module';
import { SalesModule } from './modules/sales/sales.module';
import { BranchModule } from './modules/branch/branch.module';
import { DoctorModule } from './modules/doctor/doctor.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { CustomerPortalModule } from './modules/customer-portal/customer-portal.module';
import { InvoiceModule } from './modules/invoice/invoice.module';
import { databaseOptions } from './database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ...databaseOptions(configService),
        synchronize:
          configService.get('NODE_ENV') === 'development' &&
          configService.get('DATABASE_SYNCHRONIZE', 'true') === 'true',
        logging: configService.get('NODE_ENV') === 'development',
      }),

      inject: [ConfigService],
    }),
    AuthModule,
    CustomerModule,
    AdminModule,
    SalesModule,
    BranchModule,
    DoctorModule,
    AppointmentModule,
    CustomerPortalModule,
    InvoiceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
