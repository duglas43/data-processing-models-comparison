import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AsyncMicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config/dist/config.service';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<AsyncMicroserviceOptions>(
    AppModule,
    {
      useFactory: (configService: ConfigService) => ({
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [configService.getOrThrow('KAFKA_BROKER')],
          },
          consumer: {
            groupId: configService.getOrThrow('KAFKA_GROUP_ID'),
          },
        },
      }),
      inject: [ConfigService],
    },
  );
  await app.listen();
}
bootstrap();
