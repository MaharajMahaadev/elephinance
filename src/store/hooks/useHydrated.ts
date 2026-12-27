/**
 * Hydration Hooks for Elephinance stores.
 * Provides React hooks for managing store hydration state.
 */

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { storeRegistry } from '../core/storeRegistry';
import { eventBus } from '../core/eventBus';
import type { Unsubscribe } from '../../types';

// ============================================================================
// useHydrated Hook
// ============================================================================

/**
 * Hook to check if specific stores (or all stores) are hydrated.
 * @param storeNames - Optional array of store names to check. If not provided, checks all stores.
 * @returns True if all specified stores are hydrated
 */
export function useHydrated(storeNames?: readonly string[]): boolean {
  const [isHydrated, setIsHydrated] = useState(() => {
    // Check initial hydration status
    if (storeNames && storeNames.length > 0) {
      return storeNames.every((name) => storeRegistry.isHydrated(name));
    }
    return storeRegistry.areAllHydrated();
  });

  useEffect(() => {
    // Function to check hydration status
    const checkHydration = () => {
      let hydrated: boolean;
      if (storeNames && storeNames.length > 0) {
        hydrated = storeNames.every((name) => storeRegistry.isHydrated(name));
      } else {
        hydrated = storeRegistry.areAllHydrated();
      }
      setIsHydrated(hydrated);
    };

    // Subscribe to hydration events
    const unsubscribe = eventBus.subscribe('STORE_HYDRATED', () => {
      checkHydration();
    });

    // Check immediately in case stores were hydrated before subscription
    checkHydration();

    return unsubscribe;
  }, [storeNames]);

  return isHydrated;
}

// ============================================================================
// useHydrationStatus Hook
// ============================================================================

/**
 * Hook to get hydration status for all stores.
 * @returns Record of store name to hydration status
 */
export function useHydrationStatus(): Record<string, boolean> {
  const [status, setStatus] = useState<Record<string, boolean>>(() =>
    storeRegistry.getHydrationStatus()
  );

  useEffect(() => {
    // Update status when any store hydrates
    const unsubscribe = eventBus.subscribe('STORE_HYDRATED', () => {
      setStatus(storeRegistry.getHydrationStatus());
    });

    // Check immediately
    setStatus(storeRegistry.getHydrationStatus());

    return unsubscribe;
  }, []);

  return status;
}

// ============================================================================
// useWaitForHydration Hook
// ============================================================================

/**
 * Suspense promise cache for hydration.
 */
const hydrationPromiseCache = new Map<string, Promise<void>>();

/**
 * Get or create a cached hydration promise.
 * @param storeNames - Store names to wait for
 * @returns Promise that resolves when stores are hydrated
 */
function getHydrationPromise(storeNames?: readonly string[]): Promise<void> {
  const cacheKey = storeNames ? storeNames.join(',') : '__all__';

  if (!hydrationPromiseCache.has(cacheKey)) {
    const promise = storeNames
      ? Promise.all(storeNames.map((name) => storeRegistry.waitForHydration(name))).then(
          () => {}
        )
      : storeRegistry.waitForAllHydration();

    hydrationPromiseCache.set(cacheKey, promise);

    // Clean up cache after resolution
    promise.then(() => {
      hydrationPromiseCache.delete(cacheKey);
    });
  }

  return hydrationPromiseCache.get(cacheKey)!;
}

/**
 * Suspense-compatible hook that throws a promise if stores are not hydrated.
 * Use this with React Suspense to show a loading state.
 *
 * @param storeNames - Optional array of store names to wait for
 * @throws Promise if stores are not hydrated (for Suspense)
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <Suspense fallback={<LoadingScreen />}>
 *       <MainContent />
 *     </Suspense>
 *   );
 * }
 *
 * function MainContent() {
 *   useWaitForHydration(['settings', 'accounts']);
 *   // Component will only render after hydration
 *   return <Dashboard />;
 * }
 * ```
 */
export function useWaitForHydration(storeNames?: readonly string[]): void {
  // Check if already hydrated
  const isHydrated = storeNames
    ? storeNames.every((name) => storeRegistry.isHydrated(name))
    : storeRegistry.areAllHydrated();

  if (!isHydrated) {
    // Throw promise for Suspense
    throw getHydrationPromise(storeNames);
  }
}

// ============================================================================
// useHydrationEffect Hook
// ============================================================================

/**
 * Hook that runs an effect only after stores are hydrated.
 * @param effect - Effect function to run
 * @param storeNames - Optional store names to wait for
 * @param deps - Additional dependencies
 */
export function useHydrationEffect(
  effect: () => void | (() => void),
  storeNames?: readonly string[],
  deps: readonly unknown[] = []
): void {
  const isHydrated = useHydrated(storeNames);

  useEffect(() => {
    if (isHydrated) {
      return effect();
    }
  }, [isHydrated, ...deps]);
}

// ============================================================================
// useHydrationCallback Hook
// ============================================================================

/**
 * Hook that returns a callback that only executes after hydration.
 * @param callback - Callback function
 * @param storeNames - Optional store names to wait for
 * @param deps - Additional dependencies
 * @returns Wrapped callback that waits for hydration
 */
export function useHydrationCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  storeNames?: readonly string[],
  deps: readonly unknown[] = []
): T {
  const isHydrated = useHydrated(storeNames);

  return useCallback(
    ((...args: unknown[]) => {
      if (isHydrated) {
        return callback(...args);
      }
      if (__DEV__) {
        console.warn('[useHydrationCallback] Called before hydration');
      }
    }) as T,
    [isHydrated, callback, ...deps]
  );
}

// ============================================================================
// useStoreReady Hook
// ============================================================================

/**
 * Hook that returns whether a specific store is ready (registered and hydrated).
 * @param storeName - Store name to check
 * @returns Object with ready state and store API
 */
export function useStoreReady<T>(
  storeName: string
): {
  isReady: boolean;
  store: T | null;
} {
  const isHydrated = useHydrated([storeName]);

  const store = storeRegistry.get<T>(storeName);

  return {
    isReady: isHydrated && store !== undefined,
    store: isHydrated ? (store?.getState() as T) ?? null : null,
  };
}

// ============================================================================
// useAwaitHydration Hook
// ============================================================================

/**
 * Hook that returns a promise-based hydration waiter.
 * @param storeNames - Optional store names to wait for
 * @returns Object with loading state and await function
 */
export function useAwaitHydration(storeNames?: readonly string[]): {
  isLoading: boolean;
  await: () => Promise<void>;
} {
  const isHydrated = useHydrated(storeNames);

  const awaitHydration = useCallback(async () => {
    if (storeNames && storeNames.length > 0) {
      await Promise.all(
        storeNames.map((name) => storeRegistry.waitForHydration(name))
      );
    } else {
      await storeRegistry.waitForAllHydration();
    }
  }, [storeNames]);

  return {
    isLoading: !isHydrated,
    await: awaitHydration,
  };
}

// ============================================================================
// useSyncExternalStore-based Hydration Hook
// ============================================================================

/**
 * Create a hydration store for useSyncExternalStore.
 */
function createHydrationStore(storeNames?: readonly string[]) {
  let currentSnapshot = storeNames
    ? storeNames.every((name) => storeRegistry.isHydrated(name))
    : storeRegistry.areAllHydrated();

  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void): Unsubscribe => {
    listeners.add(listener);

    // Subscribe to hydration events
    const unsubscribe = eventBus.subscribe('STORE_HYDRATED', () => {
      const newSnapshot = storeNames
        ? storeNames.every((name) => storeRegistry.isHydrated(name))
        : storeRegistry.areAllHydrated();

      if (newSnapshot !== currentSnapshot) {
        currentSnapshot = newSnapshot;
        listeners.forEach((l) => l());
      }
    });

    return () => {
      listeners.delete(listener);
      unsubscribe();
    };
  };

  const getSnapshot = () => currentSnapshot;

  const getServerSnapshot = () => false;

  return { subscribe, getSnapshot, getServerSnapshot };
}

/**
 * Hook using useSyncExternalStore for concurrent-safe hydration state.
 * @param storeNames - Optional store names to check
 * @returns True if hydrated
 */
export function useHydratedSync(storeNames?: readonly string[]): boolean {
  // Create store on first render
  const [store] = useState(() => createHydrationStore(storeNames));

  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Hook that logs hydration progress.
 */
export function useHydrationDebug(): void {
  useEffect(() => {
    if (!__DEV__) return;

    const unsubscribe = eventBus.subscribe('STORE_HYDRATED', (event) => {
      const payload = event.payload as { storeName: string; timestamp: number };
      console.log(
        `%c[Hydration] ${payload.storeName} hydrated`,
        'color: #10B981; font-weight: bold;',
        new Date(payload.timestamp).toISOString()
      );

      const status = storeRegistry.getHydrationStatus();
      const hydrated = Object.values(status).filter(Boolean).length;
      const total = Object.keys(status).length;
      console.log(`  Progress: ${hydrated}/${total}`);
    });

    // Log initial status
    console.log(
      '%c[Hydration] Initial status',
      'color: #8B5CF6; font-weight: bold;',
      storeRegistry.getHydrationStatus()
    );

    return unsubscribe;
  }, []);
}
