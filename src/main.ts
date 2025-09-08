import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { envConfig, validateEnvironment } from './config/env.config';

async function bootstrap() {
  // Validar variables de entorno
  validateEnvironment();

  const app = await NestFactory.create(AppModule);

  // Configurar CORS globalmente
  app.enableCors({
    origin: envConfig.allowedOrigins,
    credentials: true,
  });

  await app.listen(envConfig.port);
  console.log(
    `🚀 Application is running on: http://localhost:${envConfig.port}`,
  );
}
bootstrap().catch((error) => {
  console.error('Error starting the application:', error);
  process.exit(1);
});
