import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RabbitmqModule } from './rabbitmq/rabbitmq.module';
import { MongooseModule } from '@nestjs/mongoose';
import { SignalModule } from './signal/signal.module';
import { ConsumerService } from './consumer/consumer.service';
import { ProducerModule } from './producer/producer.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI ||'mongodb://127.0.0.1:27017/pantohealth'),
    RabbitmqModule,
    SignalModule,
    ProducerModule],
  controllers: [AppController],
  providers: [AppService, ConsumerService],
})
export class AppModule { }
