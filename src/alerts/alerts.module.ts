import { Module } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { AlertsController } from './alerts.controller';
import { AlertsGateway } from './alerts/alerts.gateway';

@Module({
  providers: [AlertsService, AlertsGateway],
  controllers: [AlertsController],
})
export class AlertsModule {}
