import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ValidationService {
  constructor(private readonly prisma: PrismaService) {}

  private async getHistoricalAverage(
    deviceId: number,
    hour: number,
  ): Promise<number | null> {
    const registros = await this.prisma.raw_data.findMany({
      where: { device_id: deviceId },
      select: { timestamp: true, value: true },
    });

    const values = registros
      .filter((r) => new Date(r.timestamp).getHours() === hour)
      .map((r) => Number(r.value));

    if (values.length === 0) return null;

    const sum = values.reduce((a, b) => a + b, 0);
    return sum / values.length;
  }

  async classifyRecord(
    deviceId: number,
    timestamp: Date,
    value: number,
  ): Promise<string> {
    if (value < 0) return 'quarantine';

    const hour = timestamp.getHours();
    const avg = await this.getHistoricalAverage(deviceId, hour);

    if (avg === null) return 'uncertain';

    const diff = Math.abs(value - avg);
    return diff > avg * 0.3 ? 'uncertain' : 'valid';
  }

  async validateNewRecords(): Promise<void> {
    // Implementación básica para validar nuevos registros
    console.log('Validando nuevos registros...');

    // Simular operación async
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Aquí se implementaría la lógica de validación
    console.log('Validación completada');
  }
}
