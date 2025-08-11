import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class RabbitmqService implements OnModuleInit,OnModuleDestroy {
    
    onModuleDestroy() {
        throw new Error('Method not implemented.');
    }
    onModuleInit() {
        throw new Error('Method not implemented.');
    }

}
