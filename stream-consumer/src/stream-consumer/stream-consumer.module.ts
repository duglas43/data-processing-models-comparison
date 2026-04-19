import { Module } from '@nestjs/common';
import { StreamConsumerController } from './stream-consumer.controller';
import { AggregatorService } from './aggregator.service';
import { ClickHouseModule } from 'src/clickhouse/clickhouse.module';

@Module({
  imports: [ClickHouseModule],
  controllers: [StreamConsumerController],
  providers: [AggregatorService],
})
export class StreamConsumerModule {}
