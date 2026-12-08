import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from './logger.service.js';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: LoggerService) {}

  use(request: Request, response: Response, next: NextFunction): void {
    const startTime = Date.now();
    const requestId =
      (request.headers['x-request-id'] as string) || this.generateRequestId();

    // Add request ID to response headers
    response.setHeader('x-request-id', requestId);

    // Sanitize URL (remove query strings with sensitive data).
    // Under Fastify + middie the adapter rewrites `request.url` to `/` after a
    // middleware path match, so the original target is kept in `originalUrl`.
    const sanitizedUrl = this.sanitizeUrl(
      request.originalUrl || request.url || '/',
    );

    // Get client IP
    const ip = this.getClientIp(request);

    // Log request start
    this.logger.debug(`→ ${request.method} ${sanitizedUrl}`, 'HTTP');

    // Capture response
    response.on('finish', () => {
      const responseTime = Date.now() - startTime;
      const statusCode = response.statusCode;

      // Extract user ID if available (attached by guards/passport)
      const user = (request as any).user;
      const userId = user ? user.id || user.sub || user.email : undefined;

      this.logger.logHttpRequest({
        method: request.method,
        url: sanitizedUrl,
        statusCode,
        responseTime,
        ip,
        requestId,
        userId,
      });
    });

    next();
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  private sanitizeUrl(url: string): string {
    // Remove query parameters that might contain sensitive data
    const sensitiveParams = [
      'password',
      'token',
      'access_token',
      'refresh_token',
      'secret',
      'key',
      'auth',
      'authorization',
      'credential',
      'api_key',
    ];
    try {
      const urlObj = new URL(url, 'http://localhost');
      sensitiveParams.forEach((param) => {
        if (urlObj.searchParams.has(param)) {
          urlObj.searchParams.set(param, '[REDACTED]');
        }
      });
      return urlObj.pathname + urlObj.search;
    } catch {
      return url;
    }
  }

  private getClientIp(request: Request): string {
    // Check for forwarded headers (behind proxy)
    const forwarded = request.headers['x-forwarded-for'];
    if (forwarded) {
      return (
        Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0]
      ).trim();
    }

    // Check for real IP header
    const realIp = request.headers['x-real-ip'];
    if (realIp) {
      return Array.isArray(realIp) ? realIp[0] : realIp;
    }

    // Fallback to socket address
    return request.ip || request.socket.remoteAddress || 'unknown';
  }
}
