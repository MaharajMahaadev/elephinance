/**
 * Storage key constants for Elephinance.
 * Centralizes all storage keys to prevent typos and collisions.
 */

// ============================================================================
// Storage Prefix
// ============================================================================

/**
 * Prefix for all Elephinance storage keys.
 * Helps avoid collisions with other apps/libraries.
 */
export const STORAGE_PREFIX = 'elephinance';

// ============================================================================
// Store Keys
// ============================================================================

/**
 * Storage keys for Zustand store persistence.
 * Each store has its own key for independent persistence.
 */
export const STORE_KEYS = {
  /** Settings store (theme, currency, locale, etc.) */
  settings: 'store:settings',
  /** Feature flags store */
  featureFlags: 'store:featureFlags',
  /** Expense store */
  expenses: 'store:expenses',
  /** Income store */
  income: 'store:income',
  /** Account store */
  accounts: 'store:accounts',
  /** Subscription store */
  subscriptions: 'store:subscriptions',
  /** Bills store */
  bills: 'store:bills',
  /** Loans store */
  loans: 'store:loans',
  /** Investments store */
  investments: 'store:investments',
  /** Budgets store */
  budgets: 'store:budgets',
  /** Groups store */
  groups: 'store:groups',
  /** Categories store */
  categories: 'store:categories',
  /** Recurring rules store */
  recurringRules: 'store:recurringRules',
  /** Notifications store */
  notifications: 'store:notifications',
  /** Sync state store */
  sync: 'store:sync',
} as const;

/**
 * Type for store key values.
 */
export type StoreKey = (typeof STORE_KEYS)[keyof typeof STORE_KEYS];

// ============================================================================
// Secure Storage Keys
// ============================================================================

/**
 * Keys for secure storage (Android Keystore).
 * These store sensitive data like encryption keys.
 */
export const SECURE_KEYS = {
  /** Master encryption key (wrapped) */
  masterKey: 'secure:masterKey',
  /** Salt for key derivation */
  masterSalt: 'secure:masterSalt',
  /** Authentication token */
  authToken: 'secure:authToken',
  /** Refresh token for auth */
  refreshToken: 'secure:refreshToken',
  /** Biometric authentication key */
  biometricKey: 'secure:biometricKey',
  /** Password hash for verification */
  passwordHash: 'secure:passwordHash',
  /** Database encryption key */
  dbEncryptionKey: 'secure:dbEncryptionKey',
} as const;

/**
 * Type for secure key values.
 */
export type SecureKey = (typeof SECURE_KEYS)[keyof typeof SECURE_KEYS];

// ============================================================================
// Database Constants
// ============================================================================

/**
 * Database file name.
 */
export const DB_NAME = 'elephinance.db';

/**
 * Current database schema version.
 * Increment this when making schema changes.
 */
export const DB_VERSION = 1;

/**
 * Database tables.
 */
export const DB_TABLES = {
  expenses: 'expenses',
  income: 'income',
  accounts: 'accounts',
  subscriptions: 'subscriptions',
  bills: 'bills',
  billPayments: 'bill_payments',
  loans: 'loans',
  loanPayments: 'loan_payments',
  prepayments: 'prepayments',
  investments: 'investments',
  budgets: 'budgets',
  groups: 'groups',
  categories: 'categories',
  recurringRules: 'recurring_rules',
  users: 'users',
  notifications: 'notifications',
  syncQueue: 'sync_queue',
  migrations: 'migrations',
} as const;

/**
 * Type for table name values.
 */
export type TableName = (typeof DB_TABLES)[keyof typeof DB_TABLES];

// ============================================================================
// Cache Keys
// ============================================================================

/**
 * Keys for cached data (with TTL).
 */
export const CACHE_KEYS = {
  /** Exchange rates cache */
  exchangeRates: 'cache:exchangeRates',
  /** Exchange rates last update time */
  exchangeRatesUpdatedAt: 'cache:exchangeRatesUpdatedAt',
  /** Category suggestions based on merchant */
  categorySuggestions: 'cache:categorySuggestions',
  /** Recent merchants for autocomplete */
  recentMerchants: 'cache:recentMerchants',
  /** User session info */
  userSession: 'cache:userSession',
} as const;

/**
 * Type for cache key values.
 */
export type CacheKey = (typeof CACHE_KEYS)[keyof typeof CACHE_KEYS];

// ============================================================================
// Meta Keys
// ============================================================================

/**
 * Keys for app metadata and state.
 */
export const META_KEYS = {
  /** App version for migration checks */
  appVersion: 'meta:appVersion',
  /** Last sync timestamp */
  lastSyncAt: 'meta:lastSyncAt',
  /** Onboarding completion status */
  onboardingComplete: 'meta:onboardingComplete',
  /** First launch timestamp */
  firstLaunchAt: 'meta:firstLaunchAt',
  /** Last active timestamp */
  lastActiveAt: 'meta:lastActiveAt',
  /** Device ID for sync */
  deviceId: 'meta:deviceId',
  /** Schema migration version */
  schemaMigrationVersion: 'meta:schemaMigrationVersion',
  /** Store migration versions */
  storeMigrationVersions: 'meta:storeMigrationVersions',
} as const;

/**
 * Type for meta key values.
 */
export type MetaKey = (typeof META_KEYS)[keyof typeof META_KEYS];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get the full storage key with prefix.
 * @param key - Base key
 * @returns Full key with prefix
 */
export function getFullKey(key: string): string {
  return `${STORAGE_PREFIX}:${key}`;
}

/**
 * Parse a full key to extract prefix and base key.
 * @param fullKey - Full key with prefix
 * @returns Object with prefix and key
 */
export function parseKey(fullKey: string): { prefix: string; key: string } {
  const parts = fullKey.split(':');
  if (parts.length < 2) {
    return { prefix: '', key: fullKey };
  }
  return {
    prefix: parts[0],
    key: parts.slice(1).join(':'),
  };
}

/**
 * Check if a key is a store key.
 * @param key - Key to check
 * @returns True if it's a store key
 */
export function isStoreKey(key: string): key is StoreKey {
  return Object.values(STORE_KEYS).includes(key as StoreKey);
}

/**
 * Check if a key is a secure key.
 * @param key - Key to check
 * @returns True if it's a secure key
 */
export function isSecureKey(key: string): key is SecureKey {
  return Object.values(SECURE_KEYS).includes(key as SecureKey);
}

/**
 * Check if a key belongs to Elephinance.
 * @param fullKey - Full key to check
 * @returns True if it's an Elephinance key
 */
export function isElephinananceKey(fullKey: string): boolean {
  return fullKey.startsWith(`${STORAGE_PREFIX}:`);
}

/**
 * Get all store keys as an array.
 * @returns Array of all store keys
 */
export function getAllStoreKeys(): readonly StoreKey[] {
  return Object.values(STORE_KEYS);
}

/**
 * Get all secure keys as an array.
 * @returns Array of all secure keys
 */
export function getAllSecureKeys(): readonly SecureKey[] {
  return Object.values(SECURE_KEYS);
}

/**
 * Generate a versioned storage key for migrations.
 * @param baseKey - Base storage key
 * @param version - Version number
 * @returns Versioned key
 */
export function getVersionedKey(baseKey: string, version: number): string {
  return `${baseKey}:v${version}`;
}

/**
 * Extract version from a versioned key.
 * @param versionedKey - Key with version suffix
 * @returns Version number or null if not versioned
 */
export function extractVersion(versionedKey: string): number | null {
  const match = versionedKey.match(/:v(\d+)$/);
  return match ? parseInt(match[1], 10) : null;
}
