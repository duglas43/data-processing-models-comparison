import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClickHouseClient } from '@clickhouse/client';
import { CLICKHOUSE_CLIENT } from './clickhouse.constants';

@Injectable()
export class ClickHouseService implements OnModuleInit {
  private resultBuffer: any[] = [];
  private latencyBuffer: any[] = [];

  private readonly BATCH_SIZE = 1000;
  private readonly FLUSH_INTERVAL = 500; // ms

  constructor(
    @Inject(CLICKHOUSE_CLIENT)
    private readonly client: ClickHouseClient,
  ) {}

  onModuleInit() {
    setInterval(() => this.flush(), this.FLUSH_INTERVAL);
  }

  insertResult(data: any) {
    this.resultBuffer.push(data);

    if (this.resultBuffer.length >= this.BATCH_SIZE) {
      this.flushResults();
    }
  }

  insertLatency(data: any) {
    this.latencyBuffer.push(data);

    if (this.latencyBuffer.length >= this.BATCH_SIZE) {
      this.flushLatency();
    }
  }

  private async flush() {
    await Promise.all([this.flushResults(), this.flushLatency()]);
  }

  private async flushResults() {
    if (this.resultBuffer.length === 0) return;

    const batch = this.resultBuffer;
    this.resultBuffer = [];

    await this.client.insert({
      table: 'results',
      values: batch,
      format: 'JSONEachRow',
    });
  }

  private async flushLatency() {
    if (this.latencyBuffer.length === 0) return;

    const batch = this.latencyBuffer;
    this.latencyBuffer = [];

    await this.client.insert({
      table: 'latency_metrics',
      values: batch,
      format: 'JSONEachRow',
    });
  }
}
