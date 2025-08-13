import { Injectable, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { RabbitmqService } from '../rabbitmq/rabbitmq.service';
import { SignalService } from '../signal/signal.service';
import { DataProcessingException } from '../common/exceptions/data-processing.exception';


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
        try {
            const message = msg.content.toString()
            const messageContent = JSON.parse(message)
            console.log('Received message:', messageContent)
            await this.signalService.processAndSaveSignal(messageContent)
        }
        catch(error) {
            throw new DataProcessingException(`Error processing message: ${error}`)
        }
    }
}
