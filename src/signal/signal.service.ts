import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Signal, SignalDocument } from './schemas/signal.schema';
import { Model } from 'mongoose';
import { CreateSignalDto } from './dto/create-signal.dto';

@Injectable()
export class SignalService {
    constructor(@InjectModel(Signal.name) private signalModel: Model<SignalDocument>) { }

    // findAll
    async findAll(): Promise<Signal[]> {
        return this.signalModel.find().exec()
    }

    // findOne
    async findOne(id: string): Promise<Signal | null> {
        return this.signalModel.findById(id).exec()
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
        // Step 1: Extract deviceId and timestamp
        const deviceId = Object.keys(xrayData)[0]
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
    }
}
