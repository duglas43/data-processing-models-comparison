import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';
import { EventType } from '../enums';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Index()
  @Column()
  public userId: string;

  @Index()
  @Column()
  public productId: string;

  @Column({
    type: 'enum',
    enum: EventType,
  })
  public eventType: EventType;

  @Column({ type: 'decimal', nullable: true })
  public price?: number;

  @Index()
  @Column({ type: 'bigint' })
  public timestamp: number; // event time (ms)

  @Column({ type: 'bigint' })
  public createdAt: number; // ingestion time (ms)
}
