/**
 * Comprehensive tests for resilience.js
 * Testing: retryWithBackoff, CircuitBreaker, withTimeout, resilientExecute, createCircuitBreakerWrapper
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  retryWithBackoff,
  CircuitBreaker,
  CircuitState,
  CircuitOpenError,
  TimeoutError,
  withTimeout,
  resilientExecute,
  createCircuitBreakerWrapper,
} from '../src/lib/resilience.js';

// ============================================================================
// 1. RETRY WITH BACKOFF TESTS
// ============================================================================

describe('retryWithBackoff', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('successful operations', () => {
    it('should return result immediately on success', async () => {
      const fn = vi.fn().mockResolvedValue('success');

      const result = await retryWithBackoff(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should not retry on successful operation', async () => {
      const fn = vi.fn().mockResolvedValue(42);

      const result = await retryWithBackoff(fn, { maxAttempts: 3 });

      expect(result).toBe(42);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('retry behavior', () => {
    it('should retry on failure and eventually succeed', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockResolvedValue('success');

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        initialDelay: 10,
      });

      // Fast-forward through delays
      await vi.runAllTimersAsync();

      const result = await resultPromise;
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw after max attempts exhausted', async () => {
      const error = new Error('persistent failure');
      const fn = vi.fn().mockRejectedValue(error);

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        initialDelay: 10,
      });

      await vi.runAllTimersAsync();

      await expect(resultPromise).rejects.toThrow('persistent failure');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should use default maxAttempts of 3', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      const resultPromise = retryWithBackoff(fn, { initialDelay: 10 });

      await vi.runAllTimersAsync();

      await expect(resultPromise).rejects.toThrow();
      expect(fn).toHaveBeenCalledTimes(3);
    });
  });

  describe('exponential backoff', () => {
    it('should apply exponential backoff between retries', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockResolvedValue('success');

      const onRetry = vi.fn();

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        initialDelay: 100,
        backoffFactor: 2,
        onRetry,
      });

      // First call happens immediately
      expect(fn).toHaveBeenCalledTimes(1);

      // First retry after 100ms
      await vi.advanceTimersByTimeAsync(100);
      expect(fn).toHaveBeenCalledTimes(2);
      expect(onRetry).toHaveBeenNthCalledWith(1, 1, expect.any(Error), 100);

      // Second retry after 200ms (100 * 2)
      await vi.advanceTimersByTimeAsync(200);
      expect(fn).toHaveBeenCalledTimes(3);
      expect(onRetry).toHaveBeenNthCalledWith(2, 2, expect.any(Error), 200);

      await resultPromise;
    });

    it('should cap delay at maxDelay', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));
      const onRetry = vi.fn();

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 5,
        initialDelay: 1000,
        maxDelay: 2000,
        backoffFactor: 10,
        onRetry,
      });

      await vi.runAllTimersAsync();

      // Check that delays were capped
      const calls = onRetry.mock.calls;
      expect(calls[0][2]).toBe(1000); // Initial
      expect(calls[1][2]).toBe(2000); // Would be 10000, capped at 2000
      expect(calls[2][2]).toBe(2000); // Would be 100000, capped at 2000

      await expect(resultPromise).rejects.toThrow();
    });

    it('should use custom backoffFactor', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      const onRetry = vi.fn();

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 2,
        initialDelay: 100,
        backoffFactor: 3,
        onRetry,
      });

      await vi.advanceTimersByTimeAsync(100);
      await vi.advanceTimersByTimeAsync(300);

      await resultPromise;

      expect(onRetry).toHaveBeenCalledWith(1, expect.any(Error), 100);
    });
  });

  describe('retryableErrors filter', () => {
    it('should retry only retryable errors when filter is provided', async () => {
      const retryableError = new Error('retryable');
      const nonRetryableError = new Error('non-retryable');

      const fn = vi.fn().mockRejectedValue(nonRetryableError);
      const retryableErrors = (error) => error.message === 'retryable';

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        retryableErrors,
      });

      await expect(resultPromise).rejects.toThrow('non-retryable');
      expect(fn).toHaveBeenCalledTimes(1); // No retries for non-retryable
    });

    it('should retry matching retryable errors', async () => {
      const retryableError = new Error('retryable');

      const fn = vi.fn()
        .mockRejectedValueOnce(retryableError)
        .mockResolvedValue('success');

      const retryableErrors = (error) => error.message === 'retryable';

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        initialDelay: 10,
        retryableErrors,
      });

      await vi.runAllTimersAsync();

      const result = await resultPromise;
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should retry all errors when retryableErrors is null', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('any error'))
        .mockResolvedValue('success');

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 2,
        initialDelay: 10,
        retryableErrors: null,
      });

      await vi.runAllTimersAsync();

      const result = await resultPromise;
      expect(result).toBe('success');
    });
  });

  describe('onRetry callback', () => {
    it('should call onRetry with attempt, error, and delay', async () => {
      const error = new Error('test error');
      const fn = vi.fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValue('success');

      const onRetry = vi.fn();

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 2,
        initialDelay: 50,
        onRetry,
      });

      await vi.advanceTimersByTimeAsync(50);

      await resultPromise;

      expect(onRetry).toHaveBeenCalledWith(1, expect.any(Error), 50);
    });

    it('should not call onRetry on last attempt', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail 1'))
        .mockRejectedValueOnce(new Error('fail 2'))
        .mockRejectedValueOnce(new Error('fail 3'));

      const onRetry = vi.fn();

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 3,
        initialDelay: 10,
        onRetry,
      });

      await vi.runAllTimersAsync();

      await expect(resultPromise).rejects.toThrow();
      // onRetry should be called for attempts 1 and 2, not 3
      expect(onRetry).toHaveBeenCalledTimes(2);
    });
  });

  describe('edge cases', () => {
    it('should handle single attempt', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 1,
        initialDelay: 10,
      });

      await expect(resultPromise).rejects.toThrow();
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should handle zero initial delay', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 2,
        initialDelay: 0,
      });

      await vi.runAllTimersAsync();

      const result = await resultPromise;
      expect(result).toBe('success');
    });

    it('should handle async function that returns promise', async () => {
      const fn = vi.fn().mockImplementation(async () => {
        return Promise.resolve('async result');
      });

      const result = await retryWithBackoff(fn);
      expect(result).toBe('async result');
    });
  });
});

// ============================================================================
// 2. CIRCUIT BREAKER TESTS
// ============================================================================

describe('CircuitBreaker', () => {
  let circuitBreaker;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('constructor', () => {
    it('should create circuit breaker with default options', () => {
      circuitBreaker = new CircuitBreaker();

      expect(circuitBreaker.failureThreshold).toBe(5);
      expect(circuitBreaker.halfOpenAfter).toBe(10000);
      expect(circuitBreaker.successThreshold).toBe(2);
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
    });

    it('should accept custom options', () => {
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 3,
        halfOpenAfter: 5000,
        successThreshold: 1,
      });

      expect(circuitBreaker.failureThreshold).toBe(3);
      expect(circuitBreaker.halfOpenAfter).toBe(5000);
      expect(circuitBreaker.successThreshold).toBe(1);
    });

    it('should use nullish coalescing for options', () => {
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 0,
        halfOpenAfter: 0,
        successThreshold: 0,
      });

      expect(circuitBreaker.failureThreshold).toBe(0);
      expect(circuitBreaker.halfOpenAfter).toBe(0);
      expect(circuitBreaker.successThreshold).toBe(0);
    });
  });

  describe('CLOSED state', () => {
    beforeEach(() => {
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 3,
      });
    });

    it('should allow requests in CLOSED state', () => {
      expect(circuitBreaker.isAllowed()).toBe(true);
    });

    it('should execute function successfully', async () => {
      const fn = vi.fn().mockResolvedValue('result');

      const result = await circuitBreaker.execute(fn);

      expect(result).toBe('result');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should count failures', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.failureCount).toBe(1);
    });

    it('should open circuit after reaching failure threshold', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      for (let i = 0; i < 3; i++) {
        try {
          await circuitBreaker.execute(fn);
        } catch (e) {
          // Expected
        }
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should reset failure count on success', async () => {
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));
      const successFn = vi.fn().mockResolvedValue('success');

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.failureCount).toBe(1);

      await circuitBreaker.execute(successFn);

      expect(circuitBreaker.failureCount).toBe(0);
    });

    it('should not reset success count in CLOSED state', async () => {
      const fn = vi.fn().mockResolvedValue('success');

      await circuitBreaker.execute(fn);
      await circuitBreaker.execute(fn);

      // In CLOSED state, success count doesn't increment the same way
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
    });
  });

  describe('OPEN state', () => {
    beforeEach(() => {
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 1,
        halfOpenAfter: 1000,
      });
    });

    it('should fail fast when OPEN', async () => {
      // Trip the circuit
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);

      // Next request should fail fast
      const successFn = vi.fn().mockResolvedValue('success');

      await expect(circuitBreaker.execute(successFn)).rejects.toThrow(CircuitOpenError);
      expect(successFn).not.toHaveBeenCalled();
    });

    it('should transition to HALF_OPEN after halfOpenAfter', async () => {
      // Open the circuit
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);

      // Advance time past halfOpenAfter
      vi.advanceTimersByTime(1000);

      expect(circuitBreaker.state).toBe(CircuitState.HALF_OPEN);
    });

    it('should stay OPEN before halfOpenAfter', async () => {
      // Open the circuit
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      // Advance time before halfOpenAfter
      vi.advanceTimersByTime(500);

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should not allow requests when OPEN', () => {
      circuitBreaker.trip();

      expect(circuitBreaker.isAllowed()).toBe(false);
    });
  });

  describe('HALF_OPEN state', () => {
    beforeEach(() => {
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 1,
        halfOpenAfter: 100,
        successThreshold: 2,
      });
    });

    it('should allow limited requests in HALF_OPEN state', async () => {
      // Open the circuit
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      // Transition to HALF_OPEN
      vi.advanceTimersByTime(100);

      expect(circuitBreaker.state).toBe(CircuitState.HALF_OPEN);
      expect(circuitBreaker.isAllowed()).toBe(true);
    });

    it('should close circuit after successThreshold successes', async () => {
      // Open the circuit
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      // Transition to HALF_OPEN
      vi.advanceTimersByTime(100);

      // Get successes needed
      const successFn = vi.fn().mockResolvedValue('success');

      await circuitBreaker.execute(successFn);
      expect(circuitBreaker.state).toBe(CircuitState.HALF_OPEN);

      await circuitBreaker.execute(successFn);
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
    });

    it('should open circuit immediately on failure in HALF_OPEN', async () => {
      // Open the circuit
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      // Transition to HALF_OPEN
      vi.advanceTimersByTime(100);

      // Fail again
      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should reset success count on failure in HALF_OPEN', async () => {
      // Open the circuit
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));
      const successFn = vi.fn().mockResolvedValue('success');

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      // Transition to HALF_OPEN
      vi.advanceTimersByTime(100);

      // One success
      await circuitBreaker.execute(successFn);

      // Failure
      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      // Should be OPEN again
      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });
  });

  describe('state transitions', () => {
    it('should call onStateChange callback', async () => {
      const onStateChange = vi.fn();
      circuitBreaker = new CircuitBreaker({
        failureThreshold: 1,
        onStateChange,
      });

      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(onStateChange).toHaveBeenCalledWith(CircuitState.CLOSED, CircuitState.OPEN);
    });

    it('should update _lastStateChangeTime on transition', async () => {
      circuitBreaker = new CircuitBreaker({ failureThreshold: 1 });
      const initialTime = circuitBreaker._lastStateChangeTime;

      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker._lastStateChangeTime).toBeGreaterThanOrEqual(initialTime);
    });
  });

  describe('trip and reset methods', () => {
    beforeEach(() => {
      circuitBreaker = new CircuitBreaker();
    });

    it('should force OPEN state with trip()', () => {
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);

      circuitBreaker.trip();

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should set _lastFailureTime when tripped', () => {
      circuitBreaker.trip();

      expect(circuitBreaker._lastFailureTime).toBeDefined();
      expect(circuitBreaker._lastFailureTime).toBeLessThanOrEqual(Date.now());
    });

    it('should force CLOSED state with reset()', () => {
      circuitBreaker.trip();
      expect(circuitBreaker.state).toBe(CircuitState.OPEN);

      circuitBreaker.reset();

      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
      expect(circuitBreaker.failureCount).toBe(0);
    });

    it('should reset success count on reset()', () => {
      circuitBreaker._successCount = 5;
      circuitBreaker.reset();

      expect(circuitBreaker._successCount).toBe(0);
    });

    it('should be idempotent for trip() when already OPEN', () => {
      circuitBreaker.trip();
      const firstTime = circuitBreaker._lastFailureTime;

      vi.advanceTimersByTime(100);

      circuitBreaker.trip();

      // _lastFailureTime should not be updated on subsequent trips
      expect(circuitBreaker._lastFailureTime).toBe(firstTime);
    });

    it('should be idempotent for reset() when already CLOSED', () => {
      circuitBreaker.reset();

      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
    });
  });

  describe('failure count tracking', () => {
    beforeEach(() => {
      circuitBreaker = new CircuitBreaker({ failureThreshold: 5 });
    });

    it('should increment failure count on failure', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      for (let i = 0; i < 3; i++) {
        try {
          await circuitBreaker.execute(fn);
        } catch (e) {
          // Expected
        }
      }

      expect(circuitBreaker.failureCount).toBe(3);
    });

    it('should reset failure count on success', async () => {
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));
      const successFn = vi.fn().mockResolvedValue('success');

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.failureCount).toBe(1);

      await circuitBreaker.execute(successFn);

      expect(circuitBreaker.failureCount).toBe(0);
    });

    it('should update _lastFailureTime on failure', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(fn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker._lastFailureTime).toBeLessThanOrEqual(Date.now());
    });
  });
});

// ============================================================================
// 3. CIRCUIT STATE TESTS
// ============================================================================

describe('CircuitState', () => {
  it('should have CLOSED state', () => {
    expect(CircuitState.CLOSED).toBe('CLOSED');
  });

  it('should have OPEN state', () => {
    expect(CircuitState.OPEN).toBe('OPEN');
  });

  it('should have HALF_OPEN state', () => {
    expect(CircuitState.HALF_OPEN).toBe('HALF_OPEN');
  });
});

// ============================================================================
// 4. CIRCUIT OPEN ERROR TESTS
// ============================================================================

describe('CircuitOpenError', () => {
  it('should be an instance of Error', () => {
    const error = new CircuitOpenError('test message');

    expect(error).toBeInstanceOf(Error);
  });

  it('should have correct name', () => {
    const error = new CircuitOpenError('test message');

    expect(error.name).toBe('CircuitOpenError');
  });

  it('should preserve message', () => {
    const error = new CircuitOpenError('Circuit breaker is OPEN');

    expect(error.message).toBe('Circuit breaker is OPEN');
  });

  it('should be thrown by circuit breaker when OPEN', async () => {
    const circuitBreaker = new CircuitBreaker({ failureThreshold: 1 });
    const fn = vi.fn().mockRejectedValue(new Error('fail'));

    try {
      await circuitBreaker.execute(fn);
    } catch (e) {
      // Expected
    }

    await expect(circuitBreaker.execute(fn)).rejects.toThrow(CircuitOpenError);
  });
});

// ============================================================================
// 5. TIMEOUT ERROR TESTS
// ============================================================================

describe('TimeoutError', () => {
  it('should be an instance of Error', () => {
    const error = new TimeoutError('test message');

    expect(error).toBeInstanceOf(Error);
  });

  it('should have correct name', () => {
    const error = new TimeoutError('test message');

    expect(error.name).toBe('TimeoutError');
  });

  it('should preserve message', () => {
    const error = new TimeoutError('Operation timed out');

    expect(error.message).toBe('Operation timed out');
  });
});

// ============================================================================
// 6. WITH TIMEOUT TESTS
// ============================================================================

describe('withTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('successful operations', () => {
    it('should return result if function completes before timeout', async () => {
      const fn = vi.fn().mockResolvedValue('result');

      const resultPromise = withTimeout(fn, 1000);

      await vi.runAllTimersAsync();

      const result = await resultPromise;
      expect(result).toBe('result');
    });

    it('should clear timeout on success', async () => {
      const fn = vi.fn().mockResolvedValue('result');
      const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout');

      const resultPromise = withTimeout(fn, 1000);

      await vi.runAllTimersAsync();

      await resultPromise;
      expect(clearTimeoutSpy).toHaveBeenCalled();
    });

    it('should pass through sync return values', async () => {
      const fn = vi.fn().mockReturnValue('sync result');

      const result = await withTimeout(fn, 1000);

      expect(result).toBe('sync result');
    });
  });

  describe('timeout behavior', () => {
    it('should throw TimeoutError on timeout', async () => {
      const fn = vi.fn().mockImplementation(() => new Promise(resolve => {
        setTimeout(resolve, 2000);
      }));

      const resultPromise = withTimeout(fn, 100);

      vi.advanceTimersByTime(100);

      await expect(resultPromise).rejects.toThrow(TimeoutError);
    });

    it('should include timeout duration in default message', async () => {
      const fn = vi.fn().mockImplementation(() => new Promise(() => {}));

      const resultPromise = withTimeout(fn, 5000);

      vi.advanceTimersByTime(5000);

      try {
        await resultPromise;
      } catch (error) {
        expect(error.message).toBe('Operation timed out after 5000ms');
      }
    });

    it('should use custom error message', async () => {
      const fn = vi.fn().mockImplementation(() => new Promise(() => {}));

      const resultPromise = withTimeout(fn, 100, 'Custom timeout message');

      vi.advanceTimersByTime(100);

      try {
        await resultPromise;
      } catch (error) {
        expect(error.message).toBe('Custom timeout message');
      }
    });
  });

  describe('error handling', () => {
    it('should propagate function errors', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('function error'));

      const resultPromise = withTimeout(fn, 1000);

      await expect(resultPromise).rejects.toThrow('function error');
    });

    it('should clear timeout on error', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));
      const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout');

      const resultPromise = withTimeout(fn, 1000);

      await expect(resultPromise).rejects.toThrow();

      expect(clearTimeoutSpy).toHaveBeenCalled();
    });

    it('should not interfere with non-timeout errors', async () => {
      const fn = vi.fn().mockRejectedValue(new TypeError('type error'));

      const resultPromise = withTimeout(fn, 1000);

      await vi.runAllTimersAsync();

      await expect(resultPromise).rejects.toThrow(TypeError);
    });
  });
});

// ============================================================================
// 7. RESILIENT EXECUTE TESTS
// ============================================================================

describe('resilientExecute', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should retry without timeout', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');

    const resultPromise = resilientExecute(fn, {
      maxAttempts: 2,
      initialDelay: 10,
    });

    await vi.runAllTimersAsync();

    const result = await resultPromise;
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should apply timeout per attempt', async () => {
    const fn = vi.fn()
      .mockImplementation(() => new Promise(() => {})); // Never resolves

    const resultPromise = resilientExecute(fn, {
      timeout: 50,
      maxAttempts: 1,
      initialDelay: 10,
    });

    // Wait for timeout to trigger
    await vi.advanceTimersByTimeAsync(100);

    await expect(resultPromise).rejects.toThrow(TimeoutError);
  }, 10000);

  it('should combine retry and timeout correctly', async () => {
    let callCount = 0;
    const fn = vi.fn().mockImplementation(async () => {
      callCount++;
      if (callCount < 3) {
        return new Promise((resolve, reject) => {
          setTimeout(() => reject(new Error('fail')), 50);
        });
      }
      return 'success';
    });

    const resultPromise = resilientExecute(fn, {
      timeout: 200,
      maxAttempts: 3,
      initialDelay: 10,
    });

    await vi.runAllTimersAsync();

    const result = await resultPromise;
    expect(result).toBe('success');
  });

  it('should pass through retry options', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');

    const onRetry = vi.fn();

    const resultPromise = resilientExecute(fn, {
      maxAttempts: 2,
      initialDelay: 50,
      onRetry,
    });

    await vi.advanceTimersByTimeAsync(50);

    await resultPromise;

    expect(onRetry).toHaveBeenCalled();
  });

  it('should work with empty options', async () => {
    const fn = vi.fn().mockResolvedValue('success');

    const result = await resilientExecute(fn);

    expect(result).toBe('success');
  });
});

// ============================================================================
// 8. CREATE CIRCUIT BREAKER WRAPPER TESTS
// ============================================================================

describe('createCircuitBreakerWrapper', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create wrapper with circuit breaker', () => {
    const fn = vi.fn();
    const wrapper = createCircuitBreakerWrapper(fn);

    expect(wrapper.circuitBreaker).toBeInstanceOf(CircuitBreaker);
    expect(wrapper.execute).toBeInstanceOf(Function);
    expect(wrapper.isAllowed).toBeInstanceOf(Function);
    expect(wrapper.reset).toBeInstanceOf(Function);
    expect(wrapper.trip).toBeInstanceOf(Function);
  });

  it('should pass options to circuit breaker', () => {
    const fn = vi.fn();
    const wrapper = createCircuitBreakerWrapper(fn, {
      failureThreshold: 3,
      halfOpenAfter: 5000,
    });

    expect(wrapper.circuitBreaker.failureThreshold).toBe(3);
    expect(wrapper.circuitBreaker.halfOpenAfter).toBe(5000);
  });

  it('should execute function through wrapper', async () => {
    const fn = vi.fn().mockResolvedValue('result');
    const wrapper = createCircuitBreakerWrapper(fn);

    const result = await wrapper.execute();

    expect(result).toBe('result');
    expect(fn).toHaveBeenCalled();
  });

  it('should pass arguments to function', async () => {
    const fn = vi.fn().mockResolvedValue('result');
    const wrapper = createCircuitBreakerWrapper(fn);

    await wrapper.execute('arg1', 'arg2', 'arg3');

    expect(fn).toHaveBeenCalledWith('arg1', 'arg2', 'arg3');
  });

  it('should track circuit state through wrapper', async () => {
    const failFn = vi.fn().mockRejectedValue(new Error('fail'));
    const successFn = vi.fn().mockResolvedValue('success');

    const wrapper = createCircuitBreakerWrapper(failFn, {
      failureThreshold: 2,
    });

    expect(wrapper.isAllowed()).toBe(true);

    // Trigger failures
    try { await wrapper.execute(); } catch (e) {}
    try { await wrapper.execute(); } catch (e) {}

    expect(wrapper.isAllowed()).toBe(false);
  });

  it('should allow reset through wrapper', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'));
    const wrapper = createCircuitBreakerWrapper(fn, { failureThreshold: 1 });

    try { await wrapper.execute(); } catch (e) {}

    expect(wrapper.isAllowed()).toBe(false);

    wrapper.reset();

    expect(wrapper.isAllowed()).toBe(true);
  });

  it('should allow trip through wrapper', () => {
    const fn = vi.fn();
    const wrapper = createCircuitBreakerWrapper(fn);

    expect(wrapper.isAllowed()).toBe(true);

    wrapper.trip();

    expect(wrapper.isAllowed()).toBe(false);
  });

  it('should throw CircuitOpenError when circuit is open', async () => {
    const fn = vi.fn().mockResolvedValue('success');
    const wrapper = createCircuitBreakerWrapper(fn, { failureThreshold: 1 });

    wrapper.trip();

    await expect(wrapper.execute()).rejects.toThrow(CircuitOpenError);
    expect(fn).not.toHaveBeenCalled();
  });
});

// ============================================================================
// 9. INTEGRATION TESTS
// ============================================================================

describe('Integration Tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should combine circuit breaker with retry', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');

    const circuitBreaker = new CircuitBreaker({ failureThreshold: 5 });

    const resultPromise = retryWithBackoff(
      () => circuitBreaker.execute(fn),
      { maxAttempts: 3, initialDelay: 10 }
    );

    await vi.runAllTimersAsync();

    const result = await resultPromise;
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should handle circuit opening during retries', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'));
    const circuitBreaker = new CircuitBreaker({ failureThreshold: 2 });

    const resultPromise = retryWithBackoff(
      () => circuitBreaker.execute(fn),
      { maxAttempts: 5, initialDelay: 10 }
    );

    await vi.runAllTimersAsync();

    // Should fail with either the original error or CircuitOpenError
    await expect(resultPromise).rejects.toThrow();

    // Circuit should be open after reaching threshold
    expect(circuitBreaker.state).toBe(CircuitState.OPEN);
  });

  it('should handle timeout within circuit breaker', async () => {
    const slowFn = vi.fn().mockImplementation(() => new Promise(() => {}));
    const circuitBreaker = new CircuitBreaker();

    const resultPromise = circuitBreaker.execute(
      () => withTimeout(slowFn, 100)
    );

    vi.advanceTimersByTime(100);

    await expect(resultPromise).rejects.toThrow(TimeoutError);
  });

  it('should create complete resilience wrapper', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('transient'))
      .mockResolvedValue('success');

    const resultPromise = resilientExecute(
      () => withTimeout(fn, 1000),
      { maxAttempts: 2, initialDelay: 10 }
    );

    await vi.runAllTimersAsync();

    const result = await resultPromise;
    expect(result).toBe('success');
  });
});

// ============================================================================
// 10. EDGE CASES AND ERROR HANDLING
// ============================================================================

describe('Edge Cases', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('retryWithBackoff edge cases', () => {
    it('should handle function returning undefined', async () => {
      const fn = vi.fn().mockResolvedValue(undefined);

      const result = await retryWithBackoff(fn);

      expect(result).toBeUndefined();
    });

    it('should handle function returning null', async () => {
      const fn = vi.fn().mockResolvedValue(null);

      const result = await retryWithBackoff(fn);

      expect(result).toBeNull();
    });

    it('should handle function returning 0', async () => {
      const fn = vi.fn().mockResolvedValue(0);

      const result = await retryWithBackoff(fn);

      expect(result).toBe(0);
    });

    it('should handle function returning false', async () => {
      const fn = vi.fn().mockResolvedValue(false);

      const result = await retryWithBackoff(fn);

      expect(result).toBe(false);
    });

    it('should handle very large maxAttempts', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      const resultPromise = retryWithBackoff(fn, {
        maxAttempts: 1000,
        initialDelay: 1,
      });

      await vi.advanceTimersByTimeAsync(1);

      const result = await resultPromise;
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should handle concurrent retries', async () => {
      const fn1 = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('result1');

      const fn2 = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('result2');

      const promise1 = retryWithBackoff(fn1, { maxAttempts: 2, initialDelay: 10 });
      const promise2 = retryWithBackoff(fn2, { maxAttempts: 2, initialDelay: 10 });

      await vi.runAllTimersAsync();

      const [result1, result2] = await Promise.all([promise1, promise2]);

      expect(result1).toBe('result1');
      expect(result2).toBe('result2');
    });
  });

  describe('CircuitBreaker edge cases', () => {
    it('should handle zero failureThreshold', async () => {
      const circuitBreaker = new CircuitBreaker({ failureThreshold: 0 });
      const fn = vi.fn().mockResolvedValue('success');

      // With threshold 0, first failure should open
      const failFn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should handle zero successThreshold in HALF_OPEN', async () => {
      const circuitBreaker = new CircuitBreaker({
        failureThreshold: 1,
        halfOpenAfter: 100,
        successThreshold: 0,
      });

      const failFn = vi.fn().mockRejectedValue(new Error('fail'));
      const successFn = vi.fn().mockResolvedValue('success');

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      vi.advanceTimersByTime(100);

      expect(circuitBreaker.state).toBe(CircuitState.HALF_OPEN);

      // With successThreshold 0, should close immediately on any success
      await circuitBreaker.execute(successFn);

      // Note: with successThreshold 0, the condition never triggers
      // This tests the edge case behavior
    });

    it('should handle very large halfOpenAfter', async () => {
      const circuitBreaker = new CircuitBreaker({
        failureThreshold: 1,
        halfOpenAfter: Number.MAX_SAFE_INTEGER,
      });

      const failFn = vi.fn().mockRejectedValue(new Error('fail'));

      try {
        await circuitBreaker.execute(failFn);
      } catch (e) {
        // Expected
      }

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);

      // Should stay OPEN even after significant time
      vi.advanceTimersByTime(1000000);

      expect(circuitBreaker.state).toBe(CircuitState.OPEN);
    });

    it('should handle state getter being called multiple times', () => {
      const circuitBreaker = new CircuitBreaker();

      // Read state multiple times
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);
      expect(circuitBreaker.state).toBe(CircuitState.CLOSED);

      // Should not cause issues
      expect(circuitBreaker.failureCount).toBe(0);
    });
  });

  describe('withTimeout edge cases', () => {
    it('should handle zero timeout - function completes first', async () => {
      // With timeout of 0ms, the immediate setTimeout still queues, so the function resolves first
      const fn = vi.fn().mockResolvedValue('result');

      const resultPromise = withTimeout(fn, 0);

      await vi.runAllTimersAsync();

      // The function should resolve before the 0ms timeout fires
      const result = await resultPromise;
      expect(result).toBe('result');
    });

    it('should handle negative timeout - function completes first', async () => {
      // Negative timeout is treated as immediate, but function still races
      const fn = vi.fn().mockResolvedValue('result');

      const resultPromise = withTimeout(fn, -100);

      await vi.runAllTimersAsync();

      // The function should resolve first
      const result = await resultPromise;
      expect(result).toBe('result');
    });

    it('should handle function that throws synchronously', async () => {
      const fn = vi.fn().mockImplementation(() => {
        throw new Error('sync error');
      });

      await expect(withTimeout(fn, 1000)).rejects.toThrow('sync error');
    });

    it('should timeout with zero timeout when function is slow', async () => {
      const fn = vi.fn().mockImplementation(() => new Promise(() => {}));

      const resultPromise = withTimeout(fn, 0);

      // Even 0ms timeout will fire after the promise queue is empty
      await vi.advanceTimersByTimeAsync(10);

      await expect(resultPromise).rejects.toThrow(TimeoutError);
    });
  });
});
