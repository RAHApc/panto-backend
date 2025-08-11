import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { SignalService } from './signal.service';

@Controller('signal')
export class SignalController {
    constructor(private readonly signalService:SignalService){}

    @Get()
    findAll(){
        return this.signalService.findAll()
    }

    @Get(':id')
    findOne(@Param('id') id:string){
        return this.signalService.findOne(id)
    }

    @Post()
    create(@Body() createSignalDto:any){
        return this.signalService.create(createSignalDto)
    }

    @Delete(':id')
    remove(@Param('id') id:string){
        return this.signalService.remove(id)
    }
}
