# Elephinance - Detailed Phase-by-Phase Implementation Specification

> **Purpose**: This document lists EVERY feature, function, component, and deliverable for each phase. Nothing is optional. Each checkbox must be completed before moving to the next phase.

---

## PHASE 1: Type Definitions & Core Types
**Duration**: ~2 hours | **Verification**: TypeScript compiles with no errors

### Files to Create

#### 1.1 `src/types/index.ts` (Barrel Export)
- [ ] Export all types from models.ts
- [ ] Export all types from store.ts
- [ ] Export all types from services.ts
- [ ] Export all types from common.ts

#### 1.2 `src/types/common.ts` (Utility Types)
```
Types to define:
- [ ] ID (branded string type)
- [ ] ISODateString (branded string type)
- [ ] Currency ('INR' | 'USD' | 'EUR' | 'GBP')
- [ ] CurrencySymbol (mapped type from Currency)
- [ ] Theme ('light' | 'dark' | 'system')
- [ ] PaymentMethod ('cash' | 'upi' | 'card' | 'bank_transfer' | 'wallet')
- [ ] TransactionSource ('manual' | 'voice' | 'screenshot' | 'notification')
- [ ] Timestamp (number - Unix timestamp)
- [ ] Result<T, E> (discriminated union for success/error)
- [ ] AsyncState<T> ({ loading, data, error })
- [ ] Pagination ({ page, limit, total, hasMore })
```

#### 1.3 `src/types/models.ts` (Domain Entities)
```
Entities to define (each with ALL fields, no shortcuts):

- [ ] Expense
    - id: string
    - amount: number
    - currency: Currency
    - merchant: string
    - merchantNormalized: string (lowercase, trimmed)
    - category: string
    - subcategory: string | null
    - date: ISODateString
    - time: string (HH:mm)
    - accountId: string
    - groupId: string | null
    - notes: string | null
    - tags: string[]
    - paymentMethod: PaymentMethod
    - source: TransactionSource
    - imagePath: string | null
    - location: { lat: number, lng: number, name: string } | null
    - isRecurring: boolean
    - recurringRuleId: string | null
    - isShared: boolean
    - splitDetails: SplitDetail[] | null
    - createdAt: ISODateString
    - updatedAt: ISODateString
    - deletedAt: ISODateString | null

- [ ] Account
    - id: string
    - name: string
    - type: 'savings' | 'current' | 'cash' | 'credit_card' | 'wallet' | 'loan'
    - balance: number
    - currency: Currency
    - creditLimit: number | null
    - dueDate: number | null (1-31)
    - bankName: string | null
    - last4Digits: string | null
    - color: string (hex)
    - icon: string
    - isActive: boolean
    - includeInTotal: boolean
    - sortOrder: number
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Subscription
    - id: string
    - name: string
    - amount: number
    - currency: Currency
    - cycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
    - billingDay: number (1-31)
    - startDate: ISODateString
    - nextRenewal: ISODateString
    - lastRenewal: ISODateString | null
    - categoryId: string
    - accountId: string
    - status: 'active' | 'paused' | 'cancelled' | 'expired'
    - reminderDays: number[]
    - autoRenew: boolean
    - notes: string | null
    - logoUrl: string | null
    - websiteUrl: string | null
    - cancellationUrl: string | null
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Bill
    - id: string
    - name: string
    - amount: number | null
    - estimatedAmount: number | null
    - isVariable: boolean
    - dueDay: number
    - categoryId: string
    - accountId: string | null
    - reminderDays: number[]
    - autoPay: boolean
    - lastPaidDate: ISODateString | null
    - lastPaidAmount: number | null
    - notes: string | null
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] BillPayment
    - id: string
    - billId: string
    - amount: number
    - date: ISODateString
    - accountId: string
    - notes: string | null
    - createdAt: ISODateString

- [ ] Loan
    - id: string
    - name: string
    - lender: string
    - principal: number
    - currentBalance: number
    - interestRate: number
    - interestType: 'fixed' | 'floating'
    - tenureMonths: number
    - emiAmount: number
    - emiDay: number
    - startDate: ISODateString
    - endDate: ISODateString
    - totalEmis: number
    - emisPaid: number
    - totalInterestPaid: number
    - prepayments: Prepayment[]
    - accountId: string | null
    - status: 'active' | 'closed' | 'defaulted'
    - reminderDays: number[]
    - notes: string | null
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Prepayment
    - id: string
    - loanId: string
    - amount: number
    - date: ISODateString
    - reduceEmi: boolean
    - reduceTenure: boolean
    - createdAt: ISODateString

- [ ] LoanPayment
    - id: string
    - loanId: string
    - amount: number
    - principal: number
    - interest: number
    - date: ISODateString
    - accountId: string
    - isEmi: boolean
    - createdAt: ISODateString

- [ ] Investment
    - id: string
    - name: string
    - type: 'sip' | 'stock' | 'mf' | 'fd' | 'rd' | 'ppf' | 'nps' | 'crypto' | 'gold' | 'real_estate' | 'other'
    - investedAmount: number
    - currentValue: number
    - units: number | null
    - nav: number | null
    - isSip: boolean
    - sipDate: number | null
    - sipAmount: number | null
    - sipAccountId: string | null
    - purchaseDate: ISODateString
    - maturityDate: ISODateString | null
    - interestRate: number | null
    - broker: string | null
    - folioNumber: string | null
    - notes: string | null
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Budget
    - id: string
    - name: string
    - type: 'overall' | 'category' | 'group' | 'account'
    - referenceId: string | null
    - amount: number
    - spent: number
    - period: 'daily' | 'weekly' | 'monthly' | 'yearly'
    - startDate: ISODateString
    - endDate: ISODateString | null
    - rollover: boolean
    - rolloverAmount: number
    - alertThresholds: number[]
    - isActive: boolean
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Group
    - id: string
    - name: string
    - parentId: string | null
    - description: string | null
    - icon: string
    - color: string
    - budget: number | null
    - memberCount: number
    - sortOrder: number
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] Category
    - id: string
    - name: string
    - icon: string
    - color: string
    - type: 'expense' | 'income' | 'both'
    - parentId: string | null
    - isDefault: boolean
    - isHidden: boolean
    - sortOrder: number
    - keywords: string[]
    - createdAt: ISODateString

- [ ] Income
    - id: string
    - amount: number
    - currency: Currency
    - source: string
    - categoryId: string
    - accountId: string
    - date: ISODateString
    - isRecurring: boolean
    - recurringDay: number | null
    - notes: string | null
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] RecurringRule
    - id: string
    - type: 'expense' | 'income'
    - templateId: string
    - frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
    - interval: number
    - dayOfWeek: number | null
    - dayOfMonth: number | null
    - monthOfYear: number | null
    - startDate: ISODateString
    - endDate: ISODateString | null
    - nextOccurrence: ISODateString
    - lastProcessed: ISODateString | null
    - isActive: boolean
    - createdAt: ISODateString

- [ ] SplitDetail
    - userId: string | null
    - email: string | null
    - name: string
    - amount: number
    - percentage: number | null
    - isPaid: boolean
    - paidDate: ISODateString | null

- [ ] SharedExpense
    - id: string
    - expenseId: string
    - sharedWith: string
    - shareType: 'view' | 'split'
    - splitAmount: number | null
    - status: 'pending' | 'accepted' | 'rejected' | 'settled'
    - createdAt: ISODateString
    - settledAt: ISODateString | null

- [ ] User (for optional account)
    - id: string
    - email: string
    - emailVerified: boolean
    - displayName: string | null
    - avatarUrl: string | null
    - isPremium: boolean
    - premiumExpiresAt: ISODateString | null
    - preferences: UserPreferences
    - createdAt: ISODateString
    - updatedAt: ISODateString

- [ ] UserPreferences
    - defaultCurrency: Currency
    - defaultAccountId: string | null
    - weekStartsOn: 0 | 1 | 6
    - numberFormat: 'indian' | 'international'
    - dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
    - timeFormat: '12h' | '24h'
```

#### 1.4 `src/types/store.ts` (Store Types)
```
Types to define:

- [ ] BaseStoreState
    - error: Error | null
    - errorTimestamp: number | null
    - _hasHydrated: boolean

- [ ] BaseStoreActions
    - clearError: () => void
    - _setHasHydrated: (value: boolean) => void

- [ ] StoreEventType (union of all event strings)
    - 'EXPENSE_ADDED'
    - 'EXPENSE_UPDATED'
    - 'EXPENSE_DELETED'
    - 'INCOME_ADDED'
    - 'INCOME_UPDATED'
    - 'INCOME_DELETED'
    - 'ACCOUNT_CREATED'
    - 'ACCOUNT_UPDATED'
    - 'ACCOUNT_DELETED'
    - 'ACCOUNT_BALANCE_CHANGED'
    - 'SUBSCRIPTION_CREATED'
    - 'SUBSCRIPTION_UPDATED'
    - 'SUBSCRIPTION_CANCELLED'
    - 'SUBSCRIPTION_RENEWED'
    - 'BILL_CREATED'
    - 'BILL_UPDATED'
    - 'BILL_PAID'
    - 'LOAN_CREATED'
    - 'LOAN_UPDATED'
    - 'LOAN_PAYMENT_MADE'
    - 'LOAN_CLOSED'
    - 'INVESTMENT_CREATED'
    - 'INVESTMENT_UPDATED'
    - 'INVESTMENT_SOLD'
    - 'BUDGET_CREATED'
    - 'BUDGET_UPDATED'
    - 'BUDGET_EXCEEDED'
    - 'BUDGET_ALERT'
    - 'GROUP_CREATED'
    - 'GROUP_UPDATED'
    - 'GROUP_DELETED'
    - 'CATEGORY_CREATED'
    - 'CATEGORY_UPDATED'
    - 'FEATURE_FLAG_CHANGED'
    - 'SETTINGS_CHANGED'
    - 'THEME_CHANGED'
    - 'CURRENCY_CHANGED'
    - 'STORE_HYDRATED'
    - 'STORE_ERROR'
    - 'SYNC_STARTED'
    - 'SYNC_COMPLETED'
    - 'SYNC_FAILED'
    - 'AUTH_LOGIN'
    - 'AUTH_LOGOUT'
    - 'AUTH_TOKEN_REFRESHED'

- [ ] StoreEvent<T>
    - type: StoreEventType
    - payload: T
    - source: string
    - timestamp: number

- [ ] EventListener<T>
    - (event: StoreEvent<T>) => void

- [ ] FeatureFlags
    - expenseTracking: boolean
    - incomeTracking: boolean
    - subscriptionManagement: boolean
    - billReminders: boolean
    - loanTracking: boolean
    - investmentPortfolio: boolean
    - budgetPlanning: boolean
    - groupExpenses: boolean
    - recurringTransactions: boolean
    - splitExpenses: boolean
    - cloudSync: boolean
    - biometricAuth: boolean
    - darkMode: boolean
    - advancedAnalytics: boolean
    - exportData: boolean
    - multiCurrency: boolean
    - aiInsights: boolean
    - voiceInput: boolean
    - ocrScanning: boolean
    - notificationReading: boolean

- [ ] FeatureFlagKey (keyof FeatureFlags)

- [ ] SettingsState
    - theme: Theme
    - currency: Currency
    - currencySymbol: string
    - locale: string
    - isFirstLaunch: boolean
    - hasCompletedOnboarding: boolean
    - biometricEnabled: boolean
    - biometricType: 'fingerprint' | 'face' | 'iris' | null
    - autoLockEnabled: boolean
    - autoLockTimeout: number
    - notificationsEnabled: boolean
    - reminderTime: string
    - cloudSyncEnabled: boolean
    - lastSyncAt: ISODateString | null
    - syncStatus: 'idle' | 'syncing' | 'error'

- [ ] CreateStoreOptions<TState, TActions>
    - name: string
    - initialState: TState
    - actions: (set, get, emit) => TActions
    - persist?: PersistConfig
    - subscriptions?: Subscription[]

- [ ] PersistConfig<T>
    - enabled: boolean
    - version: number
    - partialize?: (state: T) => Partial<T>
    - migrate?: (persisted: unknown, version: number) => T

- [ ] StoreSubscription
    - event: StoreEventType
    - handler: (payload, get, set) => void
```

#### 1.5 `src/types/services.ts` (Service Interfaces)
```
Interfaces to define:

- [ ] IStorageAdapter
    - getItem(key: string): Promise<string | null>
    - setItem(key: string, value: string): Promise<void>
    - removeItem(key: string): Promise<void>
    - multiGet(keys: string[]): Promise<[string, string | null][]>
    - multiSet(pairs: [string, string][]): Promise<void>
    - multiRemove(keys: string[]): Promise<void>
    - getAllKeys(): Promise<string[]>
    - clear(): Promise<void>

- [ ] IEncryptionService
    - initialize(password: string): Promise<void>
    - isInitialized(): boolean
    - lock(): void
    - encrypt(plaintext: string): Promise<EncryptedPayload>
    - decrypt(payload: EncryptedPayload): Promise<string>
    - encryptFile(path: string): Promise<string>
    - decryptFile(encryptedPath: string): Promise<string>
    - deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>
    - generateSalt(): Uint8Array
    - generateNonce(): Uint8Array
    - rotateKeys(oldPassword: string, newPassword: string): Promise<void>
    - verifyPassword(password: string): Promise<boolean>

- [ ] EncryptedPayload
    - ciphertext: string
    - nonce: string
    - salt: string
    - version: number
    - algorithm: string

- [ ] ISecureStorage
    - storeKey(alias: string, key: Uint8Array): Promise<void>
    - retrieveKey(alias: string): Promise<Uint8Array | null>
    - deleteKey(alias: string): Promise<void>
    - keyExists(alias: string): Promise<boolean>
    - storeWithBiometric(alias: string, key: Uint8Array): Promise<void>
    - retrieveWithBiometric(alias: string): Promise<Uint8Array>

- [ ] IDatabaseService
    - initialize(encryptionKey: Uint8Array): Promise<void>
    - close(): Promise<void>
    - execute(sql: string, params?: any[]): Promise<void>
    - query<T>(sql: string, params?: any[]): Promise<T[]>
    - transaction<T>(fn: (tx: Transaction) => Promise<T>): Promise<T>
    - runMigrations(): Promise<void>

- [ ] IRepository<T, CreateDTO, UpdateDTO>
    - findById(id: string): Promise<T | null>
    - findAll(options?: QueryOptions): Promise<T[]>
    - findWhere(conditions: Partial<T>): Promise<T[]>
    - create(data: CreateDTO): Promise<T>
    - createMany(data: CreateDTO[]): Promise<T[]>
    - update(id: string, data: UpdateDTO): Promise<T>
    - delete(id: string): Promise<void>
    - softDelete(id: string): Promise<void>
    - restore(id: string): Promise<void>
    - count(conditions?: Partial<T>): Promise<number>
    - exists(id: string): Promise<boolean>

- [ ] QueryOptions
    - where?: Record<string, any>
    - orderBy?: { field: string, direction: 'asc' | 'desc' }[]
    - limit?: number
    - offset?: number
    - includeDeleted?: boolean

- [ ] ISyncService
    - sync(): Promise<SyncResult>
    - syncEntity(entity: string, id: string): Promise<void>
    - getLastSyncTime(): Promise<number | null>
    - getPendingChanges(): Promise<PendingChange[]>
    - resolveConflict(id: string, resolution: 'local' | 'remote'): Promise<void>

- [ ] SyncResult
    - success: boolean
    - uploaded: number
    - downloaded: number
    - conflicts: ConflictInfo[]
    - errors: SyncError[]

- [ ] IOcrService
    - recognizeText(imagePath: string): Promise<OcrResult>
    - parseReceipt(ocrResult: OcrResult): Promise<ParsedReceipt>

- [ ] OcrResult
    - text: string
    - blocks: TextBlock[]
    - confidence: number

- [ ] ParsedReceipt
    - amount: number | null
    - merchant: string | null
    - date: string | null
    - items: ReceiptItem[]
    - confidence: number

- [ ] IVoiceService
    - startListening(): Promise<void>
    - stopListening(): Promise<string>
    - isListening(): boolean
    - parseCommand(text: string): Promise<VoiceCommand>

- [ ] VoiceCommand
    - type: 'add_expense' | 'add_income' | 'query' | 'unknown'
    - amount: number | null
    - merchant: string | null
    - category: string | null
    - date: string | null
    - rawText: string

- [ ] INotificationService
    - requestPermission(): Promise<boolean>
    - hasPermission(): Promise<boolean>
    - scheduleNotification(config: NotificationConfig): Promise<string>
    - cancelNotification(id: string): Promise<void>
    - cancelAllNotifications(): Promise<void>
    - getScheduledNotifications(): Promise<ScheduledNotification[]>

- [ ] NotificationConfig
    - title: string
    - body: string
    - data?: Record<string, any>
    - trigger: { type: 'date', date: Date } | { type: 'interval', seconds: number }

- [ ] IAuthService
    - isLoggedIn(): boolean
    - register(email: string, password: string): Promise<AuthResult>
    - login(email: string, password: string): Promise<AuthResult>
    - logout(): Promise<void>
    - verifyEmail(token: string): Promise<boolean>
    - resendVerification(): Promise<void>
    - changePassword(oldPassword: string, newPassword: string): Promise<void>
    - requestPasswordReset(email: string): Promise<void>
    - resetPassword(token: string, newPassword: string): Promise<void>
    - deleteAccount(password: string): Promise<void>
    - getUser(): User | null

- [ ] AuthResult
    - success: boolean
    - user?: User
    - error?: 'INVALID_EMAIL' | 'EMAIL_EXISTS' | 'WEAK_PASSWORD' | 'INVALID_CREDENTIALS' | 'NOT_VERIFIED' | 'NETWORK_ERROR'

- [ ] IApiClient
    - get<T>(path: string, options?: RequestOptions): Promise<T>
    - post<T>(path: string, body: any, options?: RequestOptions): Promise<T>
    - put<T>(path: string, body: any, options?: RequestOptions): Promise<T>
    - delete<T>(path: string, options?: RequestOptions): Promise<T>
    - setAuthToken(token: string): void
    - clearAuthToken(): void
```

### Phase 1 Verification Checklist
- [ ] `npm run tsc` compiles with 0 errors
- [ ] All types are exported from index.ts
- [ ] No `any` types used (except where explicitly necessary)
- [ ] All optional fields marked with `?` or `| null`
- [ ] All union types have exhaustive members
- [ ] All interfaces have JSDoc comments

---

## PHASE 2: Event Bus & Store Infrastructure
**Duration**: ~3 hours | **Verification**: Unit tests pass, stores sync correctly

### Files to Create

#### 2.1 `src/store/core/eventBus.ts`
```
Class: EventBus (Singleton)

Properties:
- [ ] private listeners: Map<StoreEventType | '*', Set<EventListener>>
- [ ] private eventHistory: StoreEvent[]
- [ ] private maxHistorySize: number (100)
- [ ] private isProcessing: boolean
- [ ] private eventQueue: StoreEvent[]

Methods:
- [ ] subscribe<T>(type: StoreEventType | '*', listener: EventListener<T>): () => void
    - Add listener to map
    - Return unsubscribe function
    - Handle '*' wildcard

- [ ] emit<T>(type: StoreEventType, payload: T, source: string): void
    - Create StoreEvent object with timestamp
    - If processing, add to queue
    - Otherwise process immediately
    - Process queue after

- [ ] private processEvent(event: StoreEvent): void
    - Add to history (trim if > maxHistorySize)
    - Notify type-specific listeners
    - Notify wildcard listeners
    - Wrap each listener in try/catch

- [ ] getHistory(): readonly StoreEvent[]
    - Return copy of history

- [ ] getHistoryByType(type: StoreEventType): readonly StoreEvent[]
    - Filter history by type

- [ ] clearHistory(): void
    - Empty the history array

- [ ] reset(): void
    - Clear all listeners
    - Clear history
    - Clear queue
    - Reset processing flag

Export:
- [ ] export const eventBus = new EventBus()
- [ ] export type { EventBus }
```

#### 2.2 `src/store/storage/storageKeys.ts`
```
Constants to define:

- [ ] STORAGE_PREFIX = 'elephinance'
- [ ] STORE_KEYS = {
    settings: 'store:settings',
    featureFlags: 'store:featureFlags',
    expenses: 'store:expenses',
    income: 'store:income',
    accounts: 'store:accounts',
    subscriptions: 'store:subscriptions',
    bills: 'store:bills',
    loans: 'store:loans',
    investments: 'store:investments',
    budgets: 'store:budgets',
    groups: 'store:groups',
    categories: 'store:categories',
    recurringRules: 'store:recurringRules'
}
- [ ] SECURE_KEYS = {
    masterKey: 'secure:masterKey',
    authToken: 'secure:authToken',
    refreshToken: 'secure:refreshToken',
    biometricKey: 'secure:biometricKey'
}
- [ ] DB_NAME = 'elephinance.db'
- [ ] DB_VERSION = 1

Helper functions:
- [ ] getFullKey(key: string): string
- [ ] parseKey(fullKey: string): { prefix: string, key: string }
- [ ] isStoreKey(key: string): boolean
```

#### 2.3 `src/store/storage/storageAdapter.ts`
```
Class: StorageAdapter implements IStorageAdapter

Constructor:
- [ ] keyPrefix: string
- [ ] encryptionEnabled: boolean
- [ ] encryptionKey?: Uint8Array

Methods (all must be implemented):
- [ ] getItem(key: string): Promise<string | null>
- [ ] setItem(key: string, value: string): Promise<void>
- [ ] removeItem(key: string): Promise<void>
- [ ] multiGet(keys: string[]): Promise<[string, string | null][]>
- [ ] multiSet(pairs: [string, string][]): Promise<void>
- [ ] multiRemove(keys: string[]): Promise<void>
- [ ] getAllKeys(): Promise<string[]>
- [ ] clear(): Promise<void>

Private methods:
- [ ] private getFullKey(key: string): string
- [ ] private encrypt(data: string): Promise<string>
- [ ] private decrypt(data: string): Promise<string>

Export:
- [ ] export const storageAdapter = new StorageAdapter({ keyPrefix: STORAGE_PREFIX })
```

#### 2.4 `src/store/middleware/persistMiddleware.ts`
```
Function: createPersistMiddleware<T>

Parameters:
- [ ] options: PersistOptions<T>
    - name: string
    - version: number
    - storage: IStorageAdapter
    - partialize?: (state: T) => Partial<T>
    - merge?: (persisted: Partial<T>, current: T) => T
    - migrate?: (persisted: unknown, version: number) => T
    - onRehydrateStorage?: (state: T) => void
    - skipHydration?: boolean

Returns:
- [ ] StateCreator middleware

Implementation:
- [ ] Wrap setState to persist on change
- [ ] Add persist API to store:
    - rehydrate(): Promise<void>
    - hasHydrated(): boolean
    - onHydrate(fn): () => void
    - onFinishHydration(fn): () => void
    - clearStorage(): Promise<void>
    - setOptions(options): void
- [ ] Handle version migrations
- [ ] Handle partial state
- [ ] Handle merge strategy
```

#### 2.5 `src/store/middleware/loggingMiddleware.ts`
```
Function: createLoggingMiddleware<T>

Parameters:
- [ ] options: { enabled: boolean, collapsed: boolean }

Implementation:
- [ ] Log previous state
- [ ] Log action/mutation
- [ ] Log next state
- [ ] Measure time taken
- [ ] Only in __DEV__ mode
```

#### 2.6 `src/store/middleware/errorMiddleware.ts`
```
Function: createErrorMiddleware<T>

Parameters:
- [ ] options: { storeName: string, onError?: (error: Error) => void }

Implementation:
- [ ] Wrap setState in try/catch
- [ ] Set error state on failure
- [ ] Emit STORE_ERROR event
- [ ] Call onError callback
```

#### 2.7 `src/store/core/createStore.ts`
```
Function: createAppStore<TState, TActions>

Parameters:
- [ ] options: CreateStoreOptions<TState, TActions>

Implementation:
- [ ] Create base state with error/hydration fields
- [ ] Create emit helper bound to store name
- [ ] Build actions with (set, get, emit) signature
- [ ] Apply middlewares in order:
    1. subscribeWithSelector
    2. errorMiddleware
    3. loggingMiddleware (dev only)
    4. persistMiddleware (if enabled)
- [ ] Set up event subscriptions
- [ ] Register with store registry
- [ ] Return typed store hook

Return type:
- [ ] UseBoundStore<StoreApi<TState & TActions & BaseStoreState>>
```

#### 2.8 `src/store/core/storeRegistry.ts`
```
Class: StoreRegistry (Singleton)

Properties:
- [ ] private stores: Map<string, StoreApi<any>>
- [ ] private hydrationPromises: Map<string, Promise<void>>

Methods:
- [ ] register(name: string, store: StoreApi<any>, dependencies?: string[]): void
- [ ] get<T>(name: string): StoreApi<T> | undefined
- [ ] getAll(): Map<string, StoreApi<any>>
- [ ] getStoreNames(): string[]
- [ ] waitForHydration(storeName: string): Promise<void>
- [ ] waitForAllHydration(): Promise<void>
- [ ] getHydrationStatus(): Record<string, boolean>
- [ ] reset(): void

Export:
- [ ] export const storeRegistry = new StoreRegistry()
```

#### 2.9 `src/store/hooks/useHydrated.ts`
```
Hooks to implement:

- [ ] useHydrated(storeNames?: string[]): boolean
    - Check if specified stores (or all) are hydrated
    - Subscribe to STORE_HYDRATED events
    - Return true when all hydrated

- [ ] useHydrationStatus(): Record<string, boolean>
    - Return hydration status for all stores

- [ ] useWaitForHydration(storeNames?: string[]): void
    - Suspense-compatible hook
    - Throw promise if not hydrated
```

### Phase 2 Verification Checklist
- [ ] EventBus subscribe/emit works correctly
- [ ] EventBus handles wildcard subscriptions
- [ ] EventBus prevents infinite loops (queue system)
- [ ] StorageAdapter read/write works
- [ ] PersistMiddleware saves state on change
- [ ] PersistMiddleware rehydrates on init
- [ ] PersistMiddleware handles migrations
- [ ] CreateStore produces working store
- [ ] Store registry tracks all stores
- [ ] Hydration hooks work correctly
- [ ] All unit tests pass

---

## PHASE 3: Feature Flags & Settings Stores
**Duration**: ~2 hours | **Verification**: Feature toggles sync across app

### Files to Create

#### 3.1 `src/store/slices/featureFlags/index.ts`
#### 3.2 `src/store/slices/featureFlags/useFeatureFlagStore.ts`
```
State:
- [ ] flags: FeatureFlags (all boolean values)
- [ ] isLoading: boolean
- [ ] lastUpdated: number | null

Actions:
- [ ] setFlag(key: FeatureFlagKey, value: boolean): void
    - Update single flag
    - Emit FEATURE_FLAG_CHANGED with { key, value, flags }

- [ ] setFlags(flags: Partial<FeatureFlags>): void
    - Update multiple flags
    - Emit FEATURE_FLAG_CHANGED with { keys, flags }

- [ ] resetFlags(): void
    - Reset to defaults
    - Emit FEATURE_FLAG_CHANGED with { reset: true, flags }

- [ ] isEnabled(key: FeatureFlagKey): boolean
    - Return flag value

Selectors:
- [ ] selectFeatureFlags
- [ ] selectIsFeatureEnabled(key)
- [ ] selectCoreFeatures
- [ ] selectPremiumFeatures
- [ ] selectExperimentalFeatures

Default values (all features):
- [ ] expenseTracking: true
- [ ] incomeTracking: true
- [ ] subscriptionManagement: true
- [ ] billReminders: true
- [ ] loanTracking: true
- [ ] investmentPortfolio: true
- [ ] budgetPlanning: true
- [ ] groupExpenses: true
- [ ] recurringTransactions: true
- [ ] splitExpenses: false
- [ ] cloudSync: false
- [ ] biometricAuth: false
- [ ] darkMode: true
- [ ] advancedAnalytics: false
- [ ] exportData: false
- [ ] multiCurrency: false
- [ ] aiInsights: false
- [ ] voiceInput: true
- [ ] ocrScanning: true
- [ ] notificationReading: false
```

#### 3.3 `src/store/slices/featureFlags/selectors.ts`
```
Selectors to implement:
- [ ] selectFeatureFlags
- [ ] selectIsFeatureEnabled(key)
- [ ] selectEnabledFeatures
- [ ] selectDisabledFeatures
- [ ] selectCoreFeatures
- [ ] selectPremiumFeatures
```

#### 3.4 `src/store/slices/settings/index.ts`
#### 3.5 `src/store/slices/settings/useSettingsStore.ts`
```
State:
- [ ] theme: Theme
- [ ] currency: Currency
- [ ] currencySymbol: string
- [ ] locale: string
- [ ] isFirstLaunch: boolean
- [ ] hasCompletedOnboarding: boolean
- [ ] biometricEnabled: boolean
- [ ] biometricType: 'fingerprint' | 'face' | 'iris' | null
- [ ] autoLockEnabled: boolean
- [ ] autoLockTimeout: number
- [ ] notificationsEnabled: boolean
- [ ] reminderTime: string
- [ ] cloudSyncEnabled: boolean
- [ ] lastSyncAt: string | null
- [ ] syncStatus: 'idle' | 'syncing' | 'error'
- [ ] weekStartsOn: 0 | 1 | 6
- [ ] numberFormat: 'indian' | 'international'
- [ ] dateFormat: string
- [ ] timeFormat: '12h' | '24h'
- [ ] defaultAccountId: string | null

Actions:
- [ ] setTheme(theme: Theme): void
    - Update theme
    - Emit THEME_CHANGED

- [ ] setCurrency(currency: Currency): void
    - Update currency and symbol
    - Emit CURRENCY_CHANGED

- [ ] setLocale(locale: string): void

- [ ] completeOnboarding(): void
    - Set hasCompletedOnboarding true
    - Set isFirstLaunch false

- [ ] setBiometricEnabled(enabled: boolean, type?: BiometricType): void

- [ ] setAutoLock(enabled: boolean, timeout?: number): void

- [ ] setNotificationsEnabled(enabled: boolean): void

- [ ] setReminderTime(time: string): void

- [ ] setCloudSyncEnabled(enabled: boolean): void

- [ ] updateSyncStatus(status: SyncStatus): void

- [ ] setDefaultAccount(accountId: string | null): void

- [ ] setDateTimeFormat(date: string, time: '12h' | '24h'): void

- [ ] setWeekStartsOn(day: 0 | 1 | 6): void

- [ ] setNumberFormat(format: 'indian' | 'international'): void

- [ ] resetSettings(): void

Subscriptions:
- [ ] Listen to FEATURE_FLAG_CHANGED for cloudSync toggle
- [ ] Listen to AUTH_LOGOUT to reset sync status

Selectors:
- [ ] selectTheme
- [ ] selectCurrency
- [ ] selectCurrencySymbol
- [ ] selectIsFirstLaunch
- [ ] selectBiometricSettings
- [ ] selectNotificationSettings
- [ ] selectSyncSettings
- [ ] selectDateTimeSettings
```

#### 3.6 `src/store/slices/settings/selectors.ts`
```
Selectors to implement:
- [ ] selectTheme
- [ ] selectIsDarkMode (computed from theme + system)
- [ ] selectCurrency
- [ ] selectCurrencySymbol
- [ ] selectLocale
- [ ] selectIsFirstLaunch
- [ ] selectHasCompletedOnboarding
- [ ] selectBiometricSettings
- [ ] selectAutoLockSettings
- [ ] selectNotificationSettings
- [ ] selectSyncSettings
- [ ] selectDateTimeSettings
- [ ] selectNumberFormat
```

#### 3.7 `src/hooks/useFeatureEnabled.ts`
```
Hook: useFeatureEnabled(key: FeatureFlagKey): boolean
- [ ] Subscribe to feature flag store
- [ ] Return current value
- [ ] Re-render on change
```

#### 3.8 `src/hooks/useTheme.ts`
```
Hooks to implement:

- [ ] useTheme(): Theme
    - Get theme from settings
    - Apply system preference if theme === 'system'
    - Return full theme object

- [ ] useIsDarkMode(): boolean
    - Computed value based on theme and system

- [ ] useColors(): ThemeColors
    - Return colors for current theme

- [ ] useThemedValue<T>(light: T, dark: T): T
    - Return value based on theme
```

### Phase 3 Verification Checklist
- [ ] Feature flag store persists correctly
- [ ] setFlag emits event
- [ ] Settings store persists correctly
- [ ] Theme changes propagate
- [ ] Currency changes update symbol
- [ ] useFeatureEnabled re-renders on change
- [ ] useTheme returns correct colors
- [ ] useIsDarkMode handles system preference
- [ ] All stores registered in registry
- [ ] Cross-store subscriptions work

---

## PHASE 4: Expense & Account Stores
**Duration**: ~3 hours | **Verification**: Add/edit/delete with sync

### Files to Create

#### 4.1 `src/store/slices/expenses/useExpenseStore.ts`
```
State:
- [ ] expenses: Record<string, Expense>
- [ ] expenseIds: string[] (ordered by date desc)
- [ ] isLoading: boolean
- [ ] filters: ExpenseFilters
- [ ] selectedExpenseId: string | null

Actions:
- [ ] addExpense(data: CreateExpenseDTO): string
    - Generate ID
    - Set timestamps
    - Normalize merchant
    - Add to state
    - Emit EXPENSE_ADDED with { expense, accountId, amount }
    - Return ID

- [ ] updateExpense(id: string, data: UpdateExpenseDTO): void
    - Update fields
    - Update timestamp
    - Emit EXPENSE_UPDATED with { expense, previousExpense, amountDiff }

- [ ] deleteExpense(id: string): void
    - Remove from state
    - Emit EXPENSE_DELETED with { expense, accountId, amount }

- [ ] softDeleteExpense(id: string): void
    - Set deletedAt
    - Emit EXPENSE_DELETED

- [ ] restoreExpense(id: string): void
    - Clear deletedAt
    - Emit EXPENSE_ADDED

- [ ] setFilters(filters: Partial<ExpenseFilters>): void

- [ ] clearFilters(): void

- [ ] selectExpense(id: string | null): void

- [ ] getExpenseById(id: string): Expense | undefined

- [ ] getFilteredExpenses(): Expense[]

- [ ] getExpensesByDateRange(start: string, end: string): Expense[]

- [ ] getExpensesByCategory(categoryId: string): Expense[]

- [ ] getExpensesByAccount(accountId: string): Expense[]

- [ ] getTotalByCategory(categoryId: string, start?: string, end?: string): number

- [ ] getMonthlyTotal(year: number, month: number): number

- [ ] getDailyTotals(start: string, end: string): DailyTotal[]

- [ ] getTopMerchants(limit: number): MerchantTotal[]

Subscriptions:
- [ ] CURRENCY_CHANGED: Clear selection
- [ ] FEATURE_FLAG_CHANGED: Check expenseTracking

Selectors:
- [ ] selectAllExpenses
- [ ] selectExpenseById(id)
- [ ] selectExpenseCount
- [ ] selectFilteredExpenses
- [ ] selectSelectedExpense
- [ ] selectRecentExpenses(limit)
- [ ] selectExpensesByAccount(accountId)
- [ ] selectExpensesByCategory(categoryId)
- [ ] selectTodayExpenses
- [ ] selectThisWeekExpenses
- [ ] selectThisMonthExpenses
```

#### 4.2 `src/store/slices/expenses/types.ts`
```
Types:
- [ ] ExpenseFilters
    - dateRange?: { start: string, end: string }
    - categories?: string[]
    - accounts?: string[]
    - paymentMethods?: PaymentMethod[]
    - minAmount?: number
    - maxAmount?: number
    - tags?: string[]
    - searchQuery?: string
    - sources?: TransactionSource[]
    - includeRecurring?: boolean

- [ ] CreateExpenseDTO
    - amount: number
    - merchant: string
    - category: string
    - date: string
    - accountId: string
    - (all optional fields)

- [ ] UpdateExpenseDTO
    - Partial<CreateExpenseDTO>

- [ ] DailyTotal
    - date: string
    - total: number
    - count: number

- [ ] MerchantTotal
    - merchant: string
    - total: number
    - count: number
```

#### 4.3 `src/store/slices/accounts/useAccountStore.ts`
```
State:
- [ ] accounts: Record<string, Account>
- [ ] accountIds: string[]
- [ ] isLoading: boolean
- [ ] selectedAccountId: string | null

Actions:
- [ ] addAccount(data: CreateAccountDTO): string
    - Generate ID
    - Set timestamps
    - Set default sortOrder
    - Add to state
    - Emit ACCOUNT_CREATED
    - Return ID

- [ ] updateAccount(id: string, data: UpdateAccountDTO): void
    - Update fields
    - Update timestamp
    - Emit ACCOUNT_UPDATED

- [ ] deleteAccount(id: string): void
    - Check for linked expenses
    - Remove from state
    - Emit ACCOUNT_DELETED

- [ ] updateBalance(id: string, amount: number, operation: 'add' | 'subtract' | 'set'): void
    - Calculate new balance
    - Update state
    - Emit ACCOUNT_BALANCE_CHANGED with { accountId, previousBalance, newBalance, difference }

- [ ] transferBetweenAccounts(fromId: string, toId: string, amount: number): void
    - Subtract from source
    - Add to destination
    - Emit events for both

- [ ] selectAccount(id: string | null): void

- [ ] reorderAccounts(orderedIds: string[]): void

- [ ] getAccountById(id: string): Account | undefined

- [ ] getTotalBalance(): number

- [ ] getAccountsByType(type: AccountType): Account[]

- [ ] getActiveAccounts(): Account[]

Subscriptions:
- [ ] EXPENSE_ADDED: Subtract from account
- [ ] EXPENSE_UPDATED: Handle account change or amount change
- [ ] EXPENSE_DELETED: Add back to account
- [ ] INCOME_ADDED: Add to account
- [ ] INCOME_DELETED: Subtract from account

Selectors:
- [ ] selectAllAccounts
- [ ] selectAccountById(id)
- [ ] selectActiveAccounts
- [ ] selectAccountsByType(type)
- [ ] selectTotalBalance
- [ ] selectSelectedAccount
- [ ] selectCashAccounts
- [ ] selectBankAccounts
- [ ] selectCreditCards
- [ ] selectWallets
```

### Phase 4 Verification Checklist
- [ ] Add expense updates account balance
- [ ] Delete expense restores account balance
- [ ] Update expense handles amount changes
- [ ] Update expense handles account changes
- [ ] Transfer between accounts works
- [ ] Filters work correctly
- [ ] Date range queries work
- [ ] Category totals are accurate
- [ ] Cross-store sync via EventBus works
- [ ] All selectors return correct data

---

## PHASE 5: Income, Subscription & Bill Stores
**Duration**: ~3 hours | **Verification**: Full CRUD with recurring logic

### Files to Create

#### 5.1 `src/store/slices/income/useIncomeStore.ts`
```
State:
- [ ] incomes: Record<string, Income>
- [ ] incomeIds: string[]
- [ ] isLoading: boolean
- [ ] filters: IncomeFilters

Actions:
- [ ] addIncome(data: CreateIncomeDTO): string
- [ ] updateIncome(id: string, data: UpdateIncomeDTO): void
- [ ] deleteIncome(id: string): void
- [ ] getIncomeByDateRange(start: string, end: string): Income[]
- [ ] getMonthlyTotal(year: number, month: number): number
- [ ] getIncomeBySource(source: string): Income[]

Subscriptions:
- [ ] CURRENCY_CHANGED: Recalculate totals

Selectors:
- [ ] selectAllIncome
- [ ] selectIncomeById(id)
- [ ] selectTotalIncome
- [ ] selectRecurringIncome
- [ ] selectThisMonthIncome
```

#### 5.2 `src/store/slices/subscriptions/useSubscriptionStore.ts`
```
State:
- [ ] subscriptions: Record<string, Subscription>
- [ ] subscriptionIds: string[]
- [ ] isLoading: boolean

Actions:
- [ ] addSubscription(data: CreateSubscriptionDTO): string
- [ ] updateSubscription(id: string, data: UpdateSubscriptionDTO): void
- [ ] cancelSubscription(id: string): void
- [ ] pauseSubscription(id: string): void
- [ ] resumeSubscription(id: string): void
- [ ] markRenewed(id: string): void
- [ ] getUpcomingRenewals(days: number): Subscription[]
- [ ] getMonthlyTotal(): number
- [ ] getYearlyTotal(): number

Selectors:
- [ ] selectAllSubscriptions
- [ ] selectActiveSubscriptions
- [ ] selectUpcomingRenewals
- [ ] selectMonthlySubscriptionCost
- [ ] selectSubscriptionsByCategory
```

#### 5.3 `src/store/slices/bills/useBillStore.ts`
```
State:
- [ ] bills: Record<string, Bill>
- [ ] billIds: string[]
- [ ] payments: Record<string, BillPayment>
- [ ] isLoading: boolean

Actions:
- [ ] addBill(data: CreateBillDTO): string
- [ ] updateBill(id: string, data: UpdateBillDTO): void
- [ ] deleteBill(id: string): void
- [ ] payBill(billId: string, payment: CreateBillPaymentDTO): string
- [ ] getUpcomingBills(days: number): Bill[]
- [ ] getOverdueBills(): Bill[]
- [ ] getBillPaymentHistory(billId: string): BillPayment[]

Selectors:
- [ ] selectAllBills
- [ ] selectUpcomingBills
- [ ] selectOverdueBills
- [ ] selectBillsByCategory
- [ ] selectMonthlyBillsTotal
```

### Phase 5 Verification Checklist
- [ ] Income CRUD works correctly
- [ ] Income affects account balance
- [ ] Subscription renewal calculation works
- [ ] Subscription status transitions work
- [ ] Bill due date calculations work
- [ ] Bill payment history tracked
- [ ] All cross-store events fire correctly
- [ ] Recurring income generates correctly

---

## PHASE 6: Loan, Investment & Budget Stores
**Duration**: ~4 hours | **Verification**: Complex calculations accurate

### Files to Create

#### 6.1 `src/store/slices/loans/useLoanStore.ts`
```
State:
- [ ] loans: Record<string, Loan>
- [ ] loanIds: string[]
- [ ] payments: Record<string, LoanPayment>
- [ ] isLoading: boolean

Actions:
- [ ] addLoan(data: CreateLoanDTO): string
- [ ] updateLoan(id: string, data: UpdateLoanDTO): void
- [ ] closeLoan(id: string): void
- [ ] makePayment(loanId: string, payment: CreateLoanPaymentDTO): string
- [ ] makePrepayment(loanId: string, prepayment: CreatePrepaymentDTO): string
- [ ] calculateAmortization(loanId: string): AmortizationSchedule
- [ ] getUpcomingEmis(days: number): Loan[]
- [ ] getTotalOutstanding(): number
- [ ] getTotalInterestPaid(): number

Selectors:
- [ ] selectAllLoans
- [ ] selectActiveLoans
- [ ] selectLoanById(id)
- [ ] selectUpcomingEmis
- [ ] selectTotalDebt
- [ ] selectMonthlyEmiTotal
```

#### 6.2 `src/store/slices/investments/useInvestmentStore.ts`
```
State:
- [ ] investments: Record<string, Investment>
- [ ] investmentIds: string[]
- [ ] isLoading: boolean
- [ ] lastNavUpdate: number | null

Actions:
- [ ] addInvestment(data: CreateInvestmentDTO): string
- [ ] updateInvestment(id: string, data: UpdateInvestmentDTO): void
- [ ] sellInvestment(id: string, units: number, sellPrice: number): void
- [ ] updateNav(id: string, nav: number): void
- [ ] recordSipPayment(id: string): void
- [ ] getTotalInvested(): number
- [ ] getTotalCurrentValue(): number
- [ ] getReturns(): { absolute: number, percentage: number }
- [ ] getInvestmentsByType(type: InvestmentType): Investment[]

Selectors:
- [ ] selectAllInvestments
- [ ] selectInvestmentById(id)
- [ ] selectTotalPortfolioValue
- [ ] selectTotalReturns
- [ ] selectSipInvestments
- [ ] selectUpcomingSips
- [ ] selectInvestmentsByType
```

#### 6.3 `src/store/slices/budgets/useBudgetStore.ts`
```
State:
- [ ] budgets: Record<string, Budget>
- [ ] budgetIds: string[]
- [ ] isLoading: boolean

Actions:
- [ ] addBudget(data: CreateBudgetDTO): string
- [ ] updateBudget(id: string, data: UpdateBudgetDTO): void
- [ ] deleteBudget(id: string): void
- [ ] updateSpent(id: string, amount: number): void
- [ ] rolloverBudget(id: string): void
- [ ] checkAlerts(): BudgetAlert[]
- [ ] getBudgetProgress(id: string): BudgetProgress

Subscriptions:
- [ ] EXPENSE_ADDED: Update relevant budget spent
- [ ] EXPENSE_UPDATED: Recalculate budget spent
- [ ] EXPENSE_DELETED: Reduce budget spent

Selectors:
- [ ] selectAllBudgets
- [ ] selectActiveBudgets
- [ ] selectBudgetById(id)
- [ ] selectBudgetsByCategory
- [ ] selectOverBudget
- [ ] selectBudgetProgress
```

### Phase 6 Verification Checklist
- [ ] Loan EMI calculations correct
- [ ] Amortization schedule accurate
- [ ] Prepayment recalculates correctly
- [ ] Investment returns calculated properly
- [ ] NAV updates reflect in portfolio
- [ ] SIP tracking works
- [ ] Budget spent updates on expenses
- [ ] Budget alerts trigger at thresholds
- [ ] Rollover calculations work
- [ ] All cross-store sync works

---

## PHASE 7: Encryption & Security Services
**Duration**: ~4 hours | **Verification**: Security audit passes

### Files to Create

#### 7.1 `src/services/security/encryptionService.ts`
```
Class: EncryptionService implements IEncryptionService

Properties:
- [ ] private masterKey: CryptoKey | null
- [ ] private salt: Uint8Array | null
- [ ] private isLocked: boolean

Methods:
- [ ] initialize(password: string): Promise<void>
- [ ] isInitialized(): boolean
- [ ] lock(): void
- [ ] encrypt(plaintext: string): Promise<EncryptedPayload>
- [ ] decrypt(payload: EncryptedPayload): Promise<string>
- [ ] encryptFile(path: string): Promise<string>
- [ ] decryptFile(encryptedPath: string): Promise<string>
- [ ] deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>
- [ ] generateSalt(): Uint8Array
- [ ] generateNonce(): Uint8Array
- [ ] rotateKeys(oldPassword: string, newPassword: string): Promise<void>
- [ ] verifyPassword(password: string): Promise<boolean>

Private methods:
- [ ] private generateMasterKey(): Promise<CryptoKey>
- [ ] private wrapKey(key: CryptoKey, wrappingKey: CryptoKey): Promise<ArrayBuffer>
- [ ] private unwrapKey(wrappedKey: ArrayBuffer, unwrappingKey: CryptoKey): Promise<CryptoKey>
```

#### 7.2 `src/services/security/secureStorage.ts`
```
Class: SecureStorage implements ISecureStorage

Methods:
- [ ] storeKey(alias: string, key: Uint8Array): Promise<void>
- [ ] retrieveKey(alias: string): Promise<Uint8Array | null>
- [ ] deleteKey(alias: string): Promise<void>
- [ ] keyExists(alias: string): Promise<boolean>
- [ ] storeWithBiometric(alias: string, key: Uint8Array): Promise<void>
- [ ] retrieveWithBiometric(alias: string): Promise<Uint8Array>

Android Keystore integration:
- [ ] Use hardware-backed keystore when available
- [ ] Require user authentication for biometric keys
- [ ] Handle key invalidation on biometric changes
```

#### 7.3 `src/services/security/biometricService.ts`
```
Class: BiometricService

Methods:
- [ ] isAvailable(): Promise<BiometricAvailability>
- [ ] getSupportedTypes(): Promise<BiometricType[]>
- [ ] authenticate(options: BiometricOptions): Promise<BiometricResult>
- [ ] enrollmentStatus(): Promise<EnrollmentStatus>

Types:
- [ ] BiometricAvailability
- [ ] BiometricType
- [ ] BiometricOptions
- [ ] BiometricResult
- [ ] EnrollmentStatus
```

#### 7.4 `src/services/security/appLockService.ts`
```
Class: AppLockService

State:
- [ ] isLocked: boolean
- [ ] lockTimeout: number
- [ ] lastActiveTime: number

Methods:
- [ ] initialize(): Promise<void>
- [ ] lock(): void
- [ ] unlock(method: 'password' | 'biometric', credential?: string): Promise<boolean>
- [ ] setLockTimeout(seconds: number): void
- [ ] onAppStateChange(state: AppState): void
- [ ] resetInactivityTimer(): void

Hooks:
- [ ] useAppLock(): AppLockState
- [ ] useAutoLock(): void
```

### Phase 7 Verification Checklist
- [ ] AES-256-GCM encryption works
- [ ] Key derivation uses PBKDF2 with 100k+ iterations
- [ ] Keys stored in Android Keystore
- [ ] Biometric authentication works
- [ ] App lock triggers on background
- [ ] Password rotation works
- [ ] No plaintext secrets in storage
- [ ] Memory cleared after use

---

## PHASE 8: Database Service & Repositories
**Duration**: ~4 hours | **Verification**: All CRUD operations work

### Files to Create

#### 8.1 `src/services/database/databaseService.ts`
```
Class: DatabaseService implements IDatabaseService

Methods:
- [ ] initialize(encryptionKey: Uint8Array): Promise<void>
- [ ] close(): Promise<void>
- [ ] execute(sql: string, params?: unknown[]): Promise<void>
- [ ] query<T>(sql: string, params?: unknown[]): Promise<T[]>
- [ ] transaction<T>(fn: (tx: Transaction) => Promise<T>): Promise<T>
- [ ] runMigrations(): Promise<void>

Private:
- [ ] private db: SQLiteDatabase | null
- [ ] private createTables(): Promise<void>
- [ ] private createIndexes(): Promise<void>
```

#### 8.2 `src/services/database/migrations/`
```
Migration files:
- [ ] 001_initial_schema.ts
- [ ] 002_add_indexes.ts
- [ ] 003_add_sync_columns.ts

Migration runner:
- [ ] migrationRunner.ts
- [ ] Track applied migrations
- [ ] Run pending migrations in order
```

#### 8.3 `src/repositories/baseRepository.ts`
```
Abstract class: BaseRepository<T, CreateDTO, UpdateDTO>

Methods:
- [ ] findById(id: string): Promise<T | null>
- [ ] findAll(options?: QueryOptions): Promise<T[]>
- [ ] findWhere(conditions: Partial<T>): Promise<T[]>
- [ ] create(data: CreateDTO): Promise<T>
- [ ] createMany(data: CreateDTO[]): Promise<T[]>
- [ ] update(id: string, data: UpdateDTO): Promise<T>
- [ ] delete(id: string): Promise<void>
- [ ] softDelete(id: string): Promise<void>
- [ ] restore(id: string): Promise<void>
- [ ] count(conditions?: Partial<T>): Promise<number>
- [ ] exists(id: string): Promise<boolean>

Protected:
- [ ] abstract tableName: string
- [ ] abstract mapToEntity(row: unknown): T
- [ ] abstract mapToRow(entity: T): unknown
```

#### 8.4 Individual Repositories
```
Files to create:
- [ ] src/repositories/expenseRepository.ts
- [ ] src/repositories/incomeRepository.ts
- [ ] src/repositories/accountRepository.ts
- [ ] src/repositories/subscriptionRepository.ts
- [ ] src/repositories/billRepository.ts
- [ ] src/repositories/loanRepository.ts
- [ ] src/repositories/investmentRepository.ts
- [ ] src/repositories/budgetRepository.ts
- [ ] src/repositories/categoryRepository.ts
- [ ] src/repositories/groupRepository.ts

Each repository extends BaseRepository with:
- [ ] Custom queries specific to entity
- [ ] Relationship loading
- [ ] Aggregation methods
```

### Phase 8 Verification Checklist
- [ ] Database creates with encryption
- [ ] All migrations run successfully
- [ ] CRUD operations work for all entities
- [ ] Soft delete preserves data
- [ ] Transactions rollback on error
- [ ] Indexes improve query performance
- [ ] Repository pattern consistent across entities

---

## PHASE 9: Theme System & Core UI Components
**Duration**: ~5 hours | **Verification**: All components render correctly

### Files to Create

#### 9.1 `src/theme/colors.ts`
```
Exports:
- [ ] lightColors: ThemeColors
- [ ] darkColors: ThemeColors
- [ ] getColors(isDark: boolean): ThemeColors
```

#### 9.2 `src/theme/spacing.ts`
```
Exports:
- [ ] spacing: { xs, sm, md, lg, xl, xxl }
- [ ] borderRadius: { none, sm, md, lg, full }
```

#### 9.3 `src/theme/typography.ts`
```
Exports:
- [ ] fontFamilies: { regular, medium, semiBold, bold }
- [ ] fontSizes: { xs, sm, md, lg, xl, xxl, xxxl }
- [ ] lineHeights: { tight, normal, relaxed }
- [ ] textStyles: Record<string, TextStyle>
```

#### 9.4 `src/theme/ThemeProvider.tsx`
```
Components:
- [ ] ThemeProvider
- [ ] useThemeContext()
- [ ] Apply theme to StatusBar
- [ ] Handle system theme changes
```

#### 9.5 Core Components (src/components/core/)
```
Components to create (each with all variants and states):

- [ ] Button
    - Variants: primary, secondary, outline, ghost, destructive
    - Sizes: sm, md, lg
    - States: default, pressed, disabled, loading
    - Icons: left, right, iconOnly

- [ ] Text
    - Variants: h1, h2, h3, body, bodySmall, caption, label
    - Colors: primary, secondary, muted, error, success
    - Weights: regular, medium, semiBold, bold

- [ ] Input
    - Types: text, number, email, password, search
    - States: default, focused, error, disabled
    - Features: label, helper text, error message, prefix, suffix, clear button

- [ ] Card
    - Variants: elevated, outlined, filled
    - Interactive: pressable, non-pressable
    - Sections: header, content, footer, actions

- [ ] Avatar
    - Sizes: xs, sm, md, lg, xl
    - Types: image, initials, icon
    - Badge support

- [ ] Badge
    - Variants: solid, outline, soft
    - Colors: primary, secondary, success, warning, error, info

- [ ] Icon
    - Wrapper for icon library
    - Consistent sizing
    - Color inheritance

- [ ] Divider
    - Orientations: horizontal, vertical
    - With text label option

- [ ] Skeleton
    - Shapes: text, circle, rectangle
    - Animation: pulse, wave

- [ ] Empty State
    - Icon
    - Title
    - Description
    - Action button

- [ ] Error State
    - Icon
    - Title
    - Description
    - Retry button
```

#### 9.6 Layout Components (src/components/layout/)
```
- [ ] Container
- [ ] Row
- [ ] Column
- [ ] Spacer
- [ ] SafeAreaView (custom)
- [ ] KeyboardAvoidingView (custom)
- [ ] ScrollContainer
```

#### 9.7 Form Components (src/components/form/)
```
- [ ] FormField (wrapper)
- [ ] TextInput
- [ ] NumberInput
- [ ] CurrencyInput
- [ ] DatePicker
- [ ] TimePicker
- [ ] Select/Dropdown
- [ ] Checkbox
- [ ] Radio
- [ ] Switch
- [ ] Slider
```

#### 9.8 Feedback Components (src/components/feedback/)
```
- [ ] Toast
- [ ] Snackbar
- [ ] Modal
- [ ] BottomSheet
- [ ] Dialog (confirm/alert)
- [ ] LoadingOverlay
- [ ] ProgressBar
- [ ] ProgressCircle
```

### Phase 9 Verification Checklist
- [ ] All components render in light mode
- [ ] All components render in dark mode
- [ ] All component states work (press, disabled, etc.)
- [ ] All component variants render correctly
- [ ] Typography scales properly
- [ ] Spacing is consistent
- [ ] Accessibility labels present
- [ ] Touch targets meet 44pt minimum

---

## PHASE 10: Screen Implementations
**Duration**: ~8 hours | **Verification**: Full app flow works

### Navigation Structure

#### 10.1 `src/navigation/`
```
Files:
- [ ] RootNavigator.tsx (auth flow)
- [ ] MainNavigator.tsx (bottom tabs)
- [ ] HomeStack.tsx
- [ ] TransactionsStack.tsx
- [ ] BudgetStack.tsx
- [ ] AccountsStack.tsx
- [ ] SettingsStack.tsx
- [ ] navigationTypes.ts (typed navigation)
```

### Screens by Stack

#### 10.2 Auth Screens
```
- [ ] OnboardingScreen (carousel)
- [ ] LoginScreen
- [ ] RegisterScreen
- [ ] ForgotPasswordScreen
- [ ] EmailVerificationScreen
- [ ] SetupPinScreen
- [ ] BiometricSetupScreen
```

#### 10.3 Home Stack
```
- [ ] HomeScreen (dashboard)
    - Total balance card
    - Recent transactions (5)
    - Budget overview widget
    - Quick action FAB
    - Upcoming bills widget

- [ ] QuickAddScreen (modal)
    - Amount input (large)
    - Merchant/description
    - Category selector
    - Account selector
    - Date picker
    - Payment method
    - Voice input button
    - Camera button (OCR)
```

#### 10.4 Transactions Stack
```
- [ ] TransactionsListScreen
    - Filter bar
    - Grouped by date
    - Swipe actions (edit, delete)
    - Pull to refresh

- [ ] TransactionDetailScreen
    - All transaction fields
    - Edit button
    - Delete button
    - Duplicate button

- [ ] AddTransactionScreen
    - Full form
    - All fields
    - Save draft

- [ ] TransactionSearchScreen
    - Search input
    - Recent searches
    - Results list
```

#### 10.5 Budget Stack
```
- [ ] BudgetOverviewScreen
    - Overall budget progress
    - Category budgets list
    - Over budget alerts

- [ ] BudgetDetailScreen
    - Progress ring
    - Spending breakdown
    - Transaction list for budget
    - Edit budget

- [ ] CreateBudgetScreen
    - Budget type selection
    - Amount input
    - Period selection
    - Alert thresholds
```

#### 10.6 Accounts Stack
```
- [ ] AccountsListScreen
    - Total balance
    - Accounts list (grouped by type)
    - Reorder support

- [ ] AccountDetailScreen
    - Balance
    - Transaction history
    - Account settings

- [ ] AddAccountScreen
    - Account type selection
    - Details form
    - Initial balance

- [ ] TransferScreen
    - From account
    - To account
    - Amount
    - Date
```

#### 10.7 More Stack (Tabs)
```
- [ ] MoreScreen (grid menu)
    - Subscriptions
    - Bills
    - Loans
    - Investments
    - Income
    - Categories
    - Reports
    - Settings

Subscriptions:
- [ ] SubscriptionsListScreen
- [ ] SubscriptionDetailScreen
- [ ] AddSubscriptionScreen

Bills:
- [ ] BillsListScreen
- [ ] BillDetailScreen
- [ ] AddBillScreen
- [ ] PayBillScreen

Loans:
- [ ] LoansListScreen
- [ ] LoanDetailScreen
- [ ] AddLoanScreen
- [ ] LoanPaymentScreen
- [ ] AmortizationScreen

Investments:
- [ ] PortfolioScreen
- [ ] InvestmentDetailScreen
- [ ] AddInvestmentScreen
- [ ] UpdateNavScreen

Income:
- [ ] IncomeListScreen
- [ ] IncomeDetailScreen
- [ ] AddIncomeScreen

Categories:
- [ ] CategoriesScreen
- [ ] CategoryDetailScreen
- [ ] AddCategoryScreen

Reports:
- [ ] ReportsScreen
- [ ] ExpenseReportScreen
- [ ] IncomeReportScreen
- [ ] NetWorthScreen
- [ ] TrendAnalysisScreen
```

#### 10.8 Settings Stack
```
- [ ] SettingsScreen
    - Profile section
    - Preferences section
    - Security section
    - Data section
    - About section

- [ ] ProfileScreen
- [ ] PreferencesScreen
- [ ] SecurityScreen
- [ ] NotificationSettingsScreen
- [ ] ExportDataScreen
- [ ] ImportDataScreen
- [ ] BackupRestoreScreen
- [ ] AboutScreen
- [ ] PrivacyPolicyScreen
- [ ] TermsScreen
```

### Phase 10 Verification Checklist
- [ ] All screens render without errors
- [ ] Navigation works in all directions
- [ ] Deep linking works
- [ ] Back button behavior correct
- [ ] All forms submit correctly
- [ ] All CRUD operations work
- [ ] Pull to refresh works
- [ ] Empty states display correctly
- [ ] Error states display correctly
- [ ] Loading states display correctly
- [ ] Offline mode works
- [ ] Data persists across sessions

---

## Verification Protocol

After EACH phase:

1. **Code Review**
   - [ ] No `// TODO` comments
   - [ ] No placeholder functions
   - [ ] No `any` types
   - [ ] All error states handled
   - [ ] All edge cases covered

2. **Testing**
   - [ ] Unit tests for all functions
   - [ ] Integration tests for stores
   - [ ] Manual testing on device

3. **User Verification**
   - [ ] Show completed files
   - [ ] Demonstrate functionality
   - [ ] Get explicit approval

4. **Proceed to Next Phase**
   - Only after all checkboxes complete
   - User confirms readiness

---

## Total Deliverables by Phase

| Phase | Files | Functions | Tests |
|-------|-------|-----------|-------|
| 1 | 5 | ~50 types | - |
| 2 | 9 | ~40 | 20 |
| 3 | 8 | ~30 | 15 |
| 4 | 3 | ~50 | 25 |
| 5 | 3 | ~40 | 20 |
| 6 | 3 | ~50 | 25 |
| 7 | 4 | ~30 | 15 |
| 8 | 15 | ~80 | 40 |
| 9 | 30+ | ~100 | 50 |
| 10 | 50+ | ~150 | 75 |

**Total: ~120+ files, ~620+ functions, ~285 tests**
