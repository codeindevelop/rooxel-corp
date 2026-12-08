import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';
import { RiskAssessmentDto, RiskAction } from '../dto/risk-assessment.dto.js';

@Injectable()
export class RiskService {
  constructor(private readonly prisma: PrismaService) {}

  async assessRisk(
    riskAssessmentDto: RiskAssessmentDto,
  ): Promise<{ riskScore: number; factors: string[]; action: string }> {
    const {
      action,
      ipAddress,
      deviceId,
      isNewDevice,
      isNewLocation,
      failedAttempts,
      velocity,
    } = riskAssessmentDto;

    let riskScore = 0;
    const factors: string[] = [];

    // Base risk by action
    switch (action) {
      case RiskAction.ACCOUNT_RECOVERY:
        riskScore += 0.4;
        factors.push('account_recovery');
        break;
      case RiskAction.PASSWORD_CHANGE:
        riskScore += 0.3;
        factors.push('password_change');
        break;
      case RiskAction.MFA_ENROLL:
      case RiskAction.MFA_DISABLE:
        riskScore += 0.2;
        factors.push('mfa_change');
        break;
      case RiskAction.PASSKEY_REGISTER:
        riskScore += 0.1;
        factors.push('passkey_register');
        break;
      case RiskAction.ADMIN_ACTION:
        riskScore += 0.3;
        factors.push('admin_action');
        break;
      default:
        riskScore += 0.1;
    }

    // New device
    if (isNewDevice) {
      riskScore += 0.2;
      factors.push('new_device');
    }

    // New location
    if (isNewLocation) {
      riskScore += 0.15;
      factors.push('new_location');
    }

    // Failed attempts
    if (failedAttempts && failedAttempts > 0) {
      const attemptRisk = Math.min(failedAttempts * 0.1, 0.3);
      riskScore += attemptRisk;
      factors.push(`failed_attempts_${failedAttempts}`);
    }

    // Velocity
    if (velocity && velocity > 10) {
      riskScore += 0.2;
      factors.push('high_velocity');
    }

    // Check for known device
    if (deviceId) {
      const device = await this.prisma.device.findUnique({
        where: { id: deviceId },
      });

      if (!device || device.status !== 'active') {
        riskScore += 0.25;
        factors.push('unknown_device');
      } else if (!device.trusted) {
        riskScore += 0.1;
        factors.push('untrusted_device');
      }
    }

    // Check IP reputation (placeholder)
    if (ipAddress) {
      // In a real implementation, check against threat intelligence
    }

    // Cap risk score at 1.0
    riskScore = Math.min(riskScore, 1.0);

    // Determine action string based on risk score
    const determinedAction =
      riskScore >= 0.8
        ? 'block'
        : riskScore >= 0.6
          ? 'challenge'
          : riskScore >= 0.4
            ? 'monitor'
            : 'allow';

    return { riskScore, factors, action: determinedAction };
  }
}
