import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';

// Mantenha os imports que você já tem...
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MachinesModule } from './modules/machines/machines.module';
import { WorkOrdersModule } from './modules/work-orders/work-orders.module';
import { MaintenancePlansModule } from './modules/maintenance-plans/maintenance-plans.module';
import { PartsModule } from './modules/parts/parts.module';
import { ReportsModule } from './modules/reports/reports.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { MetricsModule } from './modules/metrics/metrics.module'; // <--- ADICIONE ESTE

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    AuthModule,
    UsersModule,
    MachinesModule,
    WorkOrdersModule,
    MaintenancePlansModule,
    PartsModule,
    ReportsModule,
    DashboardModule,
    MetricsModule, // <--- ADICIONE ESTE NA LISTA
  ],
})
export class AppModule {}