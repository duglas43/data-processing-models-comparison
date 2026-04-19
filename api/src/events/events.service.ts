import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDto } from './dtos';
import { EventMessage } from './events/event.message';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  async create(dto: CreateEventDto) {
    const now = Date.now();

    const entity = this.eventRepository.create({
      ...dto,
      timestamp: now,
      createdAt: now,
    });

    await this.eventRepository.save(entity);

    const eventMessage: EventMessage = {
      eventId: entity.id,
      ...dto,
      timestamp: entity.timestamp,
      producedAt: Date.now(),
    };

    // TODO: kafkaProducer.send(eventMessage)

    return entity;
  }
}
