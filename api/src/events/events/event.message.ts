import { EventType } from '../enums';

export interface EventMessage {
  eventId: string;
  userId: string;
  productId: string;
  eventType: EventType;
  price?: number;

  timestamp: number; // когда событие произошло
  producedAt: number; // когда отправили в Kafka
}
