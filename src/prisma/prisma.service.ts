import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    try {
      await this.$connect();
      console.log('Connected to PostgreSQL');
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error connecting to PostgreSQL:', error.message);
      } else {
        console.error('Error connecting to PostgreSQL:', String(error));
      }
    }
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
