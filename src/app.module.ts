import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RabbitmqModule } from './rabbitmq/rabbitmq.module';
import { MongooseModule } from '@nestjs/mongoose';
import { SignalModule } from './signal/signal.module';
import { ConsumerService } from './consumer/consumer.service';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost/pantohealth'),
    RabbitmqModule,
    SignalModule],
  controllers: [AppController],
  providers: [AppService, ConsumerService],
})
export class AppModule { }
