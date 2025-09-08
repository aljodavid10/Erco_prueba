import { Module } from '@nestjs/common';
import { ValidationService } from './validation.service';
import { PrismaService } from '../prisma/prisma.service';
import { ValidationController } from './validation.controller';

@Module({
  providers: [ValidationService, PrismaService],
  controllers: [ValidationController],
})
export class ValidationModule {}
