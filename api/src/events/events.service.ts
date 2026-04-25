import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { CreateEventDto } from './dtos';
import { EventMessage } from './events/event.message';
import { ClientKafka } from '@nestjs/microservices';
import { EVENTS_KAFKA_CLIENT, EVENTS_TOPIC } from './events.constants';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    private readonly dataSource: DataSource,
    @Inject(EVENTS_KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
  ) {}

  public async onModuleInit() {
    await this.dataSource.query(`CREATE TABLE IF NOT EXISTS events_progress (
    id INT PRIMARY KEY,
    last_timestamp BIGINT
    );
    INSERT INTO events_progress (id, last_timestamp)
    VALUES (1, 0)
    ON CONFLICT (id) DO NOTHING;
`);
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

    this.kafkaClient.emit(EVENTS_TOPIC, eventMessage);

    return entity;
  }
}
