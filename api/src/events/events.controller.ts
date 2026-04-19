import { Body, Controller, Post } from '@nestjs/common';
import { CreateEventDto } from './dtos';
import { EventsService } from './events.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  async create(@Body() dto: CreateEventDto) {
    return this.eventsService.create(dto);
  }
}
