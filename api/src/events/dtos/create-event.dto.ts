import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { EventType } from '../enums';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEventDto {
  @IsString()
  @ApiProperty({ example: 'user-123' })
  userId: string;

  @IsString()
  @ApiProperty({ example: 'product-456' })
  productId: string;

  @IsEnum(EventType)
  @ApiProperty({ example: EventType.PURCHASE })
  eventType: EventType;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({ example: 100 })
  price?: number;
}
