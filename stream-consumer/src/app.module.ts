import { Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { StreamConsumerModule } from './stream-consumer/stream-consumer.module';
import { ClickHouseModule } from './clickhouse/clickhouse.module';
import { join } from 'path';

@Module({
  imports: [
    HttpModule.register({}),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '..', '..', '.env'),
    }),
    StreamConsumerModule,
    ClickHouseModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
        }),
    },
  ],
})
export class AppModule {}
