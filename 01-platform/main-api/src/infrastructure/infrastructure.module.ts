import { Module, Global } from '@nestjs/common';
import {
  PrismaService,
  PrismaServiceFactory,
} from './prisma/prisma.service.js';
import { RedisService } from './redis/redis.service.js';
import { KafkaService } from './kafka/kafka.service.js';
import { DatabaseConfigService } from '../config/database-config.service.js';

@Global()
@Module({
  providers: [
    DatabaseConfigService,
    PrismaServiceFactory,
    RedisService,
    KafkaService,
  ],
  exports: [PrismaService, RedisService, KafkaService, DatabaseConfigService],
})
export class InfrastructureModule {}
