/**
 * Persist Middleware for Zustand stores.
 * Handles state persistence with debouncing, migrations, and rehydration.
 */

import type { StateCreator, StoreApi, StoreMutatorIdentifier } from 'zustand';
import type { IStorageAdapter, PersistConfig } from '../../types';
import { createZustandStorage, storageAdapter } from '../storage/storageAdapter';

// ============================================================================
// Types
// ============================================================================

/**
 * Extended persist configuration options.
 */
export interface PersistOptions<T> extends PersistConfig<T> {
  /** Storage adapter to use */
  storage?: IStorageAdapter;
  /** Debounce time for writes (ms) */
  debounceTime?: number;
  /** Callback when rehydration starts */
  onRehydrateStorage?: (state: T | undefined) => ((state?: T, error?: unknown) => void) | void;
}

/**
 * Persist API added to store.
 */
export interface PersistApi<T> {
  /** Manually trigger rehydration */
  rehydrate: () => Promise<void>;
  /** Check if store has been hydrated */
  hasHydrated: () => boolean;
  /** Register callback for hydration start */
  onHydrate: (fn: (state: T) => void) => () => void;
  /** Register callback for hydration finish */
  onFinishHydration: (fn: (state: T) => void) => () => void;
  /** Clear persisted storage */
  clearStorage: () => Promise<void>;
  /** Update persist options */
  setOptions: (options: Partial<PersistOptions<T>>) => void;
  /** Get current persist options */
  getOptions: () => PersistOptions<T>;
}

/**
 * Persisted state wrapper with version.
 */
interface PersistedState<T> {
  state: Partial<T>;
  version: number;
}

/**
 * State with persist API attached.
 */
export type WithPersist<T> = T & { persist: PersistApi<T> };

// ============================================================================
// Persist Middleware Implementation
// ============================================================================

type PersistMiddleware = <
  T extends object,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = [],
>(
  initializer: StateCreator<T, Mps, Mcs>,
  options: PersistOptions<T>
) => StateCreator<WithPersist<T>, Mps, Mcs>;

/**
 * Create persist middleware for Zustand.
 */
function createPersistMiddlewareImpl<T extends object>(
  storeInitializer: StateCreator<T, [], []>,
  options: PersistOptions<T>
): StateCreator<WithPersist<T>, [], []> {
  return (set, get, api) => {
    type SetState = StoreApi<WithPersist<T>>['setState'];

    const {
      name,
      version = 1,
      storage = storageAdapter,
      partialize = (state: T) => state,
      merge = (persisted: Partial<T>, current: T) => ({ ...current, ...persisted } as T),
      migrate,
      onRehydrateStorage,
      skipHydration = false,
      debounceTime = 100,
    } = options;

    // Internal state
    let hasHydrated = false;
    const hydrationListeners = new Set<(state: T) => void>();
    const finishHydrationListeners = new Set<(state: T) => void>();
    let currentOptions = { ...options };
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    // Storage interface for this store
    const zustandStorage = createZustandStorage(storage);

    /**
     * Persist current state to storage.
     */
    const persistState = async (): Promise<void> => {
      try {
        const state = get() as unknown as T;
        const partialState = partialize(state);
        const persistedState: PersistedState<T> = {
          state: partialState as Partial<T>,
          version,
        };
        await zustandStorage.setItem(name, JSON.stringify(persistedState));
      } catch (error) {
        if (__DEV__) {
          console.error(`[PersistMiddleware] Error persisting state for ${name}:`, error);
        }
      }
    };

    /**
     * Debounced persist to avoid excessive writes.
     */
    const debouncedPersist = (): void => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      debounceTimer = setTimeout(() => {
        persistState();
        debounceTimer = null;
      }, debounceTime);
    };

    /**
     * Rehydrate state from storage.
     */
    const rehydrate = async (): Promise<void> => {
      // Notify listeners that hydration is starting
      const currentState = get() as unknown as T;
      hydrationListeners.forEach((listener) => {
        try {
          listener(currentState);
        } catch (error) {
          if (__DEV__) {
            console.error('[PersistMiddleware] Error in hydration listener:', error);
          }
        }
      });

      // Get callback from onRehydrateStorage
      const postRehydrationCallback = onRehydrateStorage?.(currentState);

      try {
        const storedValue = await zustandStorage.getItem(name);

        if (storedValue) {
          const parsed: PersistedState<T> = JSON.parse(storedValue);
          let { state: storedState, version: storedVersion } = parsed;

          // Run migrations if version mismatch
          if (migrate && storedVersion !== version) {
            storedState = migrate(storedState, storedVersion) as Partial<T>;
          }

          // Merge with current state
          const mergedState = merge(storedState, get() as unknown as T);
          (set as SetState)(mergedState as WithPersist<T>);
        }

        hasHydrated = true;

        // Notify finish listeners
        const finalState = get() as unknown as T;
        finishHydrationListeners.forEach((listener) => {
          try {
            listener(finalState);
          } catch (error) {
            if (__DEV__) {
              console.error('[PersistMiddleware] Error in finish hydration listener:', error);
            }
          }
        });

        // Call post-rehydration callback
        postRehydrationCallback?.(finalState);
      } catch (error) {
        hasHydrated = true;
        if (__DEV__) {
          console.error(`[PersistMiddleware] Error rehydrating state for ${name}:`, error);
        }
        postRehydrationCallback?.(undefined, error);
      }
    };

    /**
     * Clear persisted storage.
     */
    const clearStorage = async (): Promise<void> => {
      try {
        await zustandStorage.removeItem(name);
      } catch (error) {
        if (__DEV__) {
          console.error(`[PersistMiddleware] Error clearing storage for ${name}:`, error);
        }
      }
    };

    // Persist API
    const persistApi: PersistApi<T> = {
      rehydrate,
      hasHydrated: () => hasHydrated,
      onHydrate: (fn: (state: T) => void) => {
        hydrationListeners.add(fn);
        return () => {
          hydrationListeners.delete(fn);
        };
      },
      onFinishHydration: (fn: (state: T) => void) => {
        finishHydrationListeners.add(fn);
        // If already hydrated, call immediately
        if (hasHydrated) {
          fn(get() as unknown as T);
        }
        return () => {
          finishHydrationListeners.delete(fn);
        };
      },
      clearStorage,
      setOptions: (newOptions: Partial<PersistOptions<T>>) => {
        currentOptions = { ...currentOptions, ...newOptions };
      },
      getOptions: () => ({ ...currentOptions }),
    };

    // Wrap the original set to persist on changes
    const wrappedSet = ((partial: unknown, replace?: boolean) => {
      if (replace) {
        (set as SetState)(partial as WithPersist<T>);
      } else {
        set(partial as Partial<WithPersist<T>>);
      }
      if (hasHydrated) {
        debouncedPersist();
      }
    }) as typeof set;

    // Initialize the store with original initializer
    const initialState = storeInitializer(
      wrappedSet as Parameters<typeof storeInitializer>[0],
      get as Parameters<typeof storeInitializer>[1],
      api as Parameters<typeof storeInitializer>[2]
    );

    // Auto-hydrate unless skipped
    if (!skipHydration) {
      // Use setTimeout to ensure store is fully initialized
      setTimeout(() => {
        rehydrate();
      }, 0);
    }

    // Return state with persist API
    return {
      ...initialState,
      persist: persistApi,
    } as WithPersist<T>;
  };
}

/**
 * Persist middleware for Zustand stores.
 * @param options - Persist configuration options
 * @returns Middleware function
 */
export const createPersistMiddleware = createPersistMiddlewareImpl as unknown as PersistMiddleware;

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a default partialize function that excludes specified keys.
 * @param excludeKeys - Keys to exclude from persistence
 * @returns Partialize function
 */
export function createPartialize<T extends object>(
  excludeKeys: (keyof T)[]
): (state: T) => Partial<T> {
  return (state: T) => {
    const result = { ...state };
    for (const key of excludeKeys) {
      delete result[key];
    }
    return result;
  };
}

/**
 * Create a merge function that handles deep merging.
 * @param depth - Maximum depth for deep merge (default: 1)
 * @returns Merge function
 */
export function createDeepMerge<T extends object>(
  depth: number = 1
): (persisted: Partial<T>, current: T) => T {
  const deepMerge = (
    target: Record<string, unknown>,
    source: Record<string, unknown>,
    currentDepth: number
  ): Record<string, unknown> => {
    const result = { ...target };

    for (const key of Object.keys(source)) {
      const sourceValue = source[key];
      const targetValue = target[key];

      if (
        currentDepth < depth &&
        sourceValue &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        result[key] = deepMerge(
          targetValue as Record<string, unknown>,
          sourceValue as Record<string, unknown>,
          currentDepth + 1
        );
      } else if (sourceValue !== undefined) {
        result[key] = sourceValue;
      }
    }

    return result;
  };

  return (persisted: Partial<T>, current: T) => {
    return deepMerge(
      current as Record<string, unknown>,
      persisted as Record<string, unknown>,
      0
    ) as T;
  };
}

/**
 * Create a migration function from version map.
 * @param migrations - Map of version to migration function
 * @param targetVersion - Target version to migrate to
 * @returns Migration function
 */
export function createMigration<T>(
  migrations: Record<number, (state: unknown) => unknown>,
  targetVersion: number
): (persisted: unknown, version: number) => T {
  return (persisted: unknown, version: number) => {
    let state = persisted;
    let currentVersion = version;

    // Apply migrations in order
    while (currentVersion < targetVersion) {
      const migrateFn = migrations[currentVersion + 1];
      if (migrateFn) {
        state = migrateFn(state);
      }
      currentVersion++;
    }

    return state as T;
  };
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;
