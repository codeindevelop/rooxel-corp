import {
  Injectable,
  LoggerService as NestLoggerService,
  Optional,
  Scope,
} from '@nestjs/common';
import { LoggingConfigService } from '../config/logging-config.service.js';

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService implements NestLoggerService {
  private _context?: string;

  constructor(
    @Optional() context?: string,
    @Optional() private readonly loggingConfigService?: LoggingConfigService,
  ) {
    this._context = context;
  }

  setContext(context: string): void {
    this._context = context;
  }

  get context(): string | undefined {
    return this._context;
  }

  log(message: unknown, context?: string): void {
    this.write('log', message, context ?? this._context);
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.write('error', message, context ?? this._context, trace);
  }

  warn(message: unknown, context?: string): void {
    this.write('warn', message, context ?? this._context);
  }

  debug(message: unknown, context?: string): void {
    if (process.env.NODE_ENV !== 'production') {
      this.write('debug', message, context ?? this._context);
    }
  }

  verbose(message: unknown, context?: string): void {
    if (process.env.NODE_ENV !== 'production') {
      this.write('verbose', message, context ?? this._context);
    }
  }

  private write(
    level: string,
    message: unknown,
    context?: string,
    trace?: string,
  ): void {
    const resolvedContext = context ?? this._context ?? 'Application';

    // Filter suppressed contexts in development
    if (
      this.loggingConfigService &&
      process.env.NODE_ENV !== 'production' &&
      this.loggingConfigService.suppressContexts.includes(resolvedContext)
    ) {
      return;
    }

    const isProduction = process.env.NODE_ENV === 'production';
    const consolePretty = this.loggingConfigService
      ? this.loggingConfigService.consolePretty
      : process.env.NODE_ENV !== 'production';

    const msgString =
      message instanceof Error ? message.message : String(message);

    if (isProduction || !consolePretty) {
      // Structured JSON logging for production or when pretty printing is disabled
      const logEntry = {
        timestamp: new Date().toISOString(),
        level: level.toUpperCase(),
        pid: process.pid,
        context: resolvedContext,
        message: msgString,
        trace,
      };

      const output = JSON.stringify(logEntry);

      switch (level.toLowerCase()) {
        case 'error':
          console.error(output);
          break;
        case 'warn':
          console.warn(output);
          break;
        case 'debug':
        case 'verbose':
          console.debug(output);
          break;
        default:
          console.log(output);
      }
      return;
    }

    // Beautiful development logging with colors
    const timestamp = this.getTimestamp();
    const levelColor = this.getLevelColor(level);
    const upperLevel = level.toUpperCase().padEnd(7, ' ');
    const contextStr = resolvedContext
      ? `\x1b[36m[${resolvedContext}]\x1b[0m`
      : '';

    const line = `  \x1b[90m${timestamp}\x1b[0m  ${levelColor}${upperLevel}\x1b[0m ${contextStr} ${msgString}`;

    switch (level.toLowerCase()) {
      case 'error':
        console.error(line);
        if (trace) console.error(`\x1b[31m${trace}\x1b[0m`);
        break;
      case 'warn':
        console.warn(line);
        break;
      case 'debug':
      case 'verbose':
        console.debug(line);
        break;
      default:
        console.log(line);
    }
  }

  createChild(context: string): LoggerService {
    return new LoggerService(context, this.loggingConfigService);
  }

  // HTTP request logging
  logHttpRequest(request: {
    method: string;
    url: string;
    statusCode: number;
    responseTime: number;
    ip?: string;
    requestId?: string;
    userId?: string;
  }): void {
    const { method, url, statusCode, responseTime, ip, requestId, userId } =
      request;

    const isProduction = process.env.NODE_ENV === 'production';
    const consolePretty = this.loggingConfigService
      ? this.loggingConfigService.consolePretty
      : process.env.NODE_ENV !== 'production';

    if (isProduction || !consolePretty) {
      // Structured JSON logging for production
      const logEntry = {
        timestamp: new Date().toISOString(),
        level:
          statusCode >= 500 ? 'ERROR' : statusCode >= 400 ? 'WARN' : 'INFO',
        pid: process.pid,
        context: 'HTTP',
        method,
        url,
        statusCode,
        responseTimeMs: responseTime,
        ip,
        requestId,
        userId,
      };
      console.log(JSON.stringify(logEntry));
      return;
    }

    // Professional, Laravel-inspired pretty console logging
    const timestamp = this.getTimestamp();
    const methodColor = this.getMethodColor(method);
    const statusColor = this.getStatusColor(statusCode);
    const statusText = this.getStatusText(statusCode);
    const durationFormatted = this.formatDuration(responseTime);

    const paddedMethod = method.padEnd(9, ' ');
    const statusLine = `${statusCode} ${statusText}`;

    const line1 = `  \x1b[90m${timestamp}\x1b[0m  ${methodColor}${paddedMethod}\x1b[0m \x1b[1m${url}\x1b[0m`;
    const line2 = `                ${statusColor}${statusLine.padEnd(25, ' ')}\x1b[0m \x1b[90m${durationFormatted}\x1b[0m`;

    let extraInfo = '';
    if (requestId) {
      extraInfo += `\n                \x1b[90mRequest ID: ${requestId}\x1b[0m`;
    }
    if (userId) {
      extraInfo += ` \x1b[90mUser ID: ${userId}\x1b[0m`;
    }
    if (ip && ip !== 'unknown' && ip !== '127.0.0.1' && ip !== '::1') {
      extraInfo += ` \x1b[90mIP: ${ip}\x1b[0m`;
    }

    console.log(`${line1}\n${line2}${extraInfo}\n`);
  }

  private getTimestamp(): string {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${ms}`;
  }

  private getLevelColor(level: string): string {
    switch (level.toLowerCase()) {
      case 'error':
        return '\x1b[31m'; // Red
      case 'warn':
        return '\x1b[33m'; // Yellow
      case 'debug':
        return '\x1b[35m'; // Magenta
      case 'verbose':
        return '\x1b[36m'; // Cyan
      case 'log':
      case 'info':
      default:
        return '\x1b[32m'; // Green
    }
  }

  private getMethodColor(method: string): string {
    switch (method.toUpperCase()) {
      case 'GET':
        return '\x1b[32m'; // Green
      case 'POST':
        return '\x1b[36m'; // Cyan
      case 'PUT':
        return '\x1b[33m'; // Yellow
      case 'PATCH':
        return '\x1b[35m'; // Magenta
      case 'DELETE':
        return '\x1b[31m'; // Red
      case 'OPTIONS':
        return '\x1b[90m'; // Gray
      case 'HEAD':
        return '\x1b[36m'; // Cyan
      default:
        return '\x1b[37m'; // White/Neutral
    }
  }

  private getStatusColor(statusCode: number): string {
    if (statusCode >= 500) return '\x1b[31m'; // Red
    if (statusCode >= 400) return '\x1b[33m'; // Yellow
    if (statusCode >= 300) return '\x1b[36m'; // Cyan
    if (statusCode >= 200) return '\x1b[32m'; // Green
    return '\x1b[37m'; // Neutral
  }

  private getStatusText(statusCode: number): string {
    const statusMap: Record<number, string> = {
      200: 'OK',
      201: 'CREATED',
      202: 'ACCEPTED',
      204: 'NO CONTENT',
      301: 'MOVED PERMANENTLY',
      302: 'FOUND',
      304: 'NOT MODIFIED',
      400: 'BAD REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT FOUND',
      405: 'METHOD NOT ALLOWED',
      409: 'CONFLICT',
      422: 'UNPROCESSABLE ENTITY',
      429: 'TOO MANY REQUESTS',
      500: 'INTERNAL SERVER ERROR',
      501: 'NOT IMPLEMENTED',
      502: 'BAD GATEWAY',
      503: 'SERVICE UNAVAILABLE',
      504: 'GATEWAY TIMEOUT',
    };
    return statusMap[statusCode] || 'UNKNOWN';
  }

  private formatDuration(ms: number): string {
    if (ms >= 1000) {
      return `${(ms / 1000).toFixed(2)} s`;
    }
    return `${ms.toFixed(2)} ms`;
  }
}
