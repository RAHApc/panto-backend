import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Signal, SignalDocument } from './schemas/signal.schema';
import { Model } from 'mongoose';
import { CreateSignalDto } from './dto/create-signal.dto';
import { DataProcessingException } from '../common/exceptions/data-processing.exception';

@Injectable()
export class SignalService {
    constructor(@InjectModel(Signal.name) private signalModel: Model<SignalDocument>) { }

    async findAll(): Promise<Signal[]> {
        return this.signalModel.find().exec()
    }

    async findOne(id: string): Promise<Signal | null> {
        const signal = await this.signalModel.findById(id).exec()
        if (!signal) {
            throw new NotFoundException('Signal not found');
        }
        return signal
    }

    async create(createSignalDto: CreateSignalDto): Promise<Signal> {
        const newSignal = new this.signalModel(createSignalDto);
        return newSignal.save();
    }

    async remove(id: string): Promise<any> {
        return this.signalModel.findByIdAndDelete(id).exec()
    }

    async processAndSaveSignal(xrayData: any): Promise<Signal> {
        try {
            // Step 1: Extract deviceId and timestamp
            const deviceId = Object.keys(xrayData)[0]
            if (!deviceId || !xrayData[deviceId] || !xrayData[deviceId].data || !xrayData[deviceId].time) {
                throw new DataProcessingException('Invalid or incomplete x-ray data structure.')
            }
            const { data, time } = xrayData[deviceId]

            // Step 2: Calculate data length
            const dataLength = data.length

            // Step 3: Calculate data valume in Bytes
            const dataVolume = Buffer.from(JSON.stringify(data)).byteLength

            const signals = data.map(d => ({
                time: d[0],
                x: d[1][0],
                y: d[1][1],
                speed: d[1][2]
            }))

            const newSignal = new this.signalModel({
                deviceId,
                time,
                dataLength,
                dataVolume,
                signals,
            })
            return newSignal.save()
        } catch (error) {
            if (error instanceof DataProcessingException) {
                throw error;
            }
            throw new DataProcessingException('Failed to process and save signal due to an unexpected error.');
        }
    }
}
