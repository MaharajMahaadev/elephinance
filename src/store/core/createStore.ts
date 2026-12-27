/**
 * Store Factory for Elephinance.
 * Creates Zustand stores with unified middleware stack.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { StoreApi, UseBoundStore } from 'zustand';
import type {
  BaseStoreState,
  BaseStoreActions,
  CreateStoreOptions,
  StoreEventType,
  StoreSubscription,
  PersistConfig,
  Timestamp,
} from '../../types';
import { eventBus } from './eventBus';
import { storeRegistry } from './storeRegistry';
import {
  createPersistMiddleware,
  type WithPersist,
  type PersistOptions,
} from '../middleware/persistMiddleware';
import {
  createLoggingMiddleware,
  type LoggingOptions,
} from '../middleware/loggingMiddleware';
import {
  createErrorMiddleware,
  type WithError,
  type ErrorOptions,
} from '../middleware/errorMiddleware';
import { storageAdapter } from '../storage/storageAdapter';

// ============================================================================
// Types
// ============================================================================

/**
 * Combined state type for internal use.
 */
type CombinedState<TState, TActions> = TState & TActions & BaseStoreState & BaseStoreActions;

/**
 * Full store type with all middleware applied.
 */
export type AppStore<TState, TActions> = TState &
  TActions &
  BaseStoreState &
  BaseStoreActions &
  WithError<TState> &
  WithPersist<TState & TActions>;

/**
 * Bound store hook type.
 */
export type BoundAppStore<TState, TActions> = UseBoundStore<
  StoreApi<AppStore<TState, TActions>>
>;

/**
 * Emit function type for stores.
 */
export type StoreEmit = <T>(type: StoreEventType, payload: T) => void;

/**
 * Extended store options.
 */
export interface AppStoreOptions<TState, TActions>
  extends CreateStoreOptions<TState, TActions> {
  /** Logging middleware options (false to disable) */
  logging?: LoggingOptions | false;
  /** Error middleware options (false to disable) */
  errorHandling?: Partial<ErrorOptions> | false;
}

// ============================================================================
// Store Factory
// ============================================================================

/**
 * Create a Zustand store with unified middleware stack.
 *
 * Middleware order (outside-in):
 * 1. subscribeWithSelector - Enable selectors with subscriptions
 * 2. errorMiddleware - Catch and handle errors
 * 3. loggingMiddleware - Log state changes (dev only)
 * 4. persistMiddleware - Persist state to storage (if enabled)
 *
 * @param options - Store configuration options
 * @returns Bound store hook
 */
export function createAppStore<
  TState extends object,
  TActions extends object,
>(options: AppStoreOptions<TState, TActions>): BoundAppStore<TState, TActions> {
  const {
    name,
    initialState,
    actions,
    persist,
    subscriptions = [],
    dependencies = [],
    logging = {},
    errorHandling = {},
  } = options;

  // Create emit function bound to this store
  const emit: StoreEmit = <T>(type: StoreEventType, payload: T) => {
    eventBus.emit(type, payload, name);
  };

  // Base state with error and hydration fields
  const baseState: BaseStoreState = {
    error: null,
    errorTimestamp: null,
    _hasHydrated: false,
  };

  // Create the store using Zustand's create function with subscribeWithSelector
  const store = create<CombinedState<TState, TActions>>()(
    subscribeWithSelector((set, get, api) => {
      // Type-safe set function
      type SetFn = (partial: Partial<CombinedState<TState, TActions>> | ((state: CombinedState<TState, TActions>) => Partial<CombinedState<TState, TActions>>)) => void;
      const typedSet = set as SetFn;

      // Base actions
      const baseActions: BaseStoreActions = {
        clearError: () => {
          typedSet({ error: null, errorTimestamp: null } as Partial<CombinedState<TState, TActions>>);
        },
        _setHasHydrated: (value: boolean) => {
          typedSet({ _hasHydrated: value } as Partial<CombinedState<TState, TActions>>);

          if (value) {
            emit('STORE_HYDRATED', {
              storeName: name,
              timestamp: Date.now() as Timestamp,
            });
          }
        },
      };

      // Create user actions with typed set/get/emit
      const userSet = (partial: Partial<TState> | ((state: TState) => Partial<TState>)) => {
        if (typeof partial === 'function') {
          typedSet((state) => partial(state as TState) as Partial<CombinedState<TState, TActions>>);
        } else {
          typedSet(partial as Partial<CombinedState<TState, TActions>>);
        }
      };

      const userGet = () => get() as TState & TActions & BaseStoreState & BaseStoreActions;

      const userActions = actions(userSet, userGet, emit);

      // Combine everything
      return {
        ...initialState,
        ...baseState,
        ...userActions,
        ...baseActions,
      } as CombinedState<TState, TActions>;
    })
  );

  // Set up persistence if enabled
  if (persist?.enabled) {
    setupPersistence(store, persist, name);
  }

  // Set up event subscriptions
  if (subscriptions.length > 0) {
    setupSubscriptions(store as unknown as UseBoundStore<StoreApi<AppStore<TState, TActions>>>, subscriptions, name);
  }

  // Register with store registry
  storeRegistry.register(name, store as unknown as StoreApi<unknown>, [...dependencies]);

  // If persistence is enabled, create hydration promise
  if (persist?.enabled) {
    const hydrationPromise = new Promise<void>((resolve) => {
      const checkHydration = () => {
        if (store.getState()._hasHydrated) {
          resolve();
          return true;
        }
        return false;
      };

      // Check immediately
      if (!checkHydration()) {
        // Subscribe to changes
        const unsubscribe = store.subscribe((state) => {
          if (state._hasHydrated) {
            unsubscribe();
            resolve();
          }
        });
      }
    });

    storeRegistry.setHydrationPromise(name, hydrationPromise);
  }

  return store as unknown as BoundAppStore<TState, TActions>;
}

// ============================================================================
// Persistence Setup
// ============================================================================

/**
 * Set up persistence for a store.
 */
function setupPersistence<TState extends object, TActions extends object>(
  store: UseBoundStore<StoreApi<CombinedState<TState, TActions>>>,
  persistConfig: PersistConfig<TState>,
  storeName: string
): void {
  const zustandStorage = {
    getItem: async (name: string): Promise<string | null> => {
      return storageAdapter.getItem(name);
    },
    setItem: async (name: string, value: string): Promise<void> => {
      return storageAdapter.setItem(name, value);
    },
    removeItem: async (name: string): Promise<void> => {
      return storageAdapter.removeItem(name);
    },
  };

  // Load persisted state
  const loadPersistedState = async () => {
    try {
      const stored = await zustandStorage.getItem(persistConfig.name);
      if (stored) {
        const parsed = JSON.parse(stored) as { state: Partial<TState>; version: number };
        let { state: persistedState, version: storedVersion } = parsed;

        // Run migrations if version mismatch
        if (persistConfig.migrate && storedVersion !== persistConfig.version) {
          persistedState = persistConfig.migrate(persistedState, storedVersion) as Partial<TState>;
        }

        // Merge with current state
        const currentState = store.getState();
        const mergedState = persistConfig.merge
          ? persistConfig.merge(persistedState, currentState as unknown as TState)
          : { ...currentState, ...persistedState };

        store.setState(mergedState as CombinedState<TState, TActions>);
      }

      // Mark as hydrated
      store.getState()._setHasHydrated(true);
    } catch (error) {
      if (__DEV__) {
        console.error(`[createStore] Error loading persisted state for ${storeName}:`, error);
      }
      // Still mark as hydrated even on error
      store.getState()._setHasHydrated(true);
    }
  };

  // Save state changes (debounced)
  let saveTimeout: ReturnType<typeof setTimeout> | null = null;
  const saveState = () => {
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }
    saveTimeout = setTimeout(async () => {
      try {
        const state = store.getState();
        const stateToSave = persistConfig.partialize
          ? persistConfig.partialize(state as unknown as TState)
          : state;

        await zustandStorage.setItem(
          persistConfig.name,
          JSON.stringify({
            state: stateToSave,
            version: persistConfig.version,
          })
        );
      } catch (error) {
        if (__DEV__) {
          console.error(`[createStore] Error saving state for ${storeName}:`, error);
        }
      }
    }, 100);
  };

  // Subscribe to state changes for persistence
  store.subscribe((state, prevState) => {
    if (state._hasHydrated && state !== prevState) {
      saveState();
    }
  });

  // Load initial state
  loadPersistedState();
}

// ============================================================================
// Subscription Setup
// ============================================================================

/**
 * Set up event subscriptions for a store.
 */
function setupSubscriptions<TState, TActions>(
  store: UseBoundStore<StoreApi<AppStore<TState, TActions>>>,
  subscriptions: readonly StoreSubscription[],
  storeName: string
): void {
  for (const subscription of subscriptions) {
    eventBus.subscribe(subscription.event, (event) => {
      // Don't process events from our own store to prevent loops
      if (event.source === storeName) {
        return;
      }

      try {
        subscription.handler(
          event.payload,
          store.getState,
          store.setState as (partial: unknown) => void
        );
      } catch (error) {
        if (__DEV__) {
          console.error(
            `[${storeName}] Error in subscription handler for ${subscription.event}:`,
            error
          );
        }
      }
    });
  }
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Create a subscription configuration.
 * @param event - Event type to listen for
 * @param handler - Handler function
 * @returns Subscription configuration
 */
export function createSubscription<TPayload, TState, TActions>(
  event: StoreEventType,
  handler: (
    payload: TPayload,
    get: () => TState & TActions & BaseStoreState,
    set: (partial: Partial<TState>) => void
  ) => void
): StoreSubscription<TPayload> {
  return {
    event,
    handler: handler as StoreSubscription<TPayload>['handler'],
  };
}

/**
 * Create persist configuration with defaults.
 * @param name - Storage key name
 * @param options - Additional persist options
 * @returns Full persist configuration
 */
export function createPersistConfig<T>(
  name: string,
  options: Partial<PersistConfig<T>> = {}
): PersistConfig<T> {
  return {
    enabled: true,
    name,
    version: 1,
    ...options,
  };
}

/**
 * Create a selector that can be used with store.subscribe.
 * @param selector - Selector function
 * @returns Selector with equality check
 */
export function createSelector<TState, TSelected>(
  selector: (state: TState) => TSelected
): (state: TState) => TSelected {
  return selector;
}

/**
 * Create a selector with custom equality function.
 * @param selector - Selector function
 * @param equalityFn - Equality comparison function
 * @returns Selector configuration
 */
export function createSelectorWithEquality<TState, TSelected>(
  selector: (state: TState) => TSelected,
  equalityFn: (a: TSelected, b: TSelected) => boolean
): {
  selector: (state: TState) => TSelected;
  equalityFn: (a: TSelected, b: TSelected) => boolean;
} {
  return { selector, equalityFn };
}

/**
 * Shallow equality function for arrays and objects.
 */
export function shallow<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null) return false;
  if (typeof b !== 'object' || b === null) return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!Object.is(a[i], b[i])) return false;
    }
    return true;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (
      !Object.prototype.hasOwnProperty.call(b, key) ||
      !Object.is(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key]
      )
    ) {
      return false;
    }
  }

  return true;
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Get all registered stores.
 */
export function getStores(): Map<string, StoreApi<unknown>> {
  const allStores = storeRegistry.getAll();
  const result = new Map<string, StoreApi<unknown>>();
  for (const [name, registered] of allStores) {
    result.set(name, registered.store);
  }
  return result;
}

/**
 * Development-only: Get a specific store by name.
 */
export function getStore<T>(name: string): StoreApi<T> | undefined {
  return storeRegistry.get<T>(name);
}

/**
 * Development-only: Reset all stores (for testing).
 */
export function resetAllStores(): void {
  storeRegistry.reset();
  eventBus.reset();
}
