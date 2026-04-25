import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AggregatorService } from './aggregator.service';

@Controller()
export class StreamConsumerController {
  counter = 0;
  constructor(private readonly aggregator: AggregatorService) {}

  @MessagePattern('events')
  async handleEvent(@Payload() message: any) {
    console.log(`counter: ${this.counter++}`);
    this.aggregator.processEvent(message);
  }
}
