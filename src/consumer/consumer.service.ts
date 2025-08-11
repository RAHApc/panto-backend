import { Injectable, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { RabbitmqService } from 'src/rabbitmq/rabbitmq.service';
import { SignalService } from 'src/signal/signal.service';


@Injectable()
export class ConsumerService implements OnModuleInit {

    constructor(
        private readonly rabbitmqService: RabbitmqService,
        private readonly signalService: SignalService
    ) { }

    async onModuleInit() {
        await this.rabbitmqService.consumeXrayData(this.handleMessage.bind(this))
    }

    private async handleMessage(msg: amqp.ConsumeMessage) {
        const messageContent = JSON.parse(msg.content.toString())
        console.log('Received message:', messageContent)
        await this.signalService.processAndSaveSignal(messageContent)
    }
}
