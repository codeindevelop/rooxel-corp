import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import {
  Kafka,
  Producer,
  Consumer,
  EachMessagePayload,
  KafkaConfig,
} from 'kafkajs';
import { ConfigService } from '@nestjs/config';

export interface KafkaMessageHandler {
  (payload: EachMessagePayload): Promise<void>;
}

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private kafka: Kafka;
  private producer: Producer;
  private consumers: Map<string, Consumer> = new Map();
  private readonly configService: ConfigService;
  private readonly enabled: boolean;

  constructor(configService: ConfigService) {
    this.configService = configService;
    this.enabled = configService.get<boolean>('kafka.enabled') ?? true;

    if (!this.enabled) {
      this.logger.warn('Kafka is disabled via configuration');
      return;
    }

    this.initializeKafka();
  }

  private initializeKafka(): void {
    const kafkaConfig = this.configService.get('kafka')!;

    const config: KafkaConfig = {
      clientId: kafkaConfig.clientId,
      brokers: kafkaConfig.brokers,
      ssl: kafkaConfig.ssl,
      sasl: kafkaConfig.sasl?.enabled
        ? {
            mechanism: kafkaConfig.sasl.mechanism,
            username: kafkaConfig.sasl.username,
            password: kafkaConfig.sasl.password,
          }
        : undefined,
      retry: {
        initialRetryTime: kafkaConfig.retry.initialRetryTime,
        retries: kafkaConfig.retry.retries,
        maxRetryTime: kafkaConfig.retry.maxRetryTime,
      },
    };

    this.kafka = new Kafka(config);

    const producerOptions: Record<string, unknown> = {
      transactionTimeout: kafkaConfig.producer.transactionTimeout,
      maxInFlightRequests: kafkaConfig.producer.maxInFlightRequests,
      idempotent: kafkaConfig.producer.idempotent,
    };

    if (kafkaConfig.producer.allowAutoCreateTopics) {
      (producerOptions as any).allowAutoCreateTopics = true;
    }

    this.producer = this.kafka.producer(producerOptions);
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) {
      this.logger.warn('Kafka disabled - skipping connection');
      return;
    }
    await this.producer.connect();
    this.logger.log('Kafka producer connected');
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.enabled) {
      return;
    }
    await this.producer.disconnect();
    for (const [groupId, consumer] of this.consumers) {
      await consumer.disconnect();
      this.logger.log(`Kafka consumer ${groupId} disconnected`);
    }
    this.logger.log('Kafka service shut down');
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getProducer(): Producer {
    return this.producer;
  }

  async sendMessage(
    topic: string,
    messages: {
      key?: string;
      value: string;
      headers?: Record<string, string>;
    }[],
  ): Promise<void> {
    if (!this.enabled) {
      this.logger.warn('Kafka disabled - message not sent');
      return;
    }
    await this.producer.send({
      topic,
      messages: messages.map((msg) => ({
        key: msg.key,
        value: msg.value,
        headers: msg.headers,
      })),
    });
  }

  async sendBatch(
    topic: string,
    messages: {
      key?: string;
      value: string;
      headers?: Record<string, string>;
    }[],
  ): Promise<void> {
    if (!this.enabled) {
      this.logger.warn('Kafka disabled - batch not sent');
      return;
    }
    await this.producer.sendBatch({
      topicMessages: [
        {
          topic,
          messages: messages.map((msg) => ({
            key: msg.key,
            value: msg.value,
            headers: msg.headers,
          })),
        },
      ],
    });
  }

  async createConsumer(
    groupId: string,
    topics: string[],
    handler: KafkaMessageHandler,
    fromBeginning: boolean = false,
  ): Promise<Consumer> {
    if (!this.enabled) {
      throw new Error('Kafka is disabled - cannot create consumer');
    }
    const kafkaConfig = this.configService.get('kafka')!;

    const consumer = this.kafka.consumer({
      groupId,
      sessionTimeout: kafkaConfig.consumer.sessionTimeout,
      heartbeatInterval: kafkaConfig.consumer.heartbeatInterval,
      maxBytes: kafkaConfig.consumer.maxBytes,
      maxWaitTimeInMs: kafkaConfig.consumer.maxWaitTime,
    });

    await consumer.connect();

    for (const topic of topics) {
      await consumer.subscribe({ topic, fromBeginning });
    }

    await consumer.run({
      eachMessage: async (payload) => {
        try {
          await handler(payload);
        } catch (error) {
          this.logger.error(
            `Error processing message from ${payload.topic}: ${String(error)}`,
          );
          throw error;
        }
      },
    });

    this.consumers.set(groupId, consumer);
    this.logger.log(
      `Kafka consumer ${groupId} created for topics: ${topics.join(', ')}`,
    );

    return consumer;
  }

  async disconnectConsumer(groupId: string): Promise<void> {
    const consumer = this.consumers.get(groupId);
    if (consumer) {
      await consumer.disconnect();
      this.consumers.delete(groupId);
      this.logger.log(`Kafka consumer ${groupId} disconnected`);
    }
  }

  getAdmin() {
    if (!this.enabled) {
      return null;
    }
    return this.kafka.admin();
  }

  getTopics() {
    const kafkaConfig = this.configService.get('kafka');
    if (!kafkaConfig || !kafkaConfig.topics) {
      return undefined;
    }
    return kafkaConfig.topics;
  }
}
