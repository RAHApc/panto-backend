import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type SignalDocument = HydratedDocument<Signal>

@Schema()
export class Signal {
    @Prop({ required: true })
    deviceId: string

    @Prop({ required: true })
    time: number

    @Prop({ required: true })
    dataLength: number

    @Prop({ required: true })
    dataVolume: number

    @Prop({ required: true })
    signals: {
        x: number
        y: number
        speed: number
        time: number
    }[]
}

export const SignalSchema = SchemaFactory.createForClass(Signal)