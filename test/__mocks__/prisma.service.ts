export class PrismaServiceMock {
  projects = {
    create: jest.fn(),
    findMany: jest.fn(),
  };

  devices = {
    create: jest.fn(),
    findMany: jest.fn(),
  };

  raw_data = {
    findMany: jest.fn(),
  };

  valid_data = {
    create: jest.fn(),
    findMany: jest.fn(),
  };

  alerts = {
    create: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
  };

  $queryRaw = jest.fn();
  $executeRaw = jest.fn();

  $disconnect = jest.fn();
  $connect = jest.fn();
}
