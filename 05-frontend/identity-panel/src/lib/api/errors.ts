import type { ApiErrorEnvelope } from './types';

/**
 * Normalised error type for every failed API call.
 *
 * Main API answers with the NestJS default envelope `{ statusCode, message,
 * error }`, where `message` is a string for hand-thrown exceptions and an
 * array of strings for class-validator failures. `ApiError` folds both shapes
 * into one object so call sites never have to branch on the payload.
 */

export type ApiErrorKind =
  | 'http'
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'parse';

export class ApiError extends Error {
  /** HTTP status; `0` for network/timeout failures that never reached the API. */
  readonly status: number;
  /** Machine-readable category for branching and analytics. */
  readonly kind: ApiErrorKind;
  /** Every human-readable message the API returned, flattened. */
  readonly messages: string[];
  /** Raw envelope, kept for logging and for fields the UI may surface. */
  readonly envelope: ApiErrorEnvelope | undefined;
  readonly requestId: string | undefined;

  constructor(params: {
    status: number;
    kind: ApiErrorKind;
    messages: string[];
    envelope?: ApiErrorEnvelope;
    requestId?: string;
    cause?: unknown;
  }) {
    super(params.messages.join(' ') || `Request failed with status ${params.status}`);
    this.name = 'ApiError';
    this.status = params.status;
    this.kind = params.kind;
    this.messages = params.messages;
    this.envelope = params.envelope;
    this.requestId = params.requestId;
    if (params.cause !== undefined) this.cause = params.cause;
  }

  /** Build an ApiError from a non-2xx HTTP response. */
  static fromResponse(status: number, payload: unknown, requestId?: string): ApiError {
    const envelope = normaliseEnvelope(payload) ?? {};
    const messages = envelope.message
      ? Array.isArray(envelope.message)
        ? envelope.message
        : [envelope.message]
      : [];

    return new ApiError({
      status,
      kind: 'http',
      messages: messages.length ? messages : [defaultMessageFor(status)],
      envelope: envelope as ApiErrorEnvelope | undefined,
      requestId: requestId ?? envelope.requestId,
    });
  }

  /** Build an ApiError for a request that never produced an HTTP response. */
  static fromFailure(cause: unknown): ApiError {
    if (isAbortError(cause)) {
      return new ApiError({
        status: 0,
        kind: isTimeoutAbort(cause) ? 'timeout' : 'aborted',
        messages: ['The request was cancelled.'],
        cause,
      });
    }
    return new ApiError({
      status: 0,
      kind: 'network',
      messages: ['Could not reach the server. Check your connection and try again.'],
      cause,
    });
  }

  get isNetworkFailure(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }

  get isAborted(): boolean {
    return this.kind === 'aborted';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }

  /** First message, suitable for showing directly to the user. */
  get firstMessage(): string {
    return this.messages[0] ?? defaultMessageFor(this.status);
  }

  /** Seconds the client should wait before retrying, when the API said so. */
  get retryAfterSeconds(): number | undefined {
    const hint = this.envelope?.retryAfter;
    return typeof hint === 'number' && hint > 0 ? hint : undefined;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function isAbortError(value: unknown): boolean {
  return value instanceof Error && value.name === 'AbortError';
}

function isTimeoutAbort(value: unknown): boolean {
  if (!(value instanceof Error)) return false;
  // `AbortSignal.timeout()` produces a DOMException named `TimeoutError`.
  return value.name === 'TimeoutError';
}

function normaliseEnvelope(payload: unknown): ApiErrorEnvelope | undefined {
  if (payload && typeof payload === 'object') return payload as ApiErrorEnvelope;
  if (typeof payload === 'string' && payload.trim().length > 0) {
    return { message: payload };
  }
  return undefined;
}

function defaultMessageFor(status: number): string {
  if (status === 0) return 'Could not reach the server.';
  if (status === 400) return 'The request was invalid.';
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to do that.';
  if (status === 404) return 'The requested resource was not found.';
  if (status === 409) return 'That resource already exists.';
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'The server encountered an error. Please try again later.';
  return `Request failed with status ${status}.`;
}
