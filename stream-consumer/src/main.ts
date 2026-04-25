import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AsyncMicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config/dist/config.service';
import { performance } from 'perf_hooks';
const elu = performance.eventLoopUtilization();

setInterval(() => {
  const current = performance.eventLoopUtilization(elu);
  console.log(current.utilization.toFixed(2));
}, 1000);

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
