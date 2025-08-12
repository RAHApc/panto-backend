import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Signal, SignalDocument } from './schemas/signal.schema';
import { Model } from 'mongoose';
import { CreateSignalDto } from './dto/create-signal.dto';
import { DataProcessingException } from '../common/exceptions/data-processing.exception';

@Injectable()
export class SignalService {
    constructor(@InjectModel(Signal.name) private signalModel: Model<SignalDocument>) { }

    // findAll
    async findAll(): Promise<Signal[]> {
        return this.signalModel.find().exec()
    }

    // findOne
    async findOne(id: string): Promise<Signal | null> {
        const signal = await this.signalModel.findById(id).exec()
        if (!signal) {
            // You could use NotFoundException here
            throw new InternalServerErrorException('Signal not found');
        }
        return signal
    }

    // create
    async create(createSignalDto: CreateSignalDto): Promise<Signal> {
        const newSignal = new this.signalModel(createSignalDto);
        return newSignal.save();
    }

    //remove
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

            // Step 3: Calculate data valume (example: sum of speeds)
            const dataVolume = data.reduce((sum, item) => sum + item[1][2], 0)

            const signals = data.map(d => ({
                time: d[0],
                x: d[1][0],
                y: d[1][1],
                speed: d[1][2]
            }))

            // Step 4: Create a new x-ray document
            const newSignal = new this.signalModel({
                deviceId,
                time,
                dataLength,
                dataVolume,
                signals,
            })

            // Step 5: Save the document
            return newSignal.save()
        } catch (error) {
            if (error instanceof DataProcessingException) {
                throw error; // Re-throw our custom exception
            }
            // This is for unexpected errors, like DB connection issues
            throw new InternalServerErrorException('Failed to process and save signal due to an unexpected error.');
        }
    }
}
