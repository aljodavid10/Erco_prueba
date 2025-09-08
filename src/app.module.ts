import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ValidationModule } from './validation/validation.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { AlertsModule } from './alerts/alerts.module';

@Module({
  imports: [ValidationModule, PrismaModule, AlertsModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
