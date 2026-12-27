/**
 * Logging Middleware for Zustand stores.
 * Provides development-time logging of state changes.
 */

import type { StateCreator, StoreMutatorIdentifier } from 'zustand';
import type { LoggingMiddlewareOptions } from '../../types';

// ============================================================================
// Types
// ============================================================================

/**
 * Extended logging options.
 */
export interface LoggingOptions extends LoggingMiddlewareOptions {
  /** Store name for log identification */
  name?: string;
  /** Filter function to determine if state change should be logged */
  filter?: (prevState: unknown, nextState: unknown) => boolean;
  /** Custom logger function */
  logger?: typeof console;
  /** Timestamp format */
  timestamp?: boolean;
  /** Log action names if available */
  logActionName?: boolean;
}

/**
 * Diff result for state comparison.
 */
interface StateDiff {
  added: Record<string, unknown>;
  removed: Record<string, unknown>;
  changed: Record<string, { from: unknown; to: unknown }>;
  unchanged: string[];
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Calculate the diff between two states.
 * @param prevState - Previous state
 * @param nextState - Next state
 * @returns Diff object
 */
function calculateDiff(
  prevState: Record<string, unknown>,
  nextState: Record<string, unknown>
): StateDiff {
  const diff: StateDiff = {
    added: {},
    removed: {},
    changed: {},
    unchanged: [],
  };

  const allKeys = new Set([
    ...Object.keys(prevState),
    ...Object.keys(nextState),
  ]);

  for (const key of allKeys) {
    const prevValue = prevState[key];
    const nextValue = nextState[key];

    if (!(key in prevState)) {
      diff.added[key] = nextValue;
    } else if (!(key in nextState)) {
      diff.removed[key] = prevValue;
    } else if (!Object.is(prevValue, nextValue)) {
      diff.changed[key] = { from: prevValue, to: nextValue };
    } else {
      diff.unchanged.push(key);
    }
  }

  return diff;
}

/**
 * Format a value for logging (truncate long strings/arrays).
 * @param value - Value to format
 * @param maxLength - Maximum length
 * @returns Formatted string
 */
function formatValue(value: unknown, maxLength: number = 100): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';

  if (typeof value === 'string') {
    return value.length > maxLength
      ? `"${value.slice(0, maxLength)}..." (${value.length} chars)`
      : `"${value}"`;
  }

  if (Array.isArray(value)) {
    return value.length > 10
      ? `Array(${value.length})`
      : JSON.stringify(value);
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return keys.length > 5
      ? `Object(${keys.length} keys)`
      : JSON.stringify(value);
  }

  return String(value);
}

// ============================================================================
// Console Styles
// ============================================================================

const styles = {
  title: 'color: #9CA3AF; font-weight: bold;',
  storeName: 'color: #8B5CF6; font-weight: bold;',
  prevState: 'color: #EF4444; font-weight: normal;',
  action: 'color: #3B82F6; font-weight: bold;',
  nextState: 'color: #10B981; font-weight: normal;',
  diff: 'color: #F59E0B; font-weight: normal;',
  time: 'color: #6B7280; font-weight: normal;',
  added: 'color: #10B981;',
  removed: 'color: #EF4444;',
  changed: 'color: #F59E0B;',
};

// ============================================================================
// Logging Middleware Implementation
// ============================================================================

type LoggingMiddleware = <
  T extends object,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = [],
>(
  initializer: StateCreator<T, Mps, Mcs>,
  options?: LoggingOptions
) => StateCreator<T, Mps, Mcs>;

/**
 * Create logging middleware for Zustand.
 */
function createLoggingMiddlewareImpl<T extends object>(
  storeInitializer: StateCreator<T, [], []>,
  options: LoggingOptions = {
    enabled: true,
    collapsed: true,
    diff: true,
    colors: true,
  }
): StateCreator<T, [], []> {
  return (set, get, api) => {
    const {
      enabled = __DEV__,
      collapsed = true,
      diff: showDiff = true,
      colors = true,
      name = 'Store',
      filter,
      logger = console,
      timestamp = true,
      logActionName = true,
    } = options;

    // If logging is disabled, just return the original initializer
    if (!enabled) {
      return storeInitializer(set, get, api);
    }

    // Track action names for better logging
    let currentActionName: string | null = null;

    /**
     * Log a state change.
     */
    const logStateChange = (
      prevState: T,
      nextState: T,
      actionName?: string
    ): void => {
      // Apply filter if provided
      if (filter && !filter(prevState, nextState)) {
        return;
      }

      const time = timestamp ? new Date().toISOString().split('T')[1] : '';

      // Determine group method
      const groupMethod = collapsed ? 'groupCollapsed' : 'group';

      // Build title
      const title = actionName
        ? `%c${name}%c @ ${time} %c${actionName}`
        : `%c${name}%c @ ${time}`;

      // Log group - use apply to handle variable arguments
      if (colors) {
        const logArgs: unknown[] = actionName
          ? [title, styles.storeName, styles.time, styles.action]
          : [title, styles.storeName, styles.time];
        (logger[groupMethod] as (...args: unknown[]) => void)(...logArgs);
      } else {
        logger[groupMethod](`${name} @ ${time}${actionName ? ` ${actionName}` : ''}`);
      }

      // Log previous state
      if (colors) {
        logger.log('%cprev state', styles.prevState, prevState);
      } else {
        logger.log('prev state', prevState);
      }

      // Log diff if enabled
      if (showDiff) {
        const stateDiff = calculateDiff(
          prevState as unknown as Record<string, unknown>,
          nextState as unknown as Record<string, unknown>
        );

        const hasChanges =
          Object.keys(stateDiff.added).length > 0 ||
          Object.keys(stateDiff.removed).length > 0 ||
          Object.keys(stateDiff.changed).length > 0;

        if (hasChanges) {
          if (colors) {
            logger.log('%cdiff', styles.diff);
          } else {
            logger.log('diff');
          }

          // Log added
          for (const [key, value] of Object.entries(stateDiff.added)) {
            if (colors) {
              logger.log(`  %c+ ${key}:`, styles.added, formatValue(value));
            } else {
              logger.log(`  + ${key}:`, formatValue(value));
            }
          }

          // Log removed
          for (const [key, value] of Object.entries(stateDiff.removed)) {
            if (colors) {
              logger.log(`  %c- ${key}:`, styles.removed, formatValue(value));
            } else {
              logger.log(`  - ${key}:`, formatValue(value));
            }
          }

          // Log changed
          for (const [key, change] of Object.entries(stateDiff.changed)) {
            if (colors) {
              logger.log(
                `  %c~ ${key}:`,
                styles.changed,
                formatValue(change.from),
                '→',
                formatValue(change.to)
              );
            } else {
              logger.log(
                `  ~ ${key}:`,
                formatValue(change.from),
                '→',
                formatValue(change.to)
              );
            }
          }
        }
      }

      // Log next state
      if (colors) {
        logger.log('%cnext state', styles.nextState, nextState);
      } else {
        logger.log('next state', nextState);
      }

      logger.groupEnd();
    };

    // Wrap the set function to log changes
    const wrappedSet = ((partial: T | Partial<T> | ((state: T) => T | Partial<T>)) => {
      const prevState = get();
      set(partial);
      const nextState = get();

      // Only log if state actually changed
      if (!Object.is(prevState, nextState)) {
        logStateChange(prevState, nextState, currentActionName ?? undefined);
      }

      // Reset action name
      currentActionName = null;
    }) as typeof set;

    // Create store with wrapped set
    const initialState = storeInitializer(wrappedSet, get, api);

    // Wrap actions to capture action names
    if (logActionName) {
      const wrappedState = { ...initialState } as Record<string, unknown>;

      for (const key of Object.keys(initialState as object)) {
        const value = (initialState as Record<string, unknown>)[key];

        if (typeof value === 'function') {
          wrappedState[key] = (...args: unknown[]) => {
            currentActionName = key;
            return (value as (...args: unknown[]) => unknown)(...args);
          };
        }
      }

      return wrappedState as T;
    }

    return initialState;
  };
}

/**
 * Logging middleware for Zustand stores.
 * Only active in development mode by default.
 * @param options - Logging configuration options
 * @returns Middleware function
 */
export const createLoggingMiddleware = createLoggingMiddlewareImpl as unknown as LoggingMiddleware;

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Create a simple logger that only logs errors.
 */
export const errorOnlyLogger = {
  log: () => {},
  warn: console.warn.bind(console),
  error: console.error.bind(console),
  group: () => {},
  groupCollapsed: () => {},
  groupEnd: () => {},
};

/**
 * Create a logger that writes to a buffer (for testing).
 */
export function createBufferedLogger(): {
  logger: typeof console;
  getBuffer: () => string[];
  clear: () => void;
} {
  const buffer: string[] = [];

  const logger = {
    log: (...args: unknown[]) => {
      buffer.push(args.map(String).join(' '));
    },
    warn: (...args: unknown[]) => {
      buffer.push(`[WARN] ${args.map(String).join(' ')}`);
    },
    error: (...args: unknown[]) => {
      buffer.push(`[ERROR] ${args.map(String).join(' ')}`);
    },
    group: (...args: unknown[]) => {
      buffer.push(`[GROUP] ${args.map(String).join(' ')}`);
    },
    groupCollapsed: (...args: unknown[]) => {
      buffer.push(`[GROUP] ${args.map(String).join(' ')}`);
    },
    groupEnd: () => {
      buffer.push('[/GROUP]');
    },
  } as typeof console;

  return {
    logger,
    getBuffer: () => [...buffer],
    clear: () => {
      buffer.length = 0;
    },
  };
}
