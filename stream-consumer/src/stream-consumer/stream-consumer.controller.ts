import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AggregatorService } from './aggregator.service';

@Controller()
export class StreamConsumerController {
  constructor(private readonly aggregator: AggregatorService) {}

  @MessagePattern('events')
  async handleEvent(@Payload() message: any) {
    console.log('Received message:', message);

    await this.aggregator.processEvent(message);
  }
}
