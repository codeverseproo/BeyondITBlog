/**
 * Resilience utilities for handling failures gracefully.
 * Provides retry with exponential backoff, circuit breaker pattern, and timeout wrappers.
 */

// Circuit breaker states
export const CircuitState = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
};

/**
 * Default retry configuration
 */
const DEFAULT_RETRY_OPTIONS = {
  maxAttempts: 3,
  initialDelay: 100,
  maxDelay: 30000,
  backoffFactor: 2,
  retryableErrors: null, // Function to determine if error is retryable, or null for all errors
  onRetry: null, // Callback invoked on each retry: (attempt, error, delay) => void
};

/**
 * Retries an async function with exponential backoff.
 *
 * @param {Function} fn - Async function to execute
 * @param {Object} options - Retry options
 * @param {number} options.maxAttempts - Maximum number of attempts (default: 3)
 * @param {number} options.initialDelay - Initial delay in ms (default: 100)
 * @param {number} options.maxDelay - Maximum delay cap in ms (default: 30000)
 * @param {number} options.backoffFactor - Multiplier for each retry (default: 2)
 * @param {Function|null} options.retryableErrors - Predicate to determine if error is retryable
 * @param {Function|null} options.onRetry - Callback for retry events
 * @returns {Promise<any>} - Result of the function
 * @throws {Error} - Last error after all retries exhausted
 */
export async function retryWithBackoff(fn, options = {}) {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  const { maxAttempts, initialDelay, maxDelay, backoffFactor, retryableErrors, onRetry } = config;

  let lastError;
  let delay = initialDelay;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Check if this error should be retried
      if (retryableErrors && !retryableErrors(error)) {
        throw error;
      }

      // If this was the last attempt, throw the error
      if (attempt === maxAttempts) {
        throw error;
      }

      // Invoke retry callback if provided
      if (onRetry) {
        onRetry(attempt, error, delay);
      }

      // Wait before next attempt
      await sleep(delay);

      // Calculate next delay with exponential backoff, capped at maxDelay
      delay = Math.min(delay * backoffFactor, maxDelay);
    }
  }

  // This should never be reached, but TypeScript/ESLint prefer explicit throw
  throw lastError;
}

/**
 * Sleep utility for delays.
 *
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * CircuitBreaker implements the circuit breaker pattern to prevent cascading failures.
 *
 * States:
 * - CLOSED: Normal operation, requests pass through
 * - OPEN: Requests fail fast, no attempts are made
 * - HALF_OPEN: Limited requests allowed to test if service recovered
 */
export class CircuitBreaker {
  /**
   * Creates a new CircuitBreaker instance.
   *
   * @param {Object} options - Configuration options
   * @param {number} options.failureThreshold - Failures before opening (default: 5)
   * @param {number} options.halfOpenAfter - Time in ms before attempting half-open (default: 10000)
   * @param {number} options.successThreshold - Successes in half-open to close (default: 2)
   * @param {Function|null} options.onStateChange - Callback for state changes
   */
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold ?? 5;
    this.halfOpenAfter = options.halfOpenAfter ?? 10000;
    this.successThreshold = options.successThreshold ?? 2;
    this.onStateChange = options.onStateChange ?? null;

    this._state = CircuitState.CLOSED;
    this._failureCount = 0;
    this._successCount = 0;
    this._lastFailureTime = null;
    this._lastStateChangeTime = Date.now();
  }

  /**
   * Gets the current state of the circuit breaker.
   * @returns {string} Current state
   */
  get state() {
    // Auto-transition from OPEN to HALF_OPEN after halfOpenAfter
    if (this._state === CircuitState.OPEN) {
      const elapsed = Date.now() - this._lastFailureTime;
      if (elapsed >= this.halfOpenAfter) {
        this._transitionTo(CircuitState.HALF_OPEN);
      }
    }
    return this._state;
  }

  /**
   * Gets the current failure count.
   * @returns {number} Number of consecutive failures
   */
  get failureCount() {
    return this._failureCount;
  }

  /**
   * Checks if requests are allowed through the circuit.
   * @returns {boolean} True if requests can be attempted
   */
  isAllowed() {
    const currentState = this.state;

    if (currentState === CircuitState.CLOSED) {
      return true;
    }

    if (currentState === CircuitState.HALF_OPEN) {
      // In half-open, allow one request at a time
      return true;
    }

    // OPEN state: fail fast
    return false;
  }

  /**
   * Wraps an async function with circuit breaker logic.
   *
   * @param {Function} fn - Async function to wrap
   * @returns {Promise<any>} - Result of the function
   * @throws {Error} - CircuitOpenError if circuit is open, or the original error
   */
  async execute(fn) {
    if (!this.isAllowed()) {
      throw new CircuitOpenError('Circuit breaker is OPEN - failing fast');
    }

    try {
      const result = await fn();
      this._recordSuccess();
      return result;
    } catch (error) {
      this._recordFailure();
      throw error;
    }
  }

  /**
   * Records a successful operation.
   * @private
   */
  _recordSuccess() {
    this._failureCount = 0;

    if (this._state === CircuitState.HALF_OPEN) {
      this._successCount++;

      if (this._successCount >= this.successThreshold) {
        this._transitionTo(CircuitState.CLOSED);
      }
    }
  }

  /**
   * Records a failed operation.
   * @private
   */
  _recordFailure() {
    this._failureCount++;
    this._successCount = 0;
    this._lastFailureTime = Date.now();

    if (this._state === CircuitState.HALF_OPEN) {
      // Any failure in half-open immediately opens the circuit
      this._transitionTo(CircuitState.OPEN);
    } else if (this._state === CircuitState.CLOSED &&
               this._failureCount >= this.failureThreshold) {
      this._transitionTo(CircuitState.OPEN);
    }
  }

  /**
   * Transitions to a new state.
   * @private
   * @param {string} newState - The new state
   */
  _transitionTo(newState) {
    const oldState = this._state;
    this._state = newState;
    this._lastStateChangeTime = Date.now();

    // Reset counters on state change
    if (newState === CircuitState.CLOSED) {
      this._failureCount = 0;
      this._successCount = 0;
    } else if (newState === CircuitState.HALF_OPEN) {
      this._successCount = 0;
    }

    if (this.onStateChange) {
      this.onStateChange(oldState, newState);
    }
  }

  /**
   * Forces the circuit to open.
   */
  trip() {
    if (this._state !== CircuitState.OPEN) {
      this._transitionTo(CircuitState.OPEN);
      this._lastFailureTime = Date.now();
    }
  }

  /**
   * Forces the circuit to close (reset).
   */
  reset() {
    if (this._state !== CircuitState.CLOSED) {
      this._transitionTo(CircuitState.CLOSED);
    }
    this._failureCount = 0;
    this._successCount = 0;
  }
}

/**
 * Error thrown when circuit breaker is open.
 */
export class CircuitOpenError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CircuitOpenError';
  }
}

/**
 * Error thrown when an operation times out.
 */
export class TimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Wraps an async function with a timeout.
 *
 * @param {Function} fn - Async function to wrap
 * @param {number} timeoutMs - Timeout in milliseconds
 * @param {string} errorMessage - Custom error message (optional)
 * @returns {Promise<any>} - Result of the function
 * @throws {TimeoutError} - If operation times out
 */
export async function withTimeout(fn, timeoutMs, errorMessage) {
  const message = errorMessage ?? `Operation timed out after ${timeoutMs}ms`;

  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new TimeoutError(message));
    }, timeoutMs);

    Promise.resolve()
      .then(() => fn())
      .then((result) => {
        clearTimeout(timeoutId);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}

/**
 * Combines retry with timeout for a complete resilience wrapper.
 *
 * @param {Function} fn - Async function to execute
 * @param {Object} options - Combined options
 * @param {number} options.timeout - Timeout per attempt in ms
 * @param {number} options.maxAttempts - Maximum retry attempts
 * @param {number} options.initialDelay - Initial backoff delay
 * @param {number} options.maxDelay - Maximum backoff delay
 * @returns {Promise<any>} - Result of the function
 */
export async function resilientExecute(fn, options = {}) {
  const { timeout, ...retryOptions } = options;

  const wrappedFn = timeout
    ? () => withTimeout(fn, timeout)
    : fn;

  return retryWithBackoff(wrappedFn, retryOptions);
}

/**
 * Creates a circuit breaker wrapper around a function for easy reuse.
 *
 * @param {Function} fn - Function to wrap
 * @param {Object} circuitOptions - Circuit breaker options
 * @returns {Object} - Object with execute method and circuit breaker instance
 */
export function createCircuitBreakerWrapper(fn, circuitOptions = {}) {
  const circuitBreaker = new CircuitBreaker(circuitOptions);

  return {
    circuitBreaker,
    execute: (...args) => circuitBreaker.execute(() => fn(...args)),
    isAllowed: () => circuitBreaker.isAllowed(),
    reset: () => circuitBreaker.reset(),
    trip: () => circuitBreaker.trip()
  };
}

export default {
  retryWithBackoff,
  CircuitBreaker,
  CircuitState,
  CircuitOpenError,
  TimeoutError,
  withTimeout,
  resilientExecute,
  createCircuitBreakerWrapper
};
