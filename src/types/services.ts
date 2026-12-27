/**
 * Service interface types for the Elephinance application.
 * These define contracts for all services used throughout the app.
 */

import type {
  Result,
  SortConfig,
  Currency,
} from './common';
import type {
  User,
  PendingChange,
  ConflictInfo,
  SyncError,
  TextBlock,
  ParsedReceipt,
  ScheduledNotification,
} from './models';

// ============================================================================
// Storage Adapter Interface
// ============================================================================

/**
 * Storage adapter for persisting data.
 * Abstracts AsyncStorage or other storage backends.
 */
export interface IStorageAdapter {
  /**
   * Get a value by key.
   * @param key - Storage key
   * @returns The stored value or null if not found
   */
  getItem(key: string): Promise<string | null>;

  /**
   * Set a value by key.
   * @param key - Storage key
   * @param value - Value to store
   */
  setItem(key: string, value: string): Promise<void>;

  /**
   * Remove a value by key.
   * @param key - Storage key
   */
  removeItem(key: string): Promise<void>;

  /**
   * Get multiple values by keys.
   * @param keys - Array of storage keys
   * @returns Array of [key, value] pairs
   */
  multiGet(keys: readonly string[]): Promise<readonly [string, string | null][]>;

  /**
   * Set multiple values.
   * @param pairs - Array of [key, value] pairs
   */
  multiSet(pairs: readonly [string, string][]): Promise<void>;

  /**
   * Remove multiple values by keys.
   * @param keys - Array of storage keys
   */
  multiRemove(keys: readonly string[]): Promise<void>;

  /**
   * Get all storage keys.
   * @returns Array of all keys
   */
  getAllKeys(): Promise<readonly string[]>;

  /**
   * Clear all storage.
   */
  clear(): Promise<void>;
}

// ============================================================================
// Encryption Service Interface
// ============================================================================

/**
 * Encrypted data payload structure.
 */
export interface EncryptedPayload {
  /** Base64 encoded ciphertext */
  readonly ciphertext: string;
  /** Base64 encoded nonce/IV */
  readonly nonce: string;
  /** Base64 encoded salt for key derivation */
  readonly salt: string;
  /** Encryption version for migrations */
  readonly version: number;
  /** Algorithm identifier */
  readonly algorithm: string;
}

/**
 * Encryption service for securing sensitive data.
 */
export interface IEncryptionService {
  /**
   * Initialize the encryption service with user's password.
   * Derives the master key from password.
   * @param password - User's password
   */
  initialize(password: string): Promise<void>;

  /**
   * Check if service is initialized with a key.
   */
  isInitialized(): boolean;

  /**
   * Lock the service, clearing the master key from memory.
   */
  lock(): void;

  /**
   * Encrypt plaintext data.
   * @param plaintext - Data to encrypt
   * @returns Encrypted payload
   */
  encrypt(plaintext: string): Promise<EncryptedPayload>;

  /**
   * Decrypt encrypted payload.
   * @param payload - Encrypted payload
   * @returns Decrypted plaintext
   */
  decrypt(payload: EncryptedPayload): Promise<string>;

  /**
   * Encrypt a file.
   * @param path - Path to file to encrypt
   * @returns Path to encrypted file
   */
  encryptFile(path: string): Promise<string>;

  /**
   * Decrypt a file.
   * @param encryptedPath - Path to encrypted file
   * @returns Path to decrypted file
   */
  decryptFile(encryptedPath: string): Promise<string>;

  /**
   * Derive an encryption key from password and salt.
   * @param password - Password to derive from
   * @param salt - Salt for derivation
   * @returns Derived key
   */
  deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>;

  /**
   * Generate a random salt.
   */
  generateSalt(): Uint8Array;

  /**
   * Generate a random nonce/IV.
   */
  generateNonce(): Uint8Array;

  /**
   * Rotate encryption keys (re-encrypt all data with new key).
   * @param oldPassword - Current password
   * @param newPassword - New password
   */
  rotateKeys(oldPassword: string, newPassword: string): Promise<void>;

  /**
   * Verify if a password is correct.
   * @param password - Password to verify
   */
  verifyPassword(password: string): Promise<boolean>;
}

/**
 * Web Crypto API CryptoKey type (simplified for RN).
 */
export interface CryptoKey {
  readonly type: 'secret' | 'public' | 'private';
  readonly extractable: boolean;
  readonly algorithm: {
    readonly name: string;
  };
  readonly usages: readonly string[];
}

// ============================================================================
// Secure Storage Interface
// ============================================================================

/**
 * Secure storage for sensitive keys using hardware security.
 * Uses Android Keystore for hardware-backed security.
 */
export interface ISecureStorage {
  /**
   * Store a key securely.
   * @param alias - Key alias/identifier
   * @param key - Key data
   */
  storeKey(alias: string, key: Uint8Array): Promise<void>;

  /**
   * Retrieve a stored key.
   * @param alias - Key alias/identifier
   * @returns Key data or null if not found
   */
  retrieveKey(alias: string): Promise<Uint8Array | null>;

  /**
   * Delete a stored key.
   * @param alias - Key alias/identifier
   */
  deleteKey(alias: string): Promise<void>;

  /**
   * Check if a key exists.
   * @param alias - Key alias/identifier
   */
  keyExists(alias: string): Promise<boolean>;

  /**
   * Store a key with biometric protection.
   * @param alias - Key alias/identifier
   * @param key - Key data
   */
  storeWithBiometric(alias: string, key: Uint8Array): Promise<void>;

  /**
   * Retrieve a key with biometric authentication.
   * @param alias - Key alias/identifier
   * @returns Key data
   */
  retrieveWithBiometric(alias: string): Promise<Uint8Array>;
}

// ============================================================================
// Database Service Interface
// ============================================================================

/**
 * Database transaction interface.
 */
export interface Transaction {
  /**
   * Execute a SQL statement within transaction.
   * @param sql - SQL statement
   * @param params - Query parameters
   */
  execute(sql: string, params?: readonly unknown[]): Promise<void>;

  /**
   * Query data within transaction.
   * @param sql - SQL query
   * @param params - Query parameters
   */
  query<T>(sql: string, params?: readonly unknown[]): Promise<readonly T[]>;
}

/**
 * Database service for SQLite operations.
 */
export interface IDatabaseService {
  /**
   * Initialize the database with encryption key.
   * @param encryptionKey - Key for database encryption
   */
  initialize(encryptionKey: Uint8Array): Promise<void>;

  /**
   * Close the database connection.
   */
  close(): Promise<void>;

  /**
   * Check if database is open.
   */
  isOpen(): boolean;

  /**
   * Execute a SQL statement.
   * @param sql - SQL statement
   * @param params - Query parameters
   */
  execute(sql: string, params?: readonly unknown[]): Promise<void>;

  /**
   * Execute a SQL query and return results.
   * @param sql - SQL query
   * @param params - Query parameters
   */
  query<T>(sql: string, params?: readonly unknown[]): Promise<readonly T[]>;

  /**
   * Execute operations within a transaction.
   * @param fn - Transaction function
   */
  transaction<T>(fn: (tx: Transaction) => Promise<T>): Promise<T>;

  /**
   * Run pending database migrations.
   */
  runMigrations(): Promise<void>;

  /**
   * Get current schema version.
   */
  getSchemaVersion(): Promise<number>;

  /**
   * Vacuum/optimize the database.
   */
  vacuum(): Promise<void>;
}

// ============================================================================
// Repository Interface
// ============================================================================

/**
 * Query options for repository methods.
 */
export interface QueryOptions<T = unknown> {
  /** Filter conditions */
  readonly where?: Partial<Record<keyof T, unknown>>;
  /** Sort configuration */
  readonly orderBy?: readonly SortConfig<Extract<keyof T, string>>[];
  /** Maximum number of results */
  readonly limit?: number;
  /** Offset for pagination */
  readonly offset?: number;
  /** Include soft-deleted records */
  readonly includeDeleted?: boolean;
}

/**
 * Generic repository interface for data access.
 */
export interface IRepository<T, CreateDTO, UpdateDTO> {
  /**
   * Find an entity by ID.
   * @param id - Entity ID
   */
  findById(id: string): Promise<T | null>;

  /**
   * Find all entities with optional filtering.
   * @param options - Query options
   */
  findAll(options?: QueryOptions<T>): Promise<readonly T[]>;

  /**
   * Find entities matching conditions.
   * @param conditions - Filter conditions
   */
  findWhere(conditions: Partial<T>): Promise<readonly T[]>;

  /**
   * Find first entity matching conditions.
   * @param conditions - Filter conditions
   */
  findFirst(conditions: Partial<T>): Promise<T | null>;

  /**
   * Create a new entity.
   * @param data - Entity data
   */
  create(data: CreateDTO): Promise<T>;

  /**
   * Create multiple entities.
   * @param data - Array of entity data
   */
  createMany(data: readonly CreateDTO[]): Promise<readonly T[]>;

  /**
   * Update an entity.
   * @param id - Entity ID
   * @param data - Update data
   */
  update(id: string, data: UpdateDTO): Promise<T>;

  /**
   * Delete an entity permanently.
   * @param id - Entity ID
   */
  delete(id: string): Promise<void>;

  /**
   * Soft delete an entity.
   * @param id - Entity ID
   */
  softDelete(id: string): Promise<void>;

  /**
   * Restore a soft-deleted entity.
   * @param id - Entity ID
   */
  restore(id: string): Promise<void>;

  /**
   * Count entities matching conditions.
   * @param conditions - Filter conditions
   */
  count(conditions?: Partial<T>): Promise<number>;

  /**
   * Check if an entity exists.
   * @param id - Entity ID
   */
  exists(id: string): Promise<boolean>;
}

// ============================================================================
// Sync Service Interface
// ============================================================================

/**
 * Result of a sync operation.
 */
export interface SyncResult {
  /** Whether sync completed successfully */
  readonly success: boolean;
  /** Number of items uploaded */
  readonly uploaded: number;
  /** Number of items downloaded */
  readonly downloaded: number;
  /** Conflicts that need resolution */
  readonly conflicts: readonly ConflictInfo[];
  /** Errors that occurred */
  readonly errors: readonly SyncError[];
  /** Timestamp of sync completion */
  readonly timestamp: number;
}

/**
 * Sync service for cloud synchronization.
 */
export interface ISyncService {
  /**
   * Perform full sync with server.
   */
  sync(): Promise<SyncResult>;

  /**
   * Sync a specific entity.
   * @param entityType - Type of entity
   * @param id - Entity ID
   */
  syncEntity(entityType: string, id: string): Promise<void>;

  /**
   * Get last successful sync time.
   */
  getLastSyncTime(): Promise<number | null>;

  /**
   * Get pending changes that need to be synced.
   */
  getPendingChanges(): Promise<readonly PendingChange[]>;

  /**
   * Resolve a sync conflict.
   * @param id - Conflict ID
   * @param resolution - How to resolve ('local' keeps local, 'remote' uses server)
   */
  resolveConflict(id: string, resolution: 'local' | 'remote'): Promise<void>;

  /**
   * Check if there are pending changes.
   */
  hasPendingChanges(): Promise<boolean>;

  /**
   * Clear all pending changes (dangerous!).
   */
  clearPendingChanges(): Promise<void>;

  /**
   * Get sync status.
   */
  getSyncStatus(): 'idle' | 'syncing' | 'error' | 'offline';

  /**
   * Register a listener for sync events.
   */
  onSyncStatusChange(
    listener: (status: 'idle' | 'syncing' | 'error' | 'offline') => void
  ): () => void;
}

// ============================================================================
// OCR Service Interface
// ============================================================================

/**
 * OCR recognition result.
 */
export interface OcrResult {
  /** Full extracted text */
  readonly text: string;
  /** Individual text blocks with positions */
  readonly blocks: readonly TextBlock[];
  /** Overall confidence score (0-1) */
  readonly confidence: number;
}

/**
 * OCR service for receipt scanning.
 */
export interface IOcrService {
  /**
   * Recognize text from an image.
   * @param imagePath - Path to image file
   */
  recognizeText(imagePath: string): Promise<OcrResult>;

  /**
   * Parse OCR result as a receipt.
   * @param ocrResult - OCR recognition result
   */
  parseReceipt(ocrResult: OcrResult): Promise<ParsedReceipt>;

  /**
   * Check if OCR is available on device.
   */
  isAvailable(): Promise<boolean>;
}

// ============================================================================
// Voice Service Interface
// ============================================================================

/**
 * Voice command result.
 */
export interface VoiceCommand {
  /** Type of command recognized */
  readonly type: 'add_expense' | 'add_income' | 'query' | 'unknown';
  /** Parsed amount if any */
  readonly amount: number | null;
  /** Parsed merchant/source if any */
  readonly merchant: string | null;
  /** Parsed category if any */
  readonly category: string | null;
  /** Parsed date if any */
  readonly date: string | null;
  /** Original raw text */
  readonly rawText: string;
  /** Confidence score */
  readonly confidence: number;
}

/**
 * Voice service for speech input.
 */
export interface IVoiceService {
  /**
   * Start listening for voice input.
   */
  startListening(): Promise<void>;

  /**
   * Stop listening and get result.
   * @returns Transcribed text
   */
  stopListening(): Promise<string>;

  /**
   * Check if currently listening.
   */
  isListening(): boolean;

  /**
   * Parse transcribed text as a command.
   * @param text - Transcribed text
   */
  parseCommand(text: string): Promise<VoiceCommand>;

  /**
   * Check if voice input is available.
   */
  isAvailable(): Promise<boolean>;

  /**
   * Get supported languages.
   */
  getSupportedLanguages(): Promise<readonly string[]>;

  /**
   * Set recognition language.
   * @param language - Language code
   */
  setLanguage(language: string): Promise<void>;
}

// ============================================================================
// Notification Service Interface
// ============================================================================

/**
 * Notification trigger configuration.
 */
export type NotificationTrigger =
  | { readonly type: 'date'; readonly date: Date }
  | { readonly type: 'interval'; readonly seconds: number }
  | { readonly type: 'daily'; readonly hour: number; readonly minute: number };

/**
 * Notification configuration.
 */
export interface NotificationConfig {
  /** Notification title */
  readonly title: string;
  /** Notification body text */
  readonly body: string;
  /** Additional data payload */
  readonly data?: Record<string, unknown>;
  /** Trigger configuration */
  readonly trigger: NotificationTrigger;
  /** Channel ID for Android */
  readonly channelId?: string;
  /** Small icon name for Android */
  readonly smallIcon?: string;
  /** Large icon URL */
  readonly largeIcon?: string;
  /** Whether notification is silent */
  readonly silent?: boolean;
}

/**
 * Notification service for local notifications.
 */
export interface INotificationService {
  /**
   * Request notification permission from user.
   */
  requestPermission(): Promise<boolean>;

  /**
   * Check if notifications are permitted.
   */
  hasPermission(): Promise<boolean>;

  /**
   * Schedule a notification.
   * @param config - Notification configuration
   * @returns Notification ID
   */
  scheduleNotification(config: NotificationConfig): Promise<string>;

  /**
   * Cancel a scheduled notification.
   * @param id - Notification ID
   */
  cancelNotification(id: string): Promise<void>;

  /**
   * Cancel all scheduled notifications.
   */
  cancelAllNotifications(): Promise<void>;

  /**
   * Get all scheduled notifications.
   */
  getScheduledNotifications(): Promise<readonly ScheduledNotification[]>;

  /**
   * Create notification channel (Android).
   * @param channelId - Channel ID
   * @param channelName - Channel display name
   * @param options - Channel options
   */
  createChannel(
    channelId: string,
    channelName: string,
    options?: {
      readonly importance?: 'default' | 'high' | 'low' | 'min';
      readonly description?: string;
      readonly sound?: string;
      readonly vibration?: boolean;
    }
  ): Promise<void>;
}

// ============================================================================
// Auth Service Interface
// ============================================================================

/**
 * Authentication error types.
 */
export type AuthErrorType =
  | 'INVALID_EMAIL'
  | 'EMAIL_EXISTS'
  | 'WEAK_PASSWORD'
  | 'INVALID_CREDENTIALS'
  | 'NOT_VERIFIED'
  | 'NETWORK_ERROR'
  | 'TOO_MANY_ATTEMPTS'
  | 'SESSION_EXPIRED'
  | 'UNKNOWN';

/**
 * Authentication result.
 */
export interface AuthResult {
  /** Whether operation succeeded */
  readonly success: boolean;
  /** User if successful */
  readonly user?: User;
  /** Error type if failed */
  readonly error?: AuthErrorType;
  /** Error message for display */
  readonly message?: string;
}

/**
 * Authentication service for user accounts.
 */
export interface IAuthService {
  /**
   * Check if user is currently logged in.
   */
  isLoggedIn(): boolean;

  /**
   * Register a new user.
   * @param email - User email
   * @param password - User password
   */
  register(email: string, password: string): Promise<AuthResult>;

  /**
   * Log in an existing user.
   * @param email - User email
   * @param password - User password
   */
  login(email: string, password: string): Promise<AuthResult>;

  /**
   * Log out current user.
   */
  logout(): Promise<void>;

  /**
   * Verify email with token.
   * @param token - Verification token
   */
  verifyEmail(token: string): Promise<boolean>;

  /**
   * Resend verification email.
   */
  resendVerification(): Promise<void>;

  /**
   * Change user password.
   * @param oldPassword - Current password
   * @param newPassword - New password
   */
  changePassword(oldPassword: string, newPassword: string): Promise<void>;

  /**
   * Request password reset email.
   * @param email - User email
   */
  requestPasswordReset(email: string): Promise<void>;

  /**
   * Reset password with token.
   * @param token - Reset token
   * @param newPassword - New password
   */
  resetPassword(token: string, newPassword: string): Promise<void>;

  /**
   * Delete user account.
   * @param password - Password for confirmation
   */
  deleteAccount(password: string): Promise<void>;

  /**
   * Get current user.
   */
  getUser(): User | null;

  /**
   * Refresh authentication token.
   */
  refreshToken(): Promise<boolean>;

  /**
   * Get current auth token.
   */
  getToken(): string | null;
}

// ============================================================================
// API Client Interface
// ============================================================================

/**
 * Request options for API calls.
 */
export interface RequestOptions {
  /** Request headers */
  readonly headers?: Record<string, string>;
  /** Request timeout in ms */
  readonly timeout?: number;
  /** Whether to retry on failure */
  readonly retry?: boolean;
  /** Number of retry attempts */
  readonly retryCount?: number;
  /** Whether request requires authentication */
  readonly authenticated?: boolean;
}

/**
 * API error response.
 */
export interface ApiError {
  /** HTTP status code */
  readonly status: number;
  /** Error code from API */
  readonly code: string;
  /** Error message */
  readonly message: string;
  /** Additional error details */
  readonly details?: Record<string, unknown>;
}

/**
 * API client for server communication.
 */
export interface IApiClient {
  /**
   * Make a GET request.
   * @param path - API path
   * @param options - Request options
   */
  get<T>(path: string, options?: RequestOptions): Promise<Result<T, ApiError>>;

  /**
   * Make a POST request.
   * @param path - API path
   * @param body - Request body
   * @param options - Request options
   */
  post<T>(
    path: string,
    body: unknown,
    options?: RequestOptions
  ): Promise<Result<T, ApiError>>;

  /**
   * Make a PUT request.
   * @param path - API path
   * @param body - Request body
   * @param options - Request options
   */
  put<T>(
    path: string,
    body: unknown,
    options?: RequestOptions
  ): Promise<Result<T, ApiError>>;

  /**
   * Make a PATCH request.
   * @param path - API path
   * @param body - Request body
   * @param options - Request options
   */
  patch<T>(
    path: string,
    body: unknown,
    options?: RequestOptions
  ): Promise<Result<T, ApiError>>;

  /**
   * Make a DELETE request.
   * @param path - API path
   * @param options - Request options
   */
  delete<T>(path: string, options?: RequestOptions): Promise<Result<T, ApiError>>;

  /**
   * Set the authentication token.
   * @param token - Auth token
   */
  setAuthToken(token: string): void;

  /**
   * Clear the authentication token.
   */
  clearAuthToken(): void;

  /**
   * Set base URL.
   * @param url - Base URL
   */
  setBaseUrl(url: string): void;
}

// ============================================================================
// Biometric Service Interface
// ============================================================================

/**
 * Biometric availability status.
 */
export interface BiometricAvailability {
  /** Whether biometrics are available */
  readonly available: boolean;
  /** Type of biometric available */
  readonly biometricType: 'fingerprint' | 'face' | 'iris' | null;
  /** Reason if not available */
  readonly reason?: 'not_enrolled' | 'not_supported' | 'permission_denied';
}

/**
 * Biometric authentication options.
 */
export interface BiometricOptions {
  /** Prompt title */
  readonly title: string;
  /** Prompt subtitle */
  readonly subtitle?: string;
  /** Prompt description */
  readonly description?: string;
  /** Cancel button text */
  readonly cancelText?: string;
  /** Allow device credentials as fallback */
  readonly allowDeviceCredentials?: boolean;
}

/**
 * Biometric authentication result.
 */
export interface BiometricResult {
  /** Whether authentication succeeded */
  readonly success: boolean;
  /** Error if failed */
  readonly error?: 'cancelled' | 'failed' | 'locked_out' | 'not_available';
}

/**
 * Biometric service for authentication.
 */
export interface IBiometricService {
  /**
   * Check biometric availability.
   */
  isAvailable(): Promise<BiometricAvailability>;

  /**
   * Get supported biometric types.
   */
  getSupportedTypes(): Promise<readonly ('fingerprint' | 'face' | 'iris')[]>;

  /**
   * Authenticate with biometrics.
   * @param options - Authentication options
   */
  authenticate(options: BiometricOptions): Promise<BiometricResult>;

  /**
   * Check enrollment status.
   */
  isEnrolled(): Promise<boolean>;
}

// ============================================================================
// Export Service Interface
// ============================================================================

/**
 * Export format options.
 */
export type ExportFormat = 'csv' | 'json' | 'pdf' | 'xlsx';

/**
 * Export options.
 */
export interface ExportOptions {
  /** Export format */
  readonly format: ExportFormat;
  /** Date range to export */
  readonly dateRange?: {
    readonly start: string;
    readonly end: string;
  };
  /** Entity types to include */
  readonly entities?: readonly (
    | 'expenses'
    | 'income'
    | 'accounts'
    | 'budgets'
    | 'subscriptions'
    | 'bills'
    | 'loans'
    | 'investments'
  )[];
  /** Include soft-deleted records */
  readonly includeDeleted?: boolean;
}

/**
 * Export service for data export.
 */
export interface IExportService {
  /**
   * Export data to file.
   * @param options - Export options
   * @returns Path to exported file
   */
  export(options: ExportOptions): Promise<string>;

  /**
   * Share exported file.
   * @param filePath - Path to file
   */
  share(filePath: string): Promise<void>;

  /**
   * Get available export formats.
   */
  getAvailableFormats(): readonly ExportFormat[];
}

// ============================================================================
// Import Service Interface
// ============================================================================

/**
 * Import result.
 */
export interface ImportResult {
  /** Whether import succeeded */
  readonly success: boolean;
  /** Number of records imported */
  readonly imported: number;
  /** Number of records skipped (duplicates) */
  readonly skipped: number;
  /** Errors encountered */
  readonly errors: readonly string[];
}

/**
 * Import service for data import.
 */
export interface IImportService {
  /**
   * Import data from file.
   * @param filePath - Path to import file
   * @param format - File format
   */
  import(filePath: string, format: 'csv' | 'json'): Promise<ImportResult>;

  /**
   * Preview import data.
   * @param filePath - Path to import file
   * @param format - File format
   */
  preview(
    filePath: string,
    format: 'csv' | 'json'
  ): Promise<{
    readonly records: readonly Record<string, unknown>[];
    readonly headers: readonly string[];
    readonly totalCount: number;
  }>;

  /**
   * Validate import file.
   * @param filePath - Path to import file
   * @param format - File format
   */
  validate(
    filePath: string,
    format: 'csv' | 'json'
  ): Promise<{
    readonly valid: boolean;
    readonly errors: readonly string[];
  }>;
}

// ============================================================================
// Currency Service Interface
// ============================================================================

/**
 * Exchange rate information.
 */
export interface ExchangeRate {
  readonly from: Currency;
  readonly to: Currency;
  readonly rate: number;
  readonly timestamp: number;
}

/**
 * Currency service for conversion.
 */
export interface ICurrencyService {
  /**
   * Convert amount between currencies.
   * @param amount - Amount to convert
   * @param from - Source currency
   * @param to - Target currency
   */
  convert(amount: number, from: Currency, to: Currency): Promise<number>;

  /**
   * Get current exchange rate.
   * @param from - Source currency
   * @param to - Target currency
   */
  getExchangeRate(from: Currency, to: Currency): Promise<ExchangeRate>;

  /**
   * Get all exchange rates for a base currency.
   * @param base - Base currency
   */
  getAllRates(base: Currency): Promise<readonly ExchangeRate[]>;

  /**
   * Update exchange rates from API.
   */
  updateRates(): Promise<void>;

  /**
   * Get last rate update time.
   */
  getLastUpdateTime(): number | null;
}

// ============================================================================
// Analytics Service Interface
// ============================================================================

/**
 * Analytics event.
 */
export interface AnalyticsEvent {
  readonly name: string;
  readonly params?: Record<string, unknown>;
  readonly timestamp?: number;
}

/**
 * Analytics service (optional, for understanding usage).
 */
export interface IAnalyticsService {
  /**
   * Initialize analytics.
   */
  initialize(): Promise<void>;

  /**
   * Log an event.
   * @param event - Event to log
   */
  logEvent(event: AnalyticsEvent): void;

  /**
   * Set user ID.
   * @param userId - User ID
   */
  setUserId(userId: string | null): void;

  /**
   * Set user property.
   * @param name - Property name
   * @param value - Property value
   */
  setUserProperty(name: string, value: string): void;

  /**
   * Enable/disable analytics.
   * @param enabled - Whether to enable
   */
  setEnabled(enabled: boolean): void;

  /**
   * Check if analytics is enabled.
   */
  isEnabled(): boolean;
}
