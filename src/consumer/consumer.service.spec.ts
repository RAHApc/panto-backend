import { Test, TestingModule } from '@nestjs/testing';
import { ConsumerService } from './consumer.service';
import { RabbitmqService } from '../rabbitmq/rabbitmq.service';
import { SignalService } from '../signal/signal.service';
import * as amqp from 'amqplib';
import { DataProcessingException } from '../common/exceptions/data-processing.exception';

describe('ConsumerService', () => {
  let service: ConsumerService;
  let rabbitmqService: RabbitmqService;
  let signalService: SignalService;

  const mockRabbitMQService = {
    consumeXrayData: jest.fn(),
  };

  const mockSignalService = {
    processAndSaveSignal: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsumerService,
        {
          provide: RabbitmqService,
          useValue: mockRabbitMQService,
        },
        {
          provide: SignalService,
          useValue: mockSignalService,
        },
      ],
    }).compile();

    service = module.get<ConsumerService>(ConsumerService);
    rabbitmqService = module.get<RabbitmqService>(RabbitmqService);
    signalService = module.get<SignalService>(SignalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should call consumeXrayData', async () => {
      await service.onModuleInit();
      expect(rabbitmqService.consumeXrayData).toHaveBeenCalled();
    });
  });
  
  // This test checks if the message is processed correctly
  describe('handleMessage', () => {
    it('should parse message and call processAndSaveSignal', async () => {
      const mockMessage = {
        content: Buffer.from(JSON.stringify({
          'test-device-id': { data: [], time: 123 }
        })),
      } as amqp.ConsumeMessage;
      
      const handleMessageSpy = jest.spyOn(service as any, 'handleMessage');
      
      // We need to simulate the consumer calling handleMessage
      await (service as any).handleMessage(mockMessage);
      
      expect(signalService.processAndSaveSignal).toHaveBeenCalledWith({
        'test-device-id': { data: [], time: 123 }
      });
      expect(handleMessageSpy).toHaveBeenCalled();
    });

    describe('Error Handling', () => {
      let signalprocessingSpy: jest.SpyInstance
      beforeEach(() => {
        signalprocessingSpy = jest.spyOn(signalService, 'processAndSaveSignal')
        signalprocessingSpy.mockClear()
      })
      it('should log an error if parsing fails', async () => {
        const mockMessage = {
          content: Buffer.from('invalid json'),
        } as amqp.ConsumeMessage;
        
        expect.assertions(3)
        
        try {
          await (service as any).handleMessage(mockMessage);
        }
        catch(error) {
          expect(error).toBeInstanceOf(DataProcessingException)
          const messageAssertion = (error.message as string).startsWith('Error processing message:')
          expect(messageAssertion).toBe(true);
          expect(signalprocessingSpy).not.toHaveBeenCalled();
        }
      });
    });
  });
});
