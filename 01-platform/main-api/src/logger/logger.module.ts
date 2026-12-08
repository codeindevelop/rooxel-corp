import {
  Module,
  Global,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { LoggerService } from './logger.service.js';
import { RequestLoggerMiddleware } from './request-logger.middleware.js';

@Global()
@Module({
  providers: [LoggerService, RequestLoggerMiddleware],
  exports: [LoggerService, RequestLoggerMiddleware],
})
export class LoggerModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestLoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
