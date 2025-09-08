import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { alert_type_enum } from '@prisma/client';
import { AlertsGateway } from './alerts/alerts.gateway';

@Injectable()
export class AlertsService {
  constructor(
    private prisma: PrismaService,
    private gateway: AlertsGateway,
  ) {}

  // Detectar 3 registros consecutivos en cuarentena
  private async checkQuarantineConsecutive(deviceId: number) {
    const records = await this.prisma.raw_data.findMany({
      where: { device_id: deviceId },
      orderBy: { timestamp: 'desc' },
      take: 3,
    });

    if (
      records.length === 3 &&
      records.every((r) => r.classification === 'quarantine')
    ) {
      await this.createAlert(
        deviceId,
        'quarantine_consecutive',
        '3 registros consecutivos en cuarentena',
      );
    }
  }

  // Detectar delta negativo
  private async checkNegativeDelta(deviceId: number) {
    const records = await this.prisma.raw_data.findMany({
      where: { device_id: deviceId },
      orderBy: { timestamp: 'desc' },
      take: 2,
    });

    if (records.length === 2) {
      const [latest, prev] = records;
      if (Number(latest.value) < Number(prev.value)) {
        await this.createAlert(
          deviceId,
          'negative_delta',
          'Delta negativo detectado',
        );
      }
    }
  }

  // Detectar valor congelado más de 1 hora
  private async checkFrozenValue(deviceId: number) {
    const records = await this.prisma.raw_data.findMany({
      where: { device_id: deviceId },
      orderBy: { timestamp: 'desc' },
      take: 5, // últimos 5 registros = 75 min (15 min cada uno)
    });

    if (records.length === 5) {
      const allEqual = records.every((r) => r.value === records[0].value);
      if (allEqual) {
        await this.createAlert(
          deviceId,
          'frozen_value',
          'Valor congelado por más de 1 hora',
        );
      }
    }
  }

  // Crear alerta en DB
  private async createAlert(
    deviceId: number,
    type: alert_type_enum,
    description: string,
  ) {
    const exists = await this.prisma.alerts.findFirst({
      where: { device_id: deviceId, type, description },
      orderBy: { created_at: 'desc' },
    });

    if (
      !exists ||
      (exists &&
        exists.created_at &&
        Date.now() - exists.created_at.getTime() > 60_000)
    ) {
      const alert = await this.prisma.alerts.create({
        data: { device_id: deviceId, type, description },
      });

      // 🚀 Emitir alerta en tiempo real
      this.gateway.sendAlert(alert);
    }
  }

  // Procesar alertas para todos los dispositivos
  async processAlerts() {
    const devices = await this.prisma.devices.findMany();
    for (const device of devices) {
      await this.checkQuarantineConsecutive(device.id);
      await this.checkNegativeDelta(device.id);
      await this.checkFrozenValue(device.id);
    }
    return { message: 'Procesamiento de alertas completado' };
  }
}
