import { Module } from '@nestjs/common';
import { SignalService } from './signal.service';
import { SignalController } from './signal.controller';

@Module({
  providers: [SignalService],
  controllers: [SignalController]
})
export class SignalModule {}
