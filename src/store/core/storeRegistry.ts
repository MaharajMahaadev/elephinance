/**
 * Store Registry for Elephinance.
 * Tracks all Zustand stores and manages hydration order.
 */

import type { StoreApi } from 'zustand';
import type { RegisteredStore, IStoreRegistry } from '../../types';

// ============================================================================
// Store Registry Implementation
// ============================================================================

/**
 * Store Registry singleton.
 * Manages registration and hydration of all stores.
 */
class StoreRegistry implements IStoreRegistry {
  /** Map of store name to store info */
  private stores: Map<string, RegisteredStore>;

  /** Map of store name to hydration promise */
  private hydrationPromises: Map<string, Promise<void>>;

  /** Map of store name to hydration resolve function */
  private hydrationResolvers: Map<string, () => void>;

  constructor() {
    this.stores = new Map();
    this.hydrationPromises = new Map();
    this.hydrationResolvers = new Map();
  }

  /**
   * Register a store with the registry.
   * @param name - Unique store name
   * @param store - Zustand store API
   * @param dependencies - Names of stores this depends on
   */
  register(
    name: string,
    store: StoreApi<unknown>,
    dependencies: readonly string[] = []
  ): void {
    if (this.stores.has(name)) {
      if (__DEV__) {
        console.warn(`[StoreRegistry] Store "${name}" is already registered. Skipping.`);
      }
      return;
    }

    // Create hydration promise
    let resolver: () => void = () => {};
    const hydrationPromise = new Promise<void>((resolve) => {
      resolver = resolve;
    });

    this.hydrationResolvers.set(name, resolver);
    this.hydrationPromises.set(name, hydrationPromise);

    const registeredStore: RegisteredStore = {
      name,
      store,
      dependencies: [...dependencies],
      hydrationPromise,
      isHydrated: false,
    };

    this.stores.set(name, registeredStore);

    if (__DEV__) {
      console.log(
        `[StoreRegistry] Registered store "${name}"`,
        dependencies.length > 0 ? `(depends on: ${dependencies.join(', ')})` : ''
      );
    }
  }

  /**
   * Set the hydration promise for a store.
   * @param name - Store name
   * @param promise - Hydration promise
   */
  setHydrationPromise(name: string, promise: Promise<void>): void {
    const store = this.stores.get(name);
    if (!store) {
      if (__DEV__) {
        console.warn(`[StoreRegistry] Cannot set hydration promise: Store "${name}" not found`);
      }
      return;
    }

    // Wrap the promise to update isHydrated and resolve our internal promise
    const wrappedPromise = promise.then(() => {
      const updatedStore = this.stores.get(name);
      if (updatedStore) {
        // Update the store with isHydrated = true
        this.stores.set(name, {
          ...updatedStore,
          isHydrated: true,
        });
      }

      // Resolve the internal hydration promise
      const resolver = this.hydrationResolvers.get(name);
      resolver?.();
    });

    // Update the store with the new hydration promise
    this.stores.set(name, {
      ...store,
      hydrationPromise: wrappedPromise,
    });

    this.hydrationPromises.set(name, wrappedPromise);
  }

  /**
   * Get a store by name.
   * @param name - Store name
   * @returns Store API or undefined
   */
  get<T>(name: string): StoreApi<T> | undefined {
    const registered = this.stores.get(name);
    return registered?.store as StoreApi<T> | undefined;
  }

  /**
   * Get all registered stores.
   * @returns Map of store name to registered store info
   */
  getAll(): Map<string, RegisteredStore> {
    return new Map(this.stores);
  }

  /**
   * Get all store names.
   * @returns Array of store names
   */
  getStoreNames(): readonly string[] {
    return Array.from(this.stores.keys());
  }

  /**
   * Wait for a specific store to hydrate.
   * Automatically waits for dependencies first.
   * @param storeName - Name of store to wait for
   */
  async waitForHydration(storeName: string): Promise<void> {
    const store = this.stores.get(storeName);
    if (!store) {
      throw new Error(`[StoreRegistry] Store "${storeName}" not found`);
    }

    // Wait for dependencies first
    if (store.dependencies.length > 0) {
      await Promise.all(
        store.dependencies.map((dep) => this.waitForHydration(dep))
      );
    }

    // Wait for this store
    await store.hydrationPromise;
  }

  /**
   * Wait for all stores to hydrate (respecting dependencies).
   */
  async waitForAllHydration(): Promise<void> {
    // Build dependency graph and find hydration order
    const hydrationOrder = this.getHydrationOrder();

    // Hydrate in order
    for (const batch of hydrationOrder) {
      await Promise.all(
        batch.map((name) => {
          const store = this.stores.get(name);
          return store?.hydrationPromise ?? Promise.resolve();
        })
      );
    }
  }

  /**
   * Get hydration order respecting dependencies.
   * Returns array of batches that can be hydrated in parallel.
   */
  private getHydrationOrder(): string[][] {
    const visited = new Set<string>();
    const order: string[][] = [];
    const remaining = new Set(this.stores.keys());

    while (remaining.size > 0) {
      const batch: string[] = [];

      for (const name of remaining) {
        const store = this.stores.get(name)!;
        const depsReady = store.dependencies.every(
          (dep) => visited.has(dep) || !remaining.has(dep)
        );

        if (depsReady) {
          batch.push(name);
        }
      }

      if (batch.length === 0 && remaining.size > 0) {
        // Circular dependency detected
        if (__DEV__) {
          console.error(
            '[StoreRegistry] Circular dependency detected among:',
            Array.from(remaining)
          );
        }
        // Add remaining stores in a final batch
        order.push(Array.from(remaining));
        break;
      }

      for (const name of batch) {
        visited.add(name);
        remaining.delete(name);
      }

      order.push(batch);
    }

    return order;
  }

  /**
   * Get hydration status of all stores.
   * @returns Map of store name to hydration status
   */
  getHydrationStatus(): Record<string, boolean> {
    const status: Record<string, boolean> = {};
    for (const [name, store] of this.stores) {
      status[name] = store.isHydrated;
    }
    return status;
  }

  /**
   * Check if a specific store is hydrated.
   * @param name - Store name
   * @returns True if hydrated
   */
  isHydrated(name: string): boolean {
    return this.stores.get(name)?.isHydrated ?? false;
  }

  /**
   * Check if all stores are hydrated.
   * @returns True if all stores are hydrated
   */
  areAllHydrated(): boolean {
    for (const store of this.stores.values()) {
      if (!store.isHydrated) {
        return false;
      }
    }
    return true;
  }

  /**
   * Get stores that are not yet hydrated.
   * @returns Array of store names
   */
  getPendingHydration(): string[] {
    const pending: string[] = [];
    for (const [name, store] of this.stores) {
      if (!store.isHydrated) {
        pending.push(name);
      }
    }
    return pending;
  }

  /**
   * Get dependencies for a store.
   * @param name - Store name
   * @returns Array of dependency names
   */
  getDependencies(name: string): readonly string[] {
    return this.stores.get(name)?.dependencies ?? [];
  }

  /**
   * Get stores that depend on a specific store.
   * @param name - Store name
   * @returns Array of dependent store names
   */
  getDependents(name: string): string[] {
    const dependents: string[] = [];
    for (const [storeName, store] of this.stores) {
      if (store.dependencies.includes(name)) {
        dependents.push(storeName);
      }
    }
    return dependents;
  }

  /**
   * Reset the registry (clear all stores).
   * Useful for testing.
   */
  reset(): void {
    this.stores.clear();
    this.hydrationPromises.clear();
    this.hydrationResolvers.clear();

    if (__DEV__) {
      console.log('[StoreRegistry] Registry reset');
    }
  }

  /**
   * Unregister a specific store.
   * @param name - Store name
   */
  unregister(name: string): void {
    this.stores.delete(name);
    this.hydrationPromises.delete(name);
    this.hydrationResolvers.delete(name);

    if (__DEV__) {
      console.log(`[StoreRegistry] Unregistered store "${name}"`);
    }
  }

  /**
   * Get a summary of the registry state.
   * Useful for debugging.
   */
  getDebugInfo(): {
    totalStores: number;
    hydratedStores: number;
    pendingStores: string[];
    dependencyGraph: Record<string, readonly string[]>;
  } {
    const pendingStores = this.getPendingHydration();
    const dependencyGraph: Record<string, readonly string[]> = {};

    for (const [name, store] of this.stores) {
      dependencyGraph[name] = store.dependencies;
    }

    return {
      totalStores: this.stores.size,
      hydratedStores: this.stores.size - pendingStores.length,
      pendingStores,
      dependencyGraph,
    };
  }
}

// ============================================================================
// Singleton Export
// ============================================================================

/**
 * Global store registry instance.
 */
export const storeRegistry = new StoreRegistry();

/**
 * Export StoreRegistry class for testing.
 */
export { StoreRegistry };

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Print registry status to console.
 */
export function printRegistryStatus(): void {
  if (!__DEV__) return;

  const info = storeRegistry.getDebugInfo();

  console.log('%c[StoreRegistry] Status', 'color: #8B5CF6; font-weight: bold;');
  console.log(`  Total stores: ${info.totalStores}`);
  console.log(`  Hydrated: ${info.hydratedStores}`);
  console.log(`  Pending: ${info.pendingStores.join(', ') || 'none'}`);
  console.log('  Dependencies:', info.dependencyGraph);
}

/**
 * Development-only: Visualize dependency graph.
 */
export function printDependencyGraph(): void {
  if (!__DEV__) return;

  const info = storeRegistry.getDebugInfo();

  console.log('%c[StoreRegistry] Dependency Graph', 'color: #8B5CF6; font-weight: bold;');

  for (const [store, deps] of Object.entries(info.dependencyGraph)) {
    if (deps.length === 0) {
      console.log(`  ${store} (no dependencies)`);
    } else {
      console.log(`  ${store} ← ${deps.join(', ')}`);
    }
  }
}
