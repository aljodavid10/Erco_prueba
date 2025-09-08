import { Test, TestingModule } from '@nestjs/testing';
import { ValidationService } from './validation.service';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaServiceMock } from '../../test/__mocks__/prisma.service';

describe('ValidationService with Prisma Mock', () => {
  let service: ValidationService;
  let prisma: PrismaServiceMock;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ValidationService,
        {
          provide: PrismaService,
          useValue: new PrismaServiceMock(),
        },
      ],
    }).compile();

    service = module.get<ValidationService>(ValidationService);
    prisma = module.get<PrismaService>(
      PrismaService,
    ) as unknown as PrismaServiceMock;

    // Reiniciamos los mocks antes de cada test
    jest.clearAllMocks();
  });

  it('usa datos mockeados para histórico', async () => {
    // Usar la hora local correcta (5 en lugar de 10)
    const mockData = [
      { timestamp: new Date('2025-01-01T10:15:00Z'), value: 100 },
      { timestamp: new Date('2025-01-01T10:45:00Z'), value: 100 },
    ];

    prisma.raw_data.findMany.mockResolvedValue(mockData);

    // Usar hora 5 que es la hora local de 10:15 UTC
    const avg = await service['getHistoricalAverage'](1, 5);

    expect(prisma.raw_data.findMany).toHaveBeenCalled();
    expect(avg).toBe(100);
  });

  it('clasifica un valor negativo como cuarentena', async () => {
    prisma.raw_data.findMany.mockResolvedValue([
      { timestamp: new Date('2025-01-01T10:15:00Z'), value: 100 },
    ]);

    const result = await service.classifyRecord(1, new Date(), -10);
    expect(result).toBe('quarantine');
  });

  it('clasifica como uncertain si no hay datos históricos', async () => {
    prisma.raw_data.findMany.mockResolvedValue([]);

    const result = await service.classifyRecord(
      1,
      new Date('2025-01-01T10:30:00Z'),
      50,
    );
    expect(result).toBe('uncertain');
  });

  it('clasifica como uncertain si valor difiere más del 30% del promedio', async () => {
    prisma.raw_data.findMany.mockResolvedValue([
      { timestamp: new Date('2025-01-01T10:15:00Z'), value: 100 },
    ]);

    const result = await service.classifyRecord(
      1,
      new Date('2025-01-01T10:30:00Z'),
      200,
    );
    expect(result).toBe('uncertain');
  });

  it('clasifica como valid si valor está dentro del rango esperado', async () => {
    prisma.raw_data.findMany.mockResolvedValue([
      { timestamp: new Date('2025-01-01T10:15:00Z'), value: 100 },
    ]);

    const result = await service.classifyRecord(
      1,
      new Date('2025-01-01T10:30:00Z'),
      110,
    );
    expect(result).toBe('valid');
  });
});
