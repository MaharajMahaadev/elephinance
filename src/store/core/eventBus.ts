/**
 * Event Bus for cross-store communication in Elephinance.
 * Implements a publish-subscribe pattern for decoupled store synchronization.
 */

import type {
  StoreEventType,
  StoreEvent,
  EventListener,
  Unsubscribe,
  IEventBus,
} from '../../types';

// ============================================================================
// Event Bus Implementation
// ============================================================================

/**
 * Event Bus singleton for managing cross-store events.
 * Handles event subscription, emission, and history tracking.
 */
class EventBus implements IEventBus {
  /** Map of event type to set of listeners */
  private listeners: Map<StoreEventType | '*', Set<EventListener<unknown>>>;

  /** History of emitted events */
  private eventHistory: StoreEvent<unknown>[];

  /** Maximum number of events to keep in history */
  private readonly maxHistorySize: number;

  /** Flag to prevent recursive event processing */
  private isProcessing: boolean;

  /** Queue for events emitted during processing */
  private eventQueue: StoreEvent<unknown>[];

  /** Correlation ID counter for tracking related events */
  private correlationCounter: number;

  constructor(maxHistorySize: number = 100) {
    this.listeners = new Map();
    this.eventHistory = [];
    this.maxHistorySize = maxHistorySize;
    this.isProcessing = false;
    this.eventQueue = [];
    this.correlationCounter = 0;
  }

  /**
   * Subscribe to a specific event type or all events ('*').
   * @param type - Event type to subscribe to, or '*' for all events
   * @param listener - Callback function to invoke when event occurs
   * @returns Unsubscribe function
   */
  subscribe<T = unknown>(
    type: StoreEventType | '*',
    listener: EventListener<T>
  ): Unsubscribe {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }

    const listenerSet = this.listeners.get(type)!;
    listenerSet.add(listener as EventListener<unknown>);

    // Return unsubscribe function
    return () => {
      listenerSet.delete(listener as EventListener<unknown>);
      // Clean up empty sets
      if (listenerSet.size === 0) {
        this.listeners.delete(type);
      }
    };
  }

  /**
   * Emit an event to all subscribers.
   * If currently processing, queues the event for later.
   * @param type - Event type
   * @param payload - Event payload data
   * @param source - Name of the store emitting the event
   * @param correlationId - Optional correlation ID for tracking related events
   */
  emit<T = unknown>(
    type: StoreEventType,
    payload: T,
    source: string,
    correlationId?: string
  ): void {
    const event: StoreEvent<T> = {
      type,
      payload,
      source,
      timestamp: Date.now(),
      correlationId: correlationId ?? this.generateCorrelationId(),
    };

    if (this.isProcessing) {
      // Queue event if we're already processing to prevent recursion
      this.eventQueue.push(event as StoreEvent<unknown>);
      return;
    }

    this.processEvent(event as StoreEvent<unknown>);
    this.processQueue();
  }

  /**
   * Process a single event - add to history and notify listeners.
   * @param event - Event to process
   */
  private processEvent(event: StoreEvent<unknown>): void {
    this.isProcessing = true;

    try {
      // Add to history (trim if exceeds max)
      this.eventHistory.push(event);
      if (this.eventHistory.length > this.maxHistorySize) {
        this.eventHistory.shift();
      }

      // Notify type-specific listeners
      const typeListeners = this.listeners.get(event.type);
      if (typeListeners) {
        typeListeners.forEach((listener) => {
          this.safeInvoke(listener, event);
        });
      }

      // Notify wildcard listeners
      const wildcardListeners = this.listeners.get('*');
      if (wildcardListeners) {
        wildcardListeners.forEach((listener) => {
          this.safeInvoke(listener, event);
        });
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process all queued events.
   */
  private processQueue(): void {
    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift()!;
      this.processEvent(event);
    }
  }

  /**
   * Safely invoke a listener with error handling.
   * @param listener - Listener function to invoke
   * @param event - Event to pass to listener
   */
  private safeInvoke(
    listener: EventListener<unknown>,
    event: StoreEvent<unknown>
  ): void {
    try {
      listener(event);
    } catch (error) {
      // Log error but don't let it break other listeners
      if (__DEV__) {
        console.error(
          `[EventBus] Error in listener for ${event.type}:`,
          error
        );
      }
    }
  }

  /**
   * Generate a unique correlation ID.
   */
  private generateCorrelationId(): string {
    this.correlationCounter += 1;
    return `${Date.now()}-${this.correlationCounter}`;
  }

  /**
   * Get full event history.
   * @returns Copy of event history array
   */
  getHistory(): readonly StoreEvent<unknown>[] {
    return [...this.eventHistory];
  }

  /**
   * Get events of a specific type from history.
   * @param type - Event type to filter by
   * @returns Filtered array of events
   */
  getHistoryByType(type: StoreEventType): readonly StoreEvent<unknown>[] {
    return this.eventHistory.filter((event) => event.type === type);
  }

  /**
   * Get events from a specific source.
   * @param source - Source store name to filter by
   * @returns Filtered array of events
   */
  getHistoryBySource(source: string): readonly StoreEvent<unknown>[] {
    return this.eventHistory.filter((event) => event.source === source);
  }

  /**
   * Get events with a specific correlation ID.
   * @param correlationId - Correlation ID to filter by
   * @returns Filtered array of events
   */
  getHistoryByCorrelation(correlationId: string): readonly StoreEvent<unknown>[] {
    return this.eventHistory.filter(
      (event) => event.correlationId === correlationId
    );
  }

  /**
   * Clear all event history.
   */
  clearHistory(): void {
    this.eventHistory = [];
  }

  /**
   * Get the number of listeners for a specific event type.
   * @param type - Event type to check
   * @returns Number of listeners
   */
  getListenerCount(type: StoreEventType | '*'): number {
    return this.listeners.get(type)?.size ?? 0;
  }

  /**
   * Get total number of all listeners across all event types.
   * @returns Total listener count
   */
  getTotalListenerCount(): number {
    let count = 0;
    this.listeners.forEach((set) => {
      count += set.size;
    });
    return count;
  }

  /**
   * Check if there are any listeners for a specific event type.
   * @param type - Event type to check
   * @returns True if listeners exist
   */
  hasListeners(type: StoreEventType | '*'): boolean {
    return (this.listeners.get(type)?.size ?? 0) > 0;
  }

  /**
   * Reset the event bus - clear all listeners, history, and queue.
   * Useful for testing or app reset.
   */
  reset(): void {
    this.listeners.clear();
    this.eventHistory = [];
    this.eventQueue = [];
    this.isProcessing = false;
    this.correlationCounter = 0;
  }

  /**
   * Create a scoped emitter function for a specific store.
   * @param storeName - Name of the store
   * @returns Function to emit events from that store
   */
  createEmitter(storeName: string): <T>(type: StoreEventType, payload: T) => void {
    return <T>(type: StoreEventType, payload: T) => {
      this.emit(type, payload, storeName);
    };
  }
}

// ============================================================================
// Singleton Export
// ============================================================================

/**
 * Global event bus instance.
 * Use this for all cross-store communication.
 */
export const eventBus = new EventBus();

/**
 * Export EventBus class for testing purposes.
 */
export { EventBus };

/**
 * Helper to create a type-safe event listener.
 * @param handler - Event handler function
 * @returns Typed event listener
 */
export function createEventListener<T>(
  handler: (payload: T, event: StoreEvent<T>) => void
): EventListener<T> {
  return (event: StoreEvent<T>) => {
    handler(event.payload, event);
  };
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Log all events to console.
 * Call this during development to debug event flow.
 * @returns Unsubscribe function
 */
export function enableEventLogging(): Unsubscribe {
  if (!__DEV__) {
    return () => {};
  }

  return eventBus.subscribe('*', (event) => {
    console.log(
      `%c[EventBus] ${event.type}`,
      'color: #8B5CF6; font-weight: bold;',
      {
        payload: event.payload,
        source: event.source,
        timestamp: new Date(event.timestamp).toISOString(),
        correlationId: event.correlationId,
      }
    );
  });
}
