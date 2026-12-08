import { Module } from '@nestjs/common';
import { SessionController } from './session.controller.js';
import { SessionService } from './session.service.js';
import { SessionLifecycleService } from './services/session-lifecycle.service.js';

@Module({
  controllers: [SessionController],
  providers: [SessionService, SessionLifecycleService],
  exports: [SessionService, SessionLifecycleService],
})
export class SessionModule {}
