/**
 * Storage Adapter for Elephinance.
 * Wraps AsyncStorage with optional encryption support.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { IStorageAdapter } from '../../types';
import { STORAGE_PREFIX, getFullKey } from './storageKeys';

// ============================================================================
// Types
// ============================================================================

/**
 * Storage adapter configuration options.
 */
export interface StorageAdapterOptions {
  /** Prefix for all keys */
  keyPrefix: string;
  /** Whether to encrypt stored data */
  encryptionEnabled?: boolean;
  /** Encryption key (required if encryption enabled) */
  encryptionKey?: Uint8Array;
}

/**
 * Encryption interface for pluggable encryption.
 * Will be implemented by the encryption service.
 */
export interface IEncryptor {
  encrypt(plaintext: string): Promise<string>;
  decrypt(ciphertext: string): Promise<string>;
}

// ============================================================================
// Storage Adapter Implementation
// ============================================================================

/**
 * Storage adapter implementing IStorageAdapter.
 * Wraps AsyncStorage with prefixing and optional encryption.
 */
class StorageAdapter implements IStorageAdapter {
  private readonly keyPrefix: string;
  private readonly encryptionEnabled: boolean;
  private encryptor: IEncryptor | null;

  constructor(options: StorageAdapterOptions) {
    this.keyPrefix = options.keyPrefix;
    this.encryptionEnabled = options.encryptionEnabled ?? false;
    this.encryptor = null;
  }

  /**
   * Set the encryptor for encrypted storage.
   * @param encryptor - Encryption implementation
   */
  setEncryptor(encryptor: IEncryptor): void {
    this.encryptor = encryptor;
  }

  /**
   * Clear the encryptor (for locking).
   */
  clearEncryptor(): void {
    this.encryptor = null;
  }

  /**
   * Check if encryption is ready.
   */
  isEncryptionReady(): boolean {
    return !this.encryptionEnabled || this.encryptor !== null;
  }

  /**
   * Get the prefixed key.
   * @param key - Base key
   * @returns Prefixed key
   */
  private getPrefixedKey(key: string): string {
    return `${this.keyPrefix}:${key}`;
  }

  /**
   * Encrypt data if encryption is enabled.
   * @param data - Data to encrypt
   * @returns Encrypted data or original if encryption disabled
   */
  private async encrypt(data: string): Promise<string> {
    if (!this.encryptionEnabled) {
      return data;
    }

    if (!this.encryptor) {
      throw new Error('Storage adapter: Encryption is enabled but no encryptor set');
    }

    return this.encryptor.encrypt(data);
  }

  /**
   * Decrypt data if encryption is enabled.
   * @param data - Data to decrypt
   * @returns Decrypted data or original if encryption disabled
   */
  private async decrypt(data: string): Promise<string> {
    if (!this.encryptionEnabled) {
      return data;
    }

    if (!this.encryptor) {
      throw new Error('Storage adapter: Encryption is enabled but no encryptor set');
    }

    return this.encryptor.decrypt(data);
  }

  /**
   * Get a value by key.
   * @param key - Storage key
   * @returns The stored value or null if not found
   */
  async getItem(key: string): Promise<string | null> {
    try {
      const prefixedKey = this.getPrefixedKey(key);
      const value = await AsyncStorage.getItem(prefixedKey);

      if (value === null) {
        return null;
      }

      return this.decrypt(value);
    } catch (error) {
      if (__DEV__) {
        console.error(`[StorageAdapter] getItem error for key ${key}:`, error);
      }
      throw error;
    }
  }

  /**
   * Set a value by key.
   * @param key - Storage key
   * @param value - Value to store
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      const prefixedKey = this.getPrefixedKey(key);
      const encryptedValue = await this.encrypt(value);
      await AsyncStorage.setItem(prefixedKey, encryptedValue);
    } catch (error) {
      if (__DEV__) {
        console.error(`[StorageAdapter] setItem error for key ${key}:`, error);
      }
      throw error;
    }
  }

  /**
   * Remove a value by key.
   * @param key - Storage key
   */
  async removeItem(key: string): Promise<void> {
    try {
      const prefixedKey = this.getPrefixedKey(key);
      await AsyncStorage.removeItem(prefixedKey);
    } catch (error) {
      if (__DEV__) {
        console.error(`[StorageAdapter] removeItem error for key ${key}:`, error);
      }
      throw error;
    }
  }

  /**
   * Get multiple values by keys.
   * @param keys - Array of storage keys
   * @returns Array of [key, value] pairs
   */
  async multiGet(
    keys: readonly string[]
  ): Promise<readonly [string, string | null][]> {
    try {
      const prefixedKeys = keys.map((key) => this.getPrefixedKey(key));
      const results = await AsyncStorage.multiGet(prefixedKeys as string[]);

      const decryptedResults: [string, string | null][] = await Promise.all(
        results.map(async ([prefixedKey, value]) => {
          // Extract original key from prefixed key
          const originalKey = prefixedKey.slice(this.keyPrefix.length + 1);

          if (value === null) {
            return [originalKey, null] as [string, string | null];
          }

          const decryptedValue = await this.decrypt(value);
          return [originalKey, decryptedValue] as [string, string | null];
        })
      );

      return decryptedResults;
    } catch (error) {
      if (__DEV__) {
        console.error('[StorageAdapter] multiGet error:', error);
      }
      throw error;
    }
  }

  /**
   * Set multiple values.
   * @param pairs - Array of [key, value] pairs
   */
  async multiSet(pairs: readonly [string, string][]): Promise<void> {
    try {
      const encryptedPairs: [string, string][] = await Promise.all(
        pairs.map(async ([key, value]) => {
          const prefixedKey = this.getPrefixedKey(key);
          const encryptedValue = await this.encrypt(value);
          return [prefixedKey, encryptedValue] as [string, string];
        })
      );

      await AsyncStorage.multiSet(encryptedPairs);
    } catch (error) {
      if (__DEV__) {
        console.error('[StorageAdapter] multiSet error:', error);
      }
      throw error;
    }
  }

  /**
   * Remove multiple values by keys.
   * @param keys - Array of storage keys
   */
  async multiRemove(keys: readonly string[]): Promise<void> {
    try {
      const prefixedKeys = keys.map((key) => this.getPrefixedKey(key));
      await AsyncStorage.multiRemove(prefixedKeys as string[]);
    } catch (error) {
      if (__DEV__) {
        console.error('[StorageAdapter] multiRemove error:', error);
      }
      throw error;
    }
  }

  /**
   * Get all storage keys belonging to this adapter.
   * @returns Array of all keys (without prefix)
   */
  async getAllKeys(): Promise<readonly string[]> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const prefix = `${this.keyPrefix}:`;

      return allKeys
        .filter((key) => key.startsWith(prefix))
        .map((key) => key.slice(prefix.length));
    } catch (error) {
      if (__DEV__) {
        console.error('[StorageAdapter] getAllKeys error:', error);
      }
      throw error;
    }
  }

  /**
   * Clear all storage for this adapter (only keys with this prefix).
   */
  async clear(): Promise<void> {
    try {
      const keys = await this.getAllKeys();
      if (keys.length > 0) {
        await this.multiRemove(keys);
      }
    } catch (error) {
      if (__DEV__) {
        console.error('[StorageAdapter] clear error:', error);
      }
      throw error;
    }
  }

  /**
   * Check if a key exists.
   * @param key - Storage key
   * @returns True if key exists
   */
  async hasKey(key: string): Promise<boolean> {
    const value = await this.getItem(key);
    return value !== null;
  }

  /**
   * Get storage usage info (for debugging).
   * @returns Object with key count and estimated size
   */
  async getStorageInfo(): Promise<{ keyCount: number; estimatedSize: number }> {
    const keys = await this.getAllKeys();
    let estimatedSize = 0;

    for (const key of keys) {
      const value = await this.getItem(key);
      if (value) {
        // Rough estimate: key length + value length in bytes
        estimatedSize += key.length + value.length;
      }
    }

    return {
      keyCount: keys.length,
      estimatedSize,
    };
  }
}

// ============================================================================
// Singleton Export
// ============================================================================

/**
 * Default storage adapter instance.
 * Uses the standard Elephinance prefix without encryption.
 */
export const storageAdapter = new StorageAdapter({
  keyPrefix: STORAGE_PREFIX,
  encryptionEnabled: false,
});

/**
 * Create a storage adapter for encrypted data.
 * @param encryptor - Encryption implementation
 * @returns Encrypted storage adapter
 */
export function createEncryptedStorageAdapter(
  encryptor: IEncryptor
): StorageAdapter {
  const adapter = new StorageAdapter({
    keyPrefix: `${STORAGE_PREFIX}:encrypted`,
    encryptionEnabled: true,
  });
  adapter.setEncryptor(encryptor);
  return adapter;
}

/**
 * Export StorageAdapter class for testing.
 */
export { StorageAdapter };

// ============================================================================
// Zustand Storage Adapter
// ============================================================================

/**
 * Create a Zustand-compatible storage adapter.
 * This wraps our StorageAdapter for use with Zustand persist middleware.
 * @param adapter - Storage adapter to wrap
 * @returns Zustand storage interface
 */
export function createZustandStorage(adapter: IStorageAdapter = storageAdapter) {
  return {
    getItem: async (name: string): Promise<string | null> => {
      return adapter.getItem(name);
    },
    setItem: async (name: string, value: string): Promise<void> => {
      await adapter.setItem(name, value);
    },
    removeItem: async (name: string): Promise<void> => {
      await adapter.removeItem(name);
    },
  };
}

// ============================================================================
// Development Helpers
// ============================================================================

declare const __DEV__: boolean;

/**
 * Development-only: Dump all storage contents.
 * @returns Object with all stored key-value pairs
 */
export async function dumpStorage(): Promise<Record<string, string | null>> {
  if (!__DEV__) {
    console.warn('dumpStorage is only available in development');
    return {};
  }

  const keys = await storageAdapter.getAllKeys();
  const pairs = await storageAdapter.multiGet(keys);

  const result: Record<string, string | null> = {};
  for (const [key, value] of pairs) {
    result[key] = value;
  }

  return result;
}
