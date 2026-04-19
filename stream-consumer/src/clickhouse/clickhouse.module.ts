import { Module } from '@nestjs/common';
import { ClickHouseService } from './clickhouse.service';
import { CLICKHOUSE_CLIENT } from './clickhouse.constants';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@clickhouse/client';

@Module({
  providers: [
    {
      provide: CLICKHOUSE_CLIENT,
      useFactory: (configService: ConfigService) =>
        createClient({
          url: configService.getOrThrow<string>('CLICKHOUSE_URL'),
          password: configService.getOrThrow<string>('CLICKHOUSE_PASSWORD'),
          username: configService.getOrThrow<string>('CLICKHOUSE_USERNAME'),
          database: configService.getOrThrow<string>('CLICKHOUSE_DATABASE'),
        }),
      inject: [ConfigService],
    },
    ClickHouseService,
  ],
  exports: [ClickHouseService],
})
export class ClickHouseModule {}
