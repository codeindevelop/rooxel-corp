import { Module } from '@nestjs/common';
import { SessionModule } from '../session/session.module.js';
import { SecurityController } from './security.controller.js';
import { SecurityService } from './security.service.js';
import { RiskService } from './services/risk.service.js';
import { DeviceService } from './services/device.service.js';

@Module({
  imports: [SessionModule],
  controllers: [SecurityController],
  providers: [SecurityService, RiskService, DeviceService],
  exports: [SecurityService, RiskService, DeviceService],
})
export class SecurityModule {}
