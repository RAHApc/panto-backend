import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Signal, SignalDocument } from './schemas/signal.schema';
import { Model } from 'mongoose';

@Injectable()
export class SignalService {
    constructor(@InjectModel(Signal.name) private signalModel: Model<SignalDocument>) { }

    async processAndSaveSignal(xrayData: any): Promise<Signal> {
        // Step 1: Extract deviceId and timestamp
        const deviceId = Object.keys(xrayData)[0]
        const { data, time } = xrayData[deviceId]

        // Step 2: Calculate data length
        const dataLength = data.length

        // Step 3: Calculate data valume (example: sum of speeds)
        const dataVolume = data.reduce((sum, item) => sum + item[1][2], 0)

        // Step 4: Create a new x-ray document
        const newSignal = new this.signalModel({
            deviceId,
            time,
            dataLength,
            dataVolume
        })

        // Step 5: Save the document
        return newSignal.save()
    }
}
