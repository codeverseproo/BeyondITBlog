import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createLogger, logger } from './logger.js';

/**
 * Observability utilities for Next.js
 * - Correlation ID middleware
 * - Request timing utilities
 * - Error tracking wrapper
 */

// Header names for correlation
export const CORRELATION_ID_HEADER = 'x-correlation-id';
export const REQUEST_ID_HEADER = 'x-request-id';
export const REQUEST_START_TIME_HEADER = 'x-request-start-time';

/**
 * Generate or extract correlation ID from request
 * @param {Request} request - Next.js request object
 * @returns {string} Correlation ID
 */
export function getCorrelationId(request) {
  // Try to get from headers (for distributed tracing)
  const existingId = request.headers.get(CORRELATION_ID_HEADER) ||
                     request.headers.get(REQUEST_ID_HEADER) ||
                     request.headers.get('x-amz-cf-id') || // AWS CloudFront
                     request.headers.get('x-request-id');

  return existingId || uuidv4();
}

/**
 * Correlation ID middleware for Next.js middleware.ts
 * @param {Request} request - Next.js request object
 * @returns {Object} Middleware result with correlation ID in headers
 */
export function correlationMiddleware(request) {
  const correlationId = getCorrelationId(request);
  const startTime = Date.now();

  // Clone request headers and add correlation ID
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(CORRELATION_ID_HEADER, correlationId);
  requestHeaders.set(REQUEST_START_TIME_HEADER, startTime.toString());

  return {
    correlationId,
    startTime,
    headers: requestHeaders,
  };
}

/**
 * Create a response with correlation ID header
 * @param {Response|NextResponse} response - Original response
 * @param {string} correlationId - Correlation ID to add
 * @returns {NextResponse} Response with correlation ID header
 */
export function addCorrelationHeader(response, correlationId) {
  const newHeaders = new Headers(response.headers);
  newHeaders.set(CORRELATION_ID_HEADER, correlationId);

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

/**
 * Request timing tracker
 */
export class RequestTimer {
  constructor(correlationId) {
    this.correlationId = correlationId;
    this.startTime = Date.now();
    this.startHrTime = process.hrtime.bigint();
    this.marks = new Map();
    this.logger = createLogger({ correlationId });
  }

  /**
   * Mark a specific point in the request lifecycle
   * @param {string} name - Mark name
   */
  mark(name) {
    const now = Date.now();
    const hrNow = process.hrtime.bigint();
    this.marks.set(name, {
      timestamp: now,
      hrTimestamp: hrNow,
      elapsed: now - this.startTime,
    });
  }

  /**
   * Get elapsed time in milliseconds
   * @returns {number} Elapsed milliseconds
   */
  getElapsedMs() {
    const hrElapsed = process.hrtime.bigint() - this.startHrTime;
    return Number(hrElapsed) / 1_000_000; // Convert nanoseconds to milliseconds
  }

  /**
   * Get formatted duration string
   * @returns {string} Duration in human-readable format
   */
  getDuration() {
    const ms = this.getElapsedMs();
    if (ms < 1000) return `${ms.toFixed(2)}ms`;
    return `${(ms / 1000).toFixed(3)}s`;
  }

  /**
   * Get timing summary for logging
   * @returns {Object} Timing summary object
   */
  getTimingSummary() {
    const summary = {
      duration: this.getDuration(),
      durationMs: this.getElapsedMs(),
      marks: {},
    };

    for (const [name, data] of this.marks) {
      summary.marks[name] = {
        elapsed: data.elapsed,
        timestamp: new Date(data.timestamp).toISOString(),
      };
    }

    return summary;
  }

  /**
   * Log request completion with timing
   * @param {Object} metadata - Additional metadata
   */
  logCompletion(metadata = {}) {
    const timing = this.getTimingSummary();
    this.logger.info({
      msg: 'Request completed',
      ...timing,
      ...metadata,
    });
  }
}

/**
 * Error tracking wrapper for async functions
 * @param {Function} fn - Async function to wrap
 * @param {Object} options - Error tracking options
 * @param {string} [options.operation] - Operation name for logging
 * @param {Object} [options.context] - Additional context
 * @param {Function} [options.onError] - Custom error handler
 * @param {Function} [options.logger] - Custom logger instance
 * @returns {Function} Wrapped function
 */
export function withErrorTracking(fn, options = {}) {
  const {
    operation = 'operation',
    context = {},
    onError,
    logger: customLogger,
  } = options;

  return async (...args) => {
    const log = customLogger || createLogger(context);
    const startTime = Date.now();

    try {
      const result = await fn(...args);

      log.debug({
        msg: `${operation} completed successfully`,
        duration: `${Date.now() - startTime}ms`,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      log.error({
        msg: `${operation} failed`,
        duration: `${duration}ms`,
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name,
          code: error.code,
        },
        ...context,
      });

      if (onError) {
        return onError(error, { log, duration, context, args });
      }

      throw error;
    }
  };
}

/**
 * Wrap API route handler with observability
 * @param {Function} handler - Next.js API route handler
 * @param {Object} options - Configuration options
 * @returns {Function} Wrapped handler
 */
export function withObservability(handler, options = {}) {
  return async (request, context) => {
    const correlationId = getCorrelationId(request);
    const timer = new RequestTimer(correlationId);
    const routeLogger = createLogger({
      correlationId,
      method: request.method,
      path: new URL(request.url).pathname,
    });

    timer.mark('start');

    try {
      // Add observability context to request
      request.correlationId = correlationId;
      request.logger = routeLogger;
      request.timer = timer;

      const response = await handler(request, context);

      timer.mark('end');

      // Add correlation ID to response
      const responseWithCorrelation = addCorrelationHeader(response, correlationId);

      // Add timing header
      responseWithCorrelation.headers.set('x-response-time', `${timer.getElapsedMs().toFixed(2)}ms`);

      timer.logCompletion({
        status: response.status,
        statusText: response.statusText,
      });

      return responseWithCorrelation;
    } catch (error) {
      timer.mark('error');

      routeLogger.error({
        msg: 'Request failed with error',
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name,
        },
        duration: timer.getDuration(),
      });

      // Re-throw to let Next.js handle the error
      throw error;
    }
  };
}

/**
 * Create a tracked operation context
 * @param {string} operation - Operation name
 * @param {Object} context - Additional context
 * @returns {Object} Tracked operation helpers
 */
export function createTrackedOperation(operation, context = {}) {
  const operationId = uuidv4();
  const timer = new RequestTimer(operationId);
  const log = createLogger({ operationId, operation, ...context });

  return {
    operationId,
    timer,
    logger: log,
    correlationId: operationId,

    /**
     * Start a child operation
     * @param {string} childOperation - Child operation name
     */
    startChild: (childOperation) => {
      timer.mark(`${childOperation}_start`);
      return createTrackedOperation(`${operation}.${childOperation}`, context);
    },

    /**
     * Complete the operation
     * @param {Object} metadata - Additional metadata
     */
    complete: (metadata = {}) => {
      timer.mark('complete');
      timer.logCompletion({ operation, ...metadata });
    },

    /**
     * Fail the operation
     * @param {Error} error - Error that caused failure
     * @param {Object} metadata - Additional metadata
     */
    fail: (error, metadata = {}) => {
      timer.mark('fail');
      log.error({
        msg: `${operation} failed`,
        error: {
          message: error.message,
          stack: error.stack,
        },
        ...metadata,
      });
    },

    /**
     * Add checkpoint to operation
     * @param {string} name - Checkpoint name
     * @param {Object} metadata - Additional metadata
     */
    checkpoint: (name, metadata = {}) => {
      timer.mark(name);
      log.debug({
        msg: `${operation} checkpoint: ${name}`,
        elapsed: `${Date.now() - timer.startTime}ms`,
        ...metadata,
      });
    },
  };
}

/**
 * Sanitize error for logging (remove sensitive data)
 * @param {Error} error - Error to sanitize
 * @returns {Object} Sanitized error object
 */
export function sanitizeError(error) {
  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    code: error.code,
    // Include custom properties but filter sensitive ones
    ...Object.keys(error).reduce((acc, key) => {
      const sensitiveKeys = ['password', 'token', 'secret', 'key', 'credential', 'auth'];
      if (!sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
        acc[key] = error[key];
      }
      return acc;
    }, {}),
  };
}

/**
 * Create error with additional context
 * @param {string} message - Error message
 * @param {Object} context - Error context
 * @returns {Error} Error with context
 */
export function createContextualError(message, context = {}) {
  const error = new Error(message);
  Object.assign(error, context);
  return error;
}

export default {
  correlationMiddleware,
  addCorrelationHeader,
  getCorrelationId,
  RequestTimer,
  withErrorTracking,
  withObservability,
  createTrackedOperation,
  sanitizeError,
  createContextualError,
  CORRELATION_ID_HEADER,
  REQUEST_ID_HEADER,
};
