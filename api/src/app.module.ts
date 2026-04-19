import { Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { APP_PIPE } from '@nestjs/core';
import { ResourceModule } from './resource/resource.module';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { TypeormModule } from './typeorm/typeorm.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    HttpModule.register({}),
    ResourceModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeormModule,
    EventsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
        }),
    },
  ],
})
export class AppModule {}
