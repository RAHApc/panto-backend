import { Injectable, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { sampleData } from './sample-data';

@Injectable()
export class ProducerService implements OnModuleInit {
    private connection: amqp.Connection;
    private channel: amqp.Channel;

    async onModuleInit() {
        try {
            await this.connect();
            await this.sendMessage();
        } catch (error) {
            console.error('Failed to send message from producer:', error);
        }
    }

    async connect() {
        const channelModel = await amqp.connect('amqp://localhost')
        this.channel = await channelModel.createChannel()
        this.connection = channelModel.connection
    }

    async sendMessage() {
        this.channel.assertQueue('x-ray-queue', { durable: true });
        const message = JSON.stringify(sampleData);
        this.channel.sendToQueue('x-ray-queue', Buffer.from(message));
        console.log('Sent message to x-ray-queue:', message);
    }
}
