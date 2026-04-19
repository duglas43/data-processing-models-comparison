import { Inject, Injectable } from '@nestjs/common';
import { ClickHouseClient } from '@clickhouse/client';
import { CLICKHOUSE_CLIENT } from './clickhouse.constants';

@Injectable()
export class ClickHouseService {
  public constructor(
    @Inject(CLICKHOUSE_CLIENT)
    private readonly client: ClickHouseClient,
  ) {}

  async insertResult(data: any) {
    await this.client.insert({
      table: 'results',
      values: [data],
      format: 'JSONEachRow',
    });
  }

  async insertLatency(data: any) {
    await this.client.insert({
      table: 'latency_metrics',
      values: [data],
      format: 'JSONEachRow',
    });
  }
}
