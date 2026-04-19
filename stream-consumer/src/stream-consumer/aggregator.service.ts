import { Injectable } from '@nestjs/common';
import { ClickHouseService } from 'src/clickhouse/clickhouse.service';

function toClickhouseDate(date: Date) {
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

type WindowData = {
  eventsCount: number;
  users: Set<string>;
  revenue: number;
};

@Injectable()
export class AggregatorService {
  private windowSize = 10_000;
  private windows = new Map<number, WindowData>();

  constructor(private readonly clickhouse: ClickHouseService) {}

  async processEvent(event: any) {
    const now = Date.now();

    await this.clickhouse.insertLatency({
      architecture: 'stream',
      event_id: event.eventId,
      event_time: toClickhouseDate(new Date(event.timestamp)),
      processed_at: toClickhouseDate(new Date()),
      latency_ms: Date.now() - event.timestamp,
    });

    const windowStart =
      Math.floor(event.timestamp / this.windowSize) * this.windowSize;

    if (!this.windows.has(windowStart)) {
      this.windows.set(windowStart, {
        eventsCount: 0,
        users: new Set(),
        revenue: 0,
      });
    }

    const w = this.windows.get(windowStart)!;

    w.eventsCount++;
    w.users.add(event.userId);

    if (event.eventType === 'purchase') {
      w.revenue += event.price || 0;
    }

    await this.flush();
  }

  private async flush() {
    const now = Date.now();

    for (const [start, data] of this.windows.entries()) {
      if (now - start > this.windowSize) {
        await this.clickhouse.insertResult({
          window_start: toClickhouseDate(new Date(start)),
          window_end: toClickhouseDate(new Date(start + this.windowSize)),
          architecture: 'stream',
          events_count: data.eventsCount,
          unique_users: data.users.size,
          total_revenue: data.revenue,
          created_at: toClickhouseDate(new Date()),
        });

        this.windows.delete(start);
      }
    }
  }
}
