import { Controller, Post, Get } from '@nestjs/common';
import { AlertsService } from './alerts.service';

@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  // Dispara el procesamiento manual de alertas
  @Post('process')
  async processAlerts() {
    return this.alertsService.processAlerts();
  }

  // Consultar alertas registradas
  @Get()
  async getAlerts() {
    return this.alertsService['prisma'].alerts.findMany({
      orderBy: { created_at: 'desc' },
      take: 50,
    });
  }
}
