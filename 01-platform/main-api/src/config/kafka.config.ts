import { registerAs } from '@nestjs/config';

export interface KafkaConfig {
  enabled: boolean;
  brokers: string[];
  clientId: string;
  groupId: string;
  ssl: boolean;
  sasl:
    | {
        enabled: boolean;
        mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512';
        username: string;
        password: string;
      }
    | undefined;
  retry: {
    initialRetryTime: number;
    retries: number;
    maxRetryTime: number;
  };
  producer: {
    allowAutoCreateTopics: boolean;
    transactionTimeout: number;
    maxInFlightRequests: number;
    idempotent: boolean;
  };
  consumer: {
    sessionTimeout: number;
    heartbeatInterval: number;
    maxBytes: number;
    maxWaitTime: number;
  };
  topics: {
    identityEvents: string;
    accountEvents: string;
    sessionEvents: string;
    authenticationEvents: string;
    securityEvents: string;
    adminEvents: string;
    messagingRequests: string;
  };
}

export default registerAs('kafka', (): KafkaConfig => {
  const enabled = process.env.KAFKA_ENABLED === 'true';
  const saslEnabled = process.env.KAFKA_SASL === 'true';

  return {
    enabled,
    brokers: process.env.KAFKA_BROKERS?.split(',') ?? ['localhost:9092'],
    clientId: process.env.KAFKA_CLIENT_ID ?? 'rooxel-main-api',
    groupId: process.env.KAFKA_GROUP_ID ?? 'rooxel-main-api-group',
    ssl: process.env.KAFKA_SSL === 'true',
    sasl: saslEnabled
      ? {
          enabled: true,
          mechanism:
            (process.env.KAFKA_SASL_MECHANISM as
              'plain' | 'scram-sha-256' | 'scram-sha-512') ?? 'plain',
          username: process.env.KAFKA_SASL_USERNAME ?? '',
          password: process.env.KAFKA_SASL_PASSWORD ?? '',
        }
      : undefined,
    retry: {
      initialRetryTime: parseInt(
        process.env.KAFKA_RETRY_INITIAL_TIME ?? '100',
        10,
      ),
      retries: parseInt(process.env.KAFKA_RETRY_RETRIES ?? '8', 10),
      maxRetryTime: parseInt(process.env.KAFKA_RETRY_MAX_TIME ?? '30000', 10),
    },
    producer: {
      allowAutoCreateTopics:
        process.env.KAFKA_PRODUCER_AUTO_CREATE_TOPICS === 'true',
      transactionTimeout: parseInt(
        process.env.KAFKA_PRODUCER_TRANSACTION_TIMEOUT ?? '30000',
        10,
      ),
      maxInFlightRequests: parseInt(
        process.env.KAFKA_PRODUCER_MAX_IN_FLIGHT ?? '5',
        10,
      ),
      idempotent: process.env.KAFKA_PRODUCER_IDEMPOTENT !== 'false',
    },
    consumer: {
      sessionTimeout: parseInt(
        process.env.KAFKA_CONSUMER_SESSION_TIMEOUT ?? '30000',
        10,
      ),
      heartbeatInterval: parseInt(
        process.env.KAFKA_CONSUMER_HEARTBEAT_INTERVAL ?? '3000',
        10,
      ),
      maxBytes: parseInt(
        process.env.KAFKA_CONSUMER_MAX_BYTES ?? '10485760',
        10,
      ),
      maxWaitTime: parseInt(
        process.env.KAFKA_CONSUMER_MAX_WAIT_TIME ?? '500',
        10,
      ),
    },
    topics: {
      identityEvents:
        process.env.KAFKA_TOPIC_IDENTITY_EVENTS ?? 'rooxel.identity.events',
      accountEvents:
        process.env.KAFKA_TOPIC_ACCOUNT_EVENTS ?? 'rooxel.account.events',
      sessionEvents:
        process.env.KAFKA_TOPIC_SESSION_EVENTS ?? 'rooxel.session.events',
      authenticationEvents:
        process.env.KAFKA_TOPIC_AUTH_EVENTS ?? 'rooxel.authentication.events',
      securityEvents:
        process.env.KAFKA_TOPIC_SECURITY_EVENTS ?? 'rooxel.security.events',
      adminEvents:
        process.env.KAFKA_TOPIC_ADMIN_EVENTS ?? 'rooxel.admin.events',
      messagingRequests:
        process.env.KAFKA_TOPIC_MESSAGING_REQUESTS ??
        'rooxel.messaging.requests',
    },
  };
});
