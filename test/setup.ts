import { PrismaServiceMock } from './__mocks__/prisma.service';

jest.mock('../src/prisma/prisma.service', () => ({
  PrismaService: PrismaServiceMock,
}));
