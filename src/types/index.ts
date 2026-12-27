/**
 * Central export point for all types in the Elephinance application.
 * Import types from this module to ensure consistent type usage.
 *
 * @example
 * import { Expense, Currency, IStorageAdapter } from '@/types';
 */

// ============================================================================
// Common Types
// ============================================================================
export type {
  // Branded types
  ID,
  ISODateString,
  Timestamp,
  // Currency types
  Currency,
  CurrencySymbol,
  GetCurrencySymbol,
  CurrencyConfig,
  // Theme types
  Theme,
  ThemeColors,
  // Transaction types
  PaymentMethod,
  TransactionSource,
  TransactionType,
  // Result types
  Success,
  Failure,
  Result,
  // Async state types
  AsyncState,
  // Pagination types
  Pagination,
  PaginatedResponse,
  PaginationParams,
  // Sort & Filter types
  SortDirection,
  SortConfig,
  FilterOperator,
  FilterCondition,
  // Date & Time types
  DateRange,
  TimeFormat,
  DateFormat,
  WeekStartDay,
  NumberFormat,
  // Validation types
  ValidationError,
  ValidationResult,
  // Utility types
  DeepPartial,
  DeepRequired,
  DeepReadonly,
  DataOnly,
  RequireKeys,
  OptionalKeys,
  KeysOfType,
  NonEmptyArray,
  Nullable,
  Maybe,
  Exact,
} from './common';

// Re-export utility functions
export {
  success,
  failure,
  isSuccess,
  isFailure,
  createInitialAsyncState,
  createLoadingAsyncState,
  createSuccessAsyncState,
  createErrorAsyncState,
  createPagination,
  CURRENCY_CONFIGS,
} from './common';

// ============================================================================
// Model Types (Domain Entities)
// ============================================================================
export type {
  // Location
  Location,
  // Split & Sharing
  SplitDetail,
  SharedExpense,
  // Expense
  Expense,
  // Account
  AccountType,
  Account,
  // Subscription
  SubscriptionCycle,
  SubscriptionStatus,
  Subscription,
  // Bill
  Bill,
  BillPayment,
  // Loan
  InterestType,
  LoanStatus,
  Prepayment,
  LoanPayment,
  Loan,
  // Investment
  InvestmentType,
  Investment,
  // Budget
  BudgetType,
  BudgetPeriod,
  Budget,
  // Group
  Group,
  // Category
  CategoryType,
  Category,
  // Income
  Income,
  // Recurring
  RecurringType,
  RecurringFrequency,
  RecurringRule,
  // User
  UserPreferences,
  User,
  // Notification
  NotificationType,
  ScheduledNotification,
  // Sync
  SyncStatus as ModelSyncStatus,
  PendingChange,
  ConflictInfo,
  SyncError,
  // Analytics
  DailyTotal,
  MonthlyTotal,
  CategoryTotal,
  MerchantTotal,
  BudgetProgress,
  AmortizationEntry,
  AmortizationSchedule,
  // OCR
  TextBlock,
  ReceiptItem,
  ParsedReceipt,
} from './models';

// ============================================================================
// Store Types
// ============================================================================
export type {
  // Base store types
  BaseStoreState,
  BaseStoreActions,
  BaseStore,
  // Event bus types
  StoreEventType,
  StoreEvent,
  EventListener,
  Unsubscribe,
  IEventBus,
  // Feature flags
  FeatureFlags,
  FeatureFlagKey,
  // Settings
  BiometricType,
  SyncStatus,
  SettingsState,
  // Store configuration
  PersistConfig,
  StoreSubscription,
  CreateStoreOptions,
  // Store hooks
  BoundStore,
  Selector,
  EqualityFn,
  // Store registry
  RegisteredStore,
  IStoreRegistry,
  // Middleware types
  LoggingMiddlewareOptions,
  ErrorMiddlewareOptions,
  PersistMiddlewareOptions,
  IStorageAdapter as IStorageAdapterStore,
  // Event payloads
  ExpenseAddedPayload,
  ExpenseUpdatedPayload,
  ExpenseDeletedPayload,
  AccountBalanceChangedPayload,
  FeatureFlagChangedPayload,
  ThemeChangedPayload,
  CurrencyChangedPayload,
  BudgetAlertPayload,
  StoreHydratedPayload,
  StoreErrorPayload,
  // Selector factory
  CreateSelector,
} from './store';

// Re-export store constants
export { DEFAULT_FEATURE_FLAGS, DEFAULT_SETTINGS } from './store';

// ============================================================================
// Service Types
// ============================================================================
export type {
  // Storage adapter
  IStorageAdapter,
  // Encryption service
  EncryptedPayload,
  IEncryptionService,
  CryptoKey,
  // Secure storage
  ISecureStorage,
  // Database service
  Transaction,
  IDatabaseService,
  // Repository
  QueryOptions,
  IRepository,
  // Sync service
  SyncResult,
  ISyncService,
  // OCR service
  OcrResult,
  IOcrService,
  // Voice service
  VoiceCommand,
  IVoiceService,
  // Notification service
  NotificationTrigger,
  NotificationConfig,
  INotificationService,
  // Auth service
  AuthErrorType,
  AuthResult,
  IAuthService,
  // API client
  RequestOptions,
  ApiError,
  IApiClient,
  // Biometric service
  BiometricAvailability,
  BiometricOptions,
  BiometricResult,
  IBiometricService,
  // Export service
  ExportFormat,
  ExportOptions,
  IExportService,
  // Import service
  ImportResult,
  IImportService,
  // Currency service
  ExchangeRate,
  ICurrencyService,
  // Analytics service
  AnalyticsEvent,
  IAnalyticsService,
} from './services';
