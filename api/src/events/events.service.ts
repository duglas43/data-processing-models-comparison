import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDto } from './dtos';
import { EventMessage } from './events/event.message';
import { ClientKafka } from '@nestjs/microservices';
import { EVENTS_KAFKA_CLIENT, EVENTS_TOPIC } from './events.constants';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class EventsService implements OnModuleInit {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @Inject(EVENTS_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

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

    await lastValueFrom(this.kafkaClient.emit(EVENTS_TOPIC, eventMessage));

    return entity;
  }
}
