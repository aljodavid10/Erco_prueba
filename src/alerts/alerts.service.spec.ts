import { Test, TestingModule } from '@nestjs/testing';
import { AlertsService } from './alerts.service';
import { PrismaService } from '../prisma/prisma.service';
import { AlertsGateway } from './alerts/alerts.gateway';

describe('AlertsService', () => {
  let service: AlertsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AlertsService, PrismaService, AlertsGateway],
    }).compile();

    service = module.get<AlertsService>(AlertsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
