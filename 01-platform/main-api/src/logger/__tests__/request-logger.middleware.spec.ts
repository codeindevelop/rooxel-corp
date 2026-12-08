import { RequestLoggerMiddleware } from '../request-logger.middleware.js';
import { LoggerService } from '../logger.service.js';
import { Request, Response } from 'express';

describe('RequestLoggerMiddleware', () => {
  let middleware: RequestLoggerMiddleware;
  let mockLogger: jest.Mocked<LoggerService>;

  beforeEach(() => {
    mockLogger = {
      logHttpRequest: jest.fn(),
      debug: jest.fn(),
    };

    middleware = new RequestLoggerMiddleware(mockLogger);
  });

  it('should redact sensitive query parameters in URL', () => {
    const finishCallbacks: Array<() => void> = [];
    const mockRequest = {
      method: 'GET',
      originalUrl:
        '/api/v1/auth?token=supersecret&password=123456&access_token=xyz&api_key=secretkey&safe=true',
      headers: {},
      ip: '127.0.0.1',
    } as unknown as Request;

    const mockResponse = {
      setHeader: jest.fn(),
      statusCode: 200,
      on: jest.fn((event, callback) => {
        if (event === 'finish') finishCallbacks.push(callback);
      }),
    } as unknown as Response;

    const next = jest.fn();

    middleware.use(mockRequest, mockResponse, next);

    expect(next).toHaveBeenCalled();
    expect(mockResponse.setHeader).toHaveBeenCalledWith(
      'x-request-id',
      expect.any(String),
    );

    // Trigger finish event
    finishCallbacks.forEach((cb) => cb());

    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/api/v1/auth?token=%5BREDACTED%5D&password=%5BREDACTED%5D&access_token=%5BREDACTED%5D&api_key=%5BREDACTED%5D&safe=true',
        method: 'GET',
        statusCode: 200,
      }),
    );
  });

  it('should reuse incoming x-request-id header if present', () => {
    const finishCallbacks: Array<() => void> = [];
    const mockRequest = {
      method: 'POST',
      url: '/api/v1/users',
      headers: {
        'x-request-id': 'custom-req-id-12345',
      },
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as Request;

    const mockResponse = {
      setHeader: jest.fn(),
      statusCode: 201,
      on: jest.fn((event, callback) => {
        if (event === 'finish') finishCallbacks.push(callback);
      }),
    } as unknown as Response;

    const next = jest.fn();

    middleware.use(mockRequest, mockResponse, next);

    expect(mockResponse.setHeader).toHaveBeenCalledWith(
      'x-request-id',
      'custom-req-id-12345',
    );

    finishCallbacks.forEach((cb) => cb());

    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'custom-req-id-12345',
        method: 'POST',
        statusCode: 201,
      }),
    );
  });

  it('should capture authenticated user ID when available on request', () => {
    const finishCallbacks: Array<() => void> = [];
    const mockRequest = {
      method: 'GET',
      url: '/api/v1/me',
      headers: {},
      user: {
        id: 'user_98765',
      },
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as Request;

    const mockResponse = {
      setHeader: jest.fn(),
      statusCode: 200,
      on: jest.fn((event, callback) => {
        if (event === 'finish') finishCallbacks.push(callback);
      }),
    } as unknown as Response;

    const next = jest.fn();

    middleware.use(mockRequest, mockResponse, next);
    finishCallbacks.forEach((cb) => cb());

    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user_98765',
      }),
    );
  });

  it('should handle concurrent requests independently without cross-talk', () => {
    const finishCallbacks1: Array<() => void> = [];
    const finishCallbacks2: Array<() => void> = [];

    const req1 = {
      method: 'GET',
      url: '/req1',
      headers: { 'x-request-id': 'req-1' },
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as Request;
    const res1 = {
      setHeader: jest.fn(),
      statusCode: 200,
      on: jest.fn((e, cb) => {
        if (e === 'finish') finishCallbacks1.push(cb);
      }),
    } as unknown as Response;

    const req2 = {
      method: 'POST',
      url: '/req2',
      headers: { 'x-request-id': 'req-2' },
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as Request;
    const res2 = {
      setHeader: jest.fn(),
      statusCode: 201,
      on: jest.fn((e, cb) => {
        if (e === 'finish') finishCallbacks2.push(cb);
      }),
    } as unknown as Response;

    const next = jest.fn();

    middleware.use(req1, res1, next);
    middleware.use(req2, res2, next);

    // Finish request 2 first
    finishCallbacks2.forEach((cb) => cb());
    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'req-2',
        method: 'POST',
        statusCode: 201,
      }),
    );

    // Then finish request 1
    finishCallbacks1.forEach((cb) => cb());
    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'req-1',
        method: 'GET',
        statusCode: 200,
      }),
    );
  });
});
