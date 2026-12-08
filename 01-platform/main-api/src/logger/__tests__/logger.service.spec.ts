import { LoggerService } from '../logger.service.js';
import { LoggingConfigService } from '../../config/logging-config.service.js';

describe('LoggerService', () => {
  let loggerService: LoggerService;
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('Development Pretty Logging (HTTP Requests)', () => {
    const mockLoggingConfig = {
      consolePretty: true,
      httpRequests: true,
      suppressContexts: [],
    } as unknown as LoggingConfigService;

    beforeEach(() => {
      process.env.NODE_ENV = 'development';
      loggerService = new LoggerService('TestContext', mockLoggingConfig);
    });

    it('should format successful GET request with green color and proper status', () => {
      loggerService.logHttpRequest({
        method: 'GET',
        url: '/api/v1/users',
        statusCode: 200,
        responseTime: 24.83,
        requestId: 'req_123',
      });

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls[0][0];

      // Contains timestamp, GET with green ANSI (\x1b[32m), URL, 200 OK, response time, request ID
      expect(output).toContain('\x1b[32mGET      \x1b[0m');
      expect(output).toContain('/api/v1/users');
      expect(output).toContain('200 OK');
      expect(output).toContain('24.83 ms');
      expect(output).toContain('Request ID: req_123');
    });

    it('should format POST request with cyan color', () => {
      loggerService.logHttpRequest({
        method: 'POST',
        url: '/api/v1/auth/login',
        statusCode: 201,
        responseTime: 48.21,
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('\x1b[36mPOST     \x1b[0m');
      expect(output).toContain('201 CREATED');
      expect(output).toContain('48.21 ms');
    });

    it('should format PUT request with yellow color', () => {
      loggerService.logHttpRequest({
        method: 'PUT',
        url: '/api/v1/users/1',
        statusCode: 200,
        responseTime: 15.5,
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('\x1b[33mPUT      \x1b[0m');
    });

    it('should format PATCH request with magenta color', () => {
      loggerService.logHttpRequest({
        method: 'PATCH',
        url: '/api/v1/users/1',
        statusCode: 200,
        responseTime: 15.5,
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('\x1b[35mPATCH    \x1b[0m');
    });

    it('should format DELETE request with red color', () => {
      loggerService.logHttpRequest({
        method: 'DELETE',
        url: '/api/v1/users/1',
        statusCode: 204,
        responseTime: 10.2,
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('\x1b[31mDELETE   \x1b[0m');
      expect(output).toContain('204 NO CONTENT');
    });

    it('should format client error (4xx) with yellow status color', () => {
      loggerService.logHttpRequest({
        method: 'GET',
        url: '/api/v1/admin/dashboard',
        statusCode: 403,
        responseTime: 12.09,
        requestId: 'req_403',
      });

      const output = consoleLogSpy.mock.calls[0][0];
      // Yellow color is \x1b[33m
      expect(output).toContain('\x1b[33m403 FORBIDDEN');
    });

    it('should format server error (5xx) with red status color', () => {
      loggerService.logHttpRequest({
        method: 'PATCH',
        url: '/api/v1/users/42',
        statusCode: 500,
        responseTime: 36.77,
        requestId: 'req_500',
      });

      const output = consoleLogSpy.mock.calls[0][0];
      // Red color is \x1b[31m
      expect(output).toContain('\x1b[31m500 INTERNAL SERVER ERROR');
      expect(output).toContain('Request ID: req_500');
    });

    it('should format duration in seconds when >= 1000ms', () => {
      loggerService.logHttpRequest({
        method: 'GET',
        url: '/api/v1/reports',
        statusCode: 200,
        responseTime: 1420,
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('1.42 s');
    });

    it('should include user ID and IP when provided', () => {
      loggerService.logHttpRequest({
        method: 'GET',
        url: '/api/v1/profile',
        statusCode: 200,
        responseTime: 15.0,
        ip: '192.168.1.100',
        userId: 'usr_abc123',
      });

      const output = consoleLogSpy.mock.calls[0][0];
      expect(output).toContain('User ID: usr_abc123');
      expect(output).toContain('IP: 192.168.1.100');
    });
  });

  describe('Production JSON Logging', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'production';
      loggerService = new LoggerService('ProdContext');
    });

    it('should output structured JSON in production for HTTP requests', () => {
      loggerService.logHttpRequest({
        method: 'GET',
        url: '/api/v1/users',
        statusCode: 200,
        responseTime: 25.5,
        requestId: 'req_prod_1',
      });

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(output);

      expect(parsed).toEqual(
        expect.objectContaining({
          context: 'HTTP',
          method: 'GET',
          url: '/api/v1/users',
          statusCode: 200,
          responseTimeMs: 25.5,
          requestId: 'req_prod_1',
          level: 'INFO',
        }),
      );
    });

    it('should output structured JSON in production for general log messages', () => {
      loggerService.log('Application started successfully');

      expect(consoleLogSpy).toHaveBeenCalled();
      const output = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(output);

      expect(parsed).toEqual(
        expect.objectContaining({
          context: 'ProdContext',
          level: 'LOG',
          message: 'Application started successfully',
        }),
      );
    });
  });

  describe('Suppressed Contexts in Development', () => {
    it('should suppress messages from configured contexts', () => {
      process.env.NODE_ENV = 'development';
      const mockLoggingConfig = {
        consolePretty: true,
        suppressContexts: ['InstanceLoader', 'RoutesResolver'],
      } as unknown as LoggingConfigService;

      loggerService = new LoggerService('Test', mockLoggingConfig);

      loggerService.log('Instance loaded', 'InstanceLoader');
      expect(consoleLogSpy).not.toHaveBeenCalled();

      loggerService.log('Normal message', 'CustomModule');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });
});
