import pino from 'pino';

/**
 * Production-ready structured logger using Pino
 * - JSON output in production, pretty-print in development
 * - Correlation ID support via context
 * - Environment-aware log levels
 */

// Determine log level based on environment
const getLogLevel = () => {
  const env = process.env.NODE_ENV || 'development';
  if (process.env.LOG_LEVEL) {
    return process.env.LOG_LEVEL;
  }
  return env === 'production' ? 'info' : 'debug';
};

// Configure transport for development (pretty-print)
const getTransportConfig = () => {
  if (process.env.NODE_ENV !== 'production' && !process.env.LOG_JSON) {
    return {
      target: 'pino-pretty',
      options: {
        colorize: true,
        levelFirst: true,
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
        messageFormat: '{msg}',
      },
    };
  }
  return undefined;
};

// Base logger configuration
const baseConfig = {
  level: getLogLevel(),
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
    bindings: () => ({}), // Remove pid and hostname from default bindings
  },
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["set-cookie"]',
      'req.body.password',
      'req.body.token',
      'req.body.apiKey',
      'req.body.accessToken',
      'req.body.refreshToken',
    ],
    censor: '[REDACTED]',
  },
};

// Create the transport if in development
const transport = getTransportConfig();
const loggerConfig = transport
  ? { ...baseConfig, transport }
  : baseConfig;

// Create base logger instance
const baseLogger = pino(loggerConfig);

/**
 * Create a child logger with correlation context
 * @param {Object} context - Context object containing metadata
 * @param {string} [context.correlationId] - Request correlation ID
 * @param {string} [context.requestId] - Alternative request ID
 * @param {string} [context.userId] - User identifier
 * @param {string} [context.tenantId] - Tenant/organization identifier
 * @param {string} [context.service] - Service name
 * @param {string} [context.component] - Component name
 * @returns {pino.Logger} Child logger instance
 */
export function createLogger(context = {}) {
  const bindings = {};

  // Add correlation ID if provided
  if (context.correlationId || context.requestId) {
    bindings.correlationId = context.correlationId || context.requestId;
  }

  // Add other context fields
  if (context.userId) bindings.userId = context.userId;
  if (context.tenantId) bindings.tenantId = context.tenantId;
  if (context.service) bindings.service = context.service;
  if (context.component) bindings.component = context.component;

  // Add any extra context fields
  const reservedKeys = ['correlationId', 'requestId', 'userId', 'tenantId', 'service', 'component'];
  const extraContext = Object.keys(context)
    .filter(key => !reservedKeys.includes(key))
    .reduce((acc, key) => {
      acc[key] = context[key];
      return acc;
    }, {});

  return baseLogger.child({ ...bindings, ...extraContext });
}

/**
 * Log levels enum for reference
 */
export const LogLevel = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
  TRACE: 'trace',
};

/**
 * Convenience methods for creating loggers with specific contexts
 */
export const LoggerFactory = {
  /**
   * Create a logger for HTTP requests
   * @param {Object} req - Next.js request object
   * @param {string} [correlationId] - Optional correlation ID
   * @returns {pino.Logger}
   */
  forRequest: (req, correlationId) => {
    const context = {
      correlationId,
      method: req.method,
      path: req.url,
      userAgent: req.headers?.['user-agent'],
      ip: req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress,
    };
    return createLogger(context);
  },

  /**
   * Create a logger for a specific service/module
   * @param {string} serviceName - Name of the service
   * @param {Object} [context] - Additional context
   * @returns {pino.Logger}
   */
  forService: (serviceName, context = {}) => {
    return createLogger({ service: serviceName, ...context });
  },

  /**
   * Create a logger for a specific component
   * @param {string} componentName - Name of the component
   * @param {Object} [context] - Additional context
   * @returns {pino.Logger}
   */
  forComponent: (componentName, context = {}) => {
    return createLogger({ component: componentName, ...context });
  },

  /**
   * Create a logger for background jobs
   * @param {string} jobName - Name of the job
   * @param {Object} [context] - Additional context
   * @returns {pino.Logger}
   */
  forJob: (jobName, context = {}) => {
    return createLogger({ job: jobName, ...context });
  },
};

// Export singleton instance (no context)
export const logger = baseLogger;

// Export default singleton
export default baseLogger;
