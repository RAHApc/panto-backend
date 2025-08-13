import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from "amqplib"

@Injectable()
export class RabbitmqService implements OnModuleInit, OnModuleDestroy {
    private connection: amqp.Connection
    private channel: amqp.Channel


    async onModuleInit() {
        await this.connect()
        await this.assertQueues()
    }

    
    async onModuleDestroy() {
        await this.closeConnection()
    }   

    async connect() {
        try {
            const channelModel = await amqp.connect('amqp://127.0.0.1')
            this.channel = await channelModel.createChannel()
            this.connection = channelModel.connection
            console.log('Connected to RabbitMQ')
        } catch (error) {
            console.error('Failed to connect to RabbitMQ:', error)
        }
    }

    async assertQueues() {
        await this.channel.assertQueue('x-ray-queue', { durable: true })
        console.log('x-ray-queue asserted.')
    }

    async consumeXrayData(onMessage: (message: amqp.ConsumeMessage) => void) {
        if (!this.channel) {
            throw new Error('RabbitMQ channel is not available.')
        }

        await this.channel.consume('x-ray-queue', (msg) => {
            if (msg !== null) {
                onMessage(msg)
                this.channel.ack(msg)
            }
        })
    }

    private async closeConnection() {
        if (this.channel) {
            await this.channel.close()
        }
        if (this.connection) {
            await this.connection.removeAllListeners()
        }
        console.log('RabbitMQ connection closed.')
    }
}
