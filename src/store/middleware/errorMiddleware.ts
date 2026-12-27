/**
 * Error Middleware for Zustand stores.
 * Catches errors in store actions and emits error events.
 */

import type { StateCreator, StoreMutatorIdentifier } from 'zustand';
import type { ErrorMiddlewareOptions, Timestamp } from '../../types';
import { eventBus } from '../core/eventBus';

// ============================================================================
// Types
// ============================================================================

/**
 * Extended error middleware options.
 */
export interface ErrorOptions extends ErrorMiddlewareOptions {
  /** Custom error transformer */
  transformError?: (error: unknown) => Error;
  /** Whether to rethrow errors after handling */
  rethrow?: boolean;
  /** Error recovery function */
  recover?: (error: Error, get: () => unknown, set: (partial: unknown) => void) => void;
  /** Debounce time for repeated errors (ms) */
  errorDebounceTime?: number;
}

/**
 * Error state added to store.
 */
export interface ErrorState {
  /** Current error if any */
  error: Error | null;
  /** Timestamp when error occurred */
  errorTimestamp: number | null;
  /** Number of consecutive errors */
  errorCount: number;
  /** Action that caused the error */
  errorAction: string | null;
}

/**
 * Error actions added to store.
 */
export interface ErrorActions {
  /** Clear the current error state */
  clearError: () => void;
  /** Set an error manually */
  setError: (error: Error, action?: string) => void;
}

/**
 * State with error handling attached.
 */
export type WithError<T> = T & ErrorState & ErrorActions;

// ============================================================================
// Error Tracking
// ============================================================================

/**
 * Track recent errors to prevent flooding.
 */
class ErrorTracker {
  private errors: Map<string, { count: number; lastTime: number }> = new Map();
  private readonly debounceTime: number;

  constructor(debounceTime: number = 1000) {
    this.debounceTime = debounceTime;
  }

  /**
   * Check if error should be reported (not debounced).
   * @param errorKey - Unique error identifier
   * @returns True if error should be reported
   */
  shouldReport(errorKey: string): boolean {
    const now = Date.now();
    const existing = this.errors.get(errorKey);

    if (!existing) {
      this.errors.set(errorKey, { count: 1, lastTime: now });
      return true;
    }

    if (now - existing.lastTime > this.debounceTime) {
      this.errors.set(errorKey, { count: 1, lastTime: now });
      return true;
    }

    existing.count++;
    existing.lastTime = now;
    return false;
  }

  /**
   * Get error count for a specific error.
   * @param errorKey - Unique error identifier
   * @returns Error count
   */
  getCount(errorKey: string): number {
    return this.errors.get(errorKey)?.count ?? 0;
  }

  /**
   * Clear all tracked errors.
   */
  clear(): void {
    this.errors.clear();
  }
}

// ============================================================================
// Error Middleware Implementation
// ============================================================================

type ErrorMiddleware = <
  T extends object,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = [],
>(
  initializer: StateCreator<T, Mps, Mcs>,
  options: ErrorOptions
) => StateCreator<WithError<T>, Mps, Mcs>;

/**
 * Create error middleware for Zustand.
 */
function createErrorMiddlewareImpl<T extends object>(
  storeInitializer: StateCreator<T, [], []>,
  options: ErrorOptions
): StateCreator<WithError<T>, [], []> {
  return (set, get, api) => {
    const {
      storeName,
      onError,
      shouldEmitEvent = true,
      transformError = (e) => (e instanceof Error ? e : new Error(String(e))),
      rethrow = false,
      recover,
      errorDebounceTime = 1000,
    } = options;

    // Error tracker for debouncing
    const errorTracker = new ErrorTracker(errorDebounceTime);

    // Current action being executed
    let currentAction: string | null = null;

    /**
     * Handle an error from a store action.
     */
    const handleError = (error: unknown, actionName?: string): void => {
      const transformedError = transformError(error);
      const errorKey = `${transformedError.name}:${transformedError.message}`;
      const timestamp = Date.now() as Timestamp;

      // Update error state
      set((state) => ({
        ...state,
        error: transformedError,
        errorTimestamp: timestamp,
        errorCount: ((state as unknown as ErrorState).errorCount ?? 0) + 1,
        errorAction: actionName ?? currentAction ?? null,
      }));

      // Check if we should report this error
      if (errorTracker.shouldReport(errorKey)) {
        // Log in development
        if (__DEV__) {
          console.error(
            `[ErrorMiddleware] Error in ${storeName}${actionName ? `.${actionName}` : ''}:`,
            transformedError
          );
        }

        // Call error callback
        onError?.(transformedError, storeName);

        // Emit event if enabled
        if (shouldEmitEvent) {
          eventBus.emit(
            'STORE_ERROR',
            {
              storeName,
              error: transformedError,
              action: actionName ?? currentAction ?? undefined,
              timestamp,
            },
            storeName
          );
        }
      }

      // Try to recover if recovery function provided
      if (recover) {
        try {
          recover(transformedError, get as () => unknown, set as (partial: unknown) => void);
        } catch (recoveryError) {
          if (__DEV__) {
            console.error('[ErrorMiddleware] Recovery failed:', recoveryError);
          }
        }
      }

      // Rethrow if configured
      if (rethrow) {
        throw transformedError;
      }
    };

    /**
     * Wrap a function to catch errors.
     */
    const wrapFunction = <F extends (...args: unknown[]) => unknown>(
      fn: F,
      actionName: string
    ): F => {
      return ((...args: unknown[]) => {
        currentAction = actionName;
        try {
          const result = fn(...args);

          // Handle async functions
          if (result instanceof Promise) {
            return result.catch((error) => {
              handleError(error, actionName);
              return undefined;
            });
          }

          return result;
        } catch (error) {
          handleError(error, actionName);
          return undefined;
        } finally {
          currentAction = null;
        }
      }) as F;
    };

    // Error state
    const errorState: ErrorState = {
      error: null,
      errorTimestamp: null,
      errorCount: 0,
      errorAction: null,
    };

    // Error actions
    const errorActions: ErrorActions = {
      clearError: () => {
        set((state) => ({
          ...state,
          error: null,
          errorTimestamp: null,
          errorCount: 0,
          errorAction: null,
        }));
      },
      setError: (error: Error, action?: string) => {
        handleError(error, action);
      },
    };

    // Wrap set to catch errors in state updates
    const wrappedSet = ((partial: WithError<T> | Partial<WithError<T>> | ((state: WithError<T>) => WithError<T> | Partial<WithError<T>>)) => {
      try {
        set(partial);
      } catch (error) {
        handleError(error, 'setState');
      }
    }) as typeof set;

    // Create store with wrapped set
    const initialState = storeInitializer(
      wrappedSet as Parameters<typeof storeInitializer>[0],
      get as Parameters<typeof storeInitializer>[1],
      api as Parameters<typeof storeInitializer>[2]
    );

    // Wrap all functions in the state to catch errors
    const wrappedState = { ...initialState } as Record<string, unknown>;

    for (const key of Object.keys(initialState as object)) {
      const value = (initialState as Record<string, unknown>)[key];

      if (typeof value === 'function') {
        wrappedState[key] = wrapFunction(
          value as (...args: unknown[]) => unknown,
          key
        );
      }
    }

    // Return combined state
    return {
      ...wrappedState,
      ...errorState,
      ...errorActions,
    } as WithError<T>;
  };
}

/**
 * Error middleware for Zustand stores.
 * Catches errors in store actions and manages error state.
 * @param options - Error handling configuration options
 * @returns Middleware function
 */
export const createErrorMiddleware = createErrorMiddlewareImpl as unknown as ErrorMiddleware;

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a custom error type for store errors.
 */
export class StoreError extends Error {
  readonly storeName: string;
  readonly action?: string;
  readonly originalError?: Error;

  constructor(
    message: string,
    storeName: string,
    action?: string,
    originalError?: Error
  ) {
    super(message);
    this.name = 'StoreError';
    this.storeName = storeName;
    this.action = action;
    this.originalError = originalError;

    // Maintain proper stack trace (V8 only)
    const ErrorWithCapture = Error as ErrorConstructorWithCaptureStackTrace;
    if (typeof ErrorWithCapture.captureStackTrace === 'function') {
      ErrorWithCapture.captureStackTrace(this, StoreError);
    }
  }
}

/**
 * Extended ErrorConstructor type for V8 environments.
 */
interface ErrorConstructorWithCaptureStackTrace extends ErrorConstructor {
  captureStackTrace?: (targetObject: object, constructorOpt?: Function) => void;
}

/**
 * Create an error transformer that wraps errors in StoreError.
 * @param storeName - Store name for the error
 * @returns Error transformer function
 */
export function createStoreErrorTransformer(
  storeName: string
): (error: unknown) => Error {
  return (error: unknown) => {
    if (error instanceof StoreError) {
      return error;
    }

    const originalError = error instanceof Error ? error : new Error(String(error));
    return new StoreError(
      originalError.message,
      storeName,
      undefined,
      originalError
    );
  };
}

/**
 * Create an error handler that reports to an external service.
 * @param reporter - Error reporting function
 * @returns Error handler function
 */
export function createErrorReporter(
  reporter: (error: Error, context: { storeName: string }) => void
): (error: Error, storeName: string) => void {
  return (error: Error, storeName: string) => {
    reporter(error, { storeName });
  };
}

/**
 * Create a recovery function that resets to initial state.
 * @param initialState - Initial state to reset to
 * @returns Recovery function
 */
export function createResetRecovery<T>(
  initialState: T
): (error: Error, get: () => unknown, set: (partial: unknown) => void) => void {
  return (_error, _get, set) => {
    set(initialState);
  };
}

// ============================================================================
// Selectors
// ============================================================================

/**
 * Selector to get error state.
 */
export function selectError<T extends ErrorState>(state: T): Error | null {
  return state.error;
}

/**
 * Selector to check if there's an error.
 */
export function selectHasError<T extends ErrorState>(state: T): boolean {
  return state.error !== null;
}

/**
 * Selector to get error details.
 */
export function selectErrorDetails<T extends ErrorState>(
  state: T
): {
  error: Error | null;
  timestamp: number | null;
  count: number;
  action: string | null;
} {
  return {
    error: state.error,
    timestamp: state.errorTimestamp,
    count: state.errorCount,
    action: state.errorAction,
  };
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Log all store errors.
 */
export function enableErrorLogging(): () => void {
  if (!__DEV__) {
    return () => {};
  }

  return eventBus.subscribe('STORE_ERROR', (event) => {
    const payload = event.payload as {
      storeName: string;
      error: Error;
      action?: string;
      timestamp: number;
    };

    console.error(
      `%c[StoreError] ${payload.storeName}${payload.action ? `.${payload.action}` : ''}`,
      'color: #EF4444; font-weight: bold;',
      payload.error
    );
  });
}
