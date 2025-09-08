import { Controller, Post, Body } from '@nestjs/common';
import { ValidationService } from './validation.service';

@Controller('validation')
export class ValidationController {
  constructor(private readonly validationService: ValidationService) {}

  @Post()
  async validate(
    @Body('deviceId') deviceId: number,
    @Body('value') value: number,
  ) {
    const result = await this.validationService.classifyRecord(
      deviceId,
      new Date(),
      value,
    );
    return { classification: result };
  }
}
