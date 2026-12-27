# Elephinance - Production-Grade Implementation Plan

## Executive Summary

This plan transforms the existing Elephinance scaffold into a production-ready, privacy-first finance tracking app with:
- **Unified Global State Architecture** - Centralized stores with cross-store synchronization via EventBus
- **Component Design System** - Atomic design with theme-aware components
- **Robust Service Layer** - Repository pattern with encryption-ready storage
- **Feature Flag System** - Consistent feature toggles across all screens
- **Zero-Knowledge Security** - E2E encryption, local-first, privacy by design

**Target Platform:** Android only (Google Play Store)

---

## Security, Privacy & Encryption Architecture

### Core Privacy Principles

| Principle | Implementation |
|-----------|----------------|
| **Local-First** | All data stored locally by default, no server required |
| **Zero-Knowledge Cloud** | If cloud enabled, server only sees encrypted blobs |
| **No Tracking** | No analytics, no telemetry, no data collection |
| **Optional Everything** | Account optional, cloud optional, AI optional |
| **User-Owned Keys** | Encryption keys derived from user password, never transmitted |

### Encryption Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USER PASSWORD                             │
│                         │                                    │
│                         ▼                                    │
│              ┌─────────────────────┐                        │
│              │   PBKDF2 (100,000   │                        │
│              │   iterations, SHA256)│                        │
│              └──────────┬──────────┘                        │
│                         │                                    │
│                         ▼                                    │
│              ┌─────────────────────┐                        │
│              │  256-bit Master Key │ ← Stored in Android    │
│              │                     │   Keystore (hardware)  │
│              └──────────┬──────────┘                        │
│                         │                                    │
│         ┌───────────────┼───────────────┐                   │
│         │               │               │                    │
│         ▼               ▼               ▼                    │
│   ┌──────────┐   ┌──────────┐   ┌──────────┐               │
│   │ Database │   │  Cloud   │   │  Backup  │               │
│   │   Key    │   │ Sync Key │   │   Key    │               │
│   └────┬─────┘   └────┬─────┘   └────┬─────┘               │
│        │              │              │                      │
│        ▼              ▼              ▼                      │
│   ┌──────────┐   ┌──────────┐   ┌──────────┐               │
│   │ SQLCipher│   │ Encrypted│   │ Encrypted│               │
│   │ Database │   │  Blobs   │   │  Export  │               │
│   └──────────┘   └──────────┘   └──────────┘               │
└─────────────────────────────────────────────────────────────┘
```

### Local Storage Security

**SQLCipher Database Encryption:**
```typescript
// All local data encrypted at rest using SQLCipher
// AES-256-CBC encryption with HMAC-SHA512 authentication

interface DatabaseEncryption {
  algorithm: 'AES-256-CBC';
  keyDerivation: 'PBKDF2-SHA256';
  iterations: 100000;
  saltLength: 16; // bytes
  hmac: 'SHA512';
  pageSize: 4096;
}
```

**Android Keystore Integration:**
```typescript
// Master key stored in hardware-backed Android Keystore
// Never extractable, never leaves secure enclave

interface SecureKeyStorage {
  keystore: 'AndroidKeyStore';
  keyAlias: 'elephinance_master_key';
  purposes: ['ENCRYPT', 'DECRYPT'];
  blockMode: 'GCM';
  encryptionPadding: 'NoPadding';
  userAuthenticationRequired: boolean; // true if biometric enabled
  invalidatedByBiometricEnrollment: true;
}
```

**What's Encrypted Locally:**
| Data | Encryption | Storage |
|------|------------|---------|
| Financial data (expenses, accounts, etc.) | SQLCipher (AES-256) | Encrypted SQLite DB |
| User preferences | Encrypted SharedPreferences | Android EncryptedSharedPreferences |
| Session tokens (if account exists) | AES-GCM | Android Keystore |
| Biometric credentials | Hardware-backed | Android Keystore |
| Cached images (receipts) | AES-256 | Encrypted file storage |

### Cloud Sync Security (Optional)

**Zero-Knowledge Architecture:**
```
┌─────────────────────────────────────────────────────────────┐
│                         DEVICE                               │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │ Plain Data  │ →  │  Encrypt    │ →  │ Encrypted   │     │
│  │             │    │  (AES-GCM)  │    │   Blob      │     │
│  └─────────────┘    └─────────────┘    └──────┬──────┘     │
└────────────────────────────────────────────────┼────────────┘
                                                 │
                                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE R2                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Encrypted Blob (server cannot read)                │    │
│  │  - No access to encryption keys                     │    │
│  │  - No access to user password                       │    │
│  │  - Only stores opaque encrypted data                │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

**Cloud Encryption Details:**
```typescript
interface CloudEncryption {
  // Each sync payload encrypted client-side
  algorithm: 'AES-256-GCM';
  keyDerivation: 'HKDF-SHA256';
  nonce: 'random-12-bytes-per-operation';

  // Server stores
  encryptedData: Uint8Array;  // Encrypted blob
  nonce: Uint8Array;          // Public nonce
  salt: Uint8Array;           // Public salt for key derivation
  version: number;            // Schema version for migrations

  // Server NEVER receives
  password: never;
  masterKey: never;
  plainTextData: never;
}
```

### Authentication Security (Optional Account)

**Account Creation Flow:**
```
┌─────────────────────────────────────────────────────────────┐
│  1. User enters: Email + Password                            │
│     - Password: min 12 chars, complexity requirements        │
│     - Email: for verification & recovery only                │
├─────────────────────────────────────────────────────────────┤
│  2. Client-side:                                             │
│     - Derive auth key from password (PBKDF2)                 │
│     - Generate random encryption key                         │
│     - Encrypt encryption key with auth key                   │
│     - Send: email + hashed_password + encrypted_key          │
├─────────────────────────────────────────────────────────────┤
│  3. Server-side:                                             │
│     - Hash password again (Argon2id)                         │
│     - Store: email + password_hash + encrypted_key_blob      │
│     - Send verification email                                │
├─────────────────────────────────────────────────────────────┤
│  4. Email Verification:                                      │
│     - User clicks link in email                              │
│     - Account activated                                      │
│     - Cloud sync enabled                                     │
└─────────────────────────────────────────────────────────────┘
```

**Password Security:**
```typescript
interface PasswordPolicy {
  minLength: 12;
  requireUppercase: true;
  requireLowercase: true;
  requireNumber: true;
  requireSpecial: true;

  // Server-side hashing (for auth, NOT for encryption)
  hashAlgorithm: 'Argon2id';
  memoryCost: 65536;  // 64 MB
  timeCost: 3;
  parallelism: 4;
  hashLength: 32;
}
```

**What Server Stores (if account created):**
| Data | Stored | Purpose |
|------|--------|---------|
| Email (hashed) | Yes | Login identifier |
| Password hash (Argon2id) | Yes | Authentication |
| Encrypted key blob | Yes | Sync decryption (only user can decrypt) |
| Encrypted data blobs | Yes | Synced financial data (opaque to server) |
| Email (plain) | Temporarily | Verification email, then hashed |
| Plain password | NEVER | - |
| Encryption keys | NEVER | - |
| Financial data | NEVER | - |

### Biometric Security

```typescript
interface BiometricConfig {
  // Uses Android BiometricPrompt API
  authenticators: ['BIOMETRIC_STRONG']; // Class 3 biometrics only

  // Key invalidation
  invalidateOnNewBiometric: true;  // Re-auth if new fingerprint added

  // Timeout
  authenticationValidityDuration: 0; // Require biometric every time

  // Fallback
  allowDeviceCredential: false; // No PIN/pattern fallback for sensitive ops
  allowPINFallback: true;       // PIN fallback for app unlock only
}
```

### App Security Features

```typescript
interface AppSecurity {
  // Screen protection
  preventScreenshots: true;           // FLAG_SECURE
  hideInRecentApps: true;             // Blur/hide in app switcher

  // Session security
  autoLockTimeout: 300;               // 5 minutes default
  lockOnBackground: true;             // Lock when app backgrounded

  // Clipboard protection
  clearClipboardAfter: 60;            // Clear sensitive data after 60s

  // Root/Jailbreak detection
  detectRootedDevice: true;           // Warn user, don't block

  // Backup security
  allowAndroidBackup: false;          // Prevent unencrypted Android backups

  // Network security
  certificatePinning: true;           // Pin Cloudflare certificates
  minTlsVersion: 'TLS1.3';

  // Debug protection
  detectDebugger: true;               // Detect debugging attempts
  obfuscateCode: true;                // ProGuard/R8 obfuscation
}
```

### Privacy Features

```typescript
interface PrivacyConfig {
  // No tracking
  analytics: false;
  crashReporting: 'local-only';       // Errors stored locally, opt-in share
  telemetry: false;

  // No data collection
  advertisingId: 'disabled';

  // No third-party SDKs that collect data
  thirdPartySDKs: ['none'];           // Only essential libs

  // Data minimization
  collectOnlyNecessary: true;

  // User control
  exportAllData: true;                // GDPR-style export
  deleteAllData: true;                // Complete data deletion

  // Permissions (request only when needed)
  cameraPermission: 'on-demand';      // For receipt scanning
  notificationPermission: 'on-demand'; // For reminders
  storagePermission: 'scoped';        // Android scoped storage
}
```

### Data Export & Deletion

```typescript
interface DataControl {
  // Export (encrypted or plain)
  exportFormats: ['json', 'csv', 'pdf'];
  exportEncrypted: boolean;           // User choice

  // Deletion
  softDelete: {
    retentionPeriod: 30;              // 30 days recovery window
  };
  hardDelete: {
    immediate: true;
    shredPasses: 3;                   // Overwrite data 3 times
    includeBackups: true;             // Delete from cloud too
  };

  // Account deletion
  accountDeletion: {
    gracePeriod: 7;                   // 7 days to cancel
    dataHandling: 'complete-removal';
    confirmationRequired: 'email';
  };
}
```

---

## Required Dependencies (Android)

### Security & Encryption Libraries

```json
{
  "dependencies": {
    // Database encryption
    "react-native-sqlcipher-2": "^4.0.0",

    // Android Keystore access
    "react-native-keychain": "^8.2.0",

    // Biometric authentication
    "react-native-biometrics": "^3.0.0",

    // Encrypted SharedPreferences
    "@react-native-async-storage/async-storage": "^2.0.0",
    "react-native-encrypted-storage": "^4.0.0",

    // Crypto operations
    "react-native-quick-crypto": "^0.7.0",

    // SSL certificate pinning
    "react-native-ssl-pinning": "^1.5.0",

    // Secure random
    "react-native-get-random-values": "^1.11.0"
  }
}
```

### Native Android Configuration

```kotlin
// android/app/build.gradle

android {
    defaultConfig {
        // Prevent unencrypted backups
        android:allowBackup="false"
        android:fullBackupContent="false"
    }

    buildTypes {
        release {
            // Enable ProGuard/R8 obfuscation
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt')
        }
    }
}
```

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<application
    android:allowBackup="false"
    android:fullBackupContent="false"
    android:usesCleartextTraffic="false">

    <!-- Prevent screenshots -->
    <activity
        android:name=".MainActivity"
        android:screenOrientation="portrait"
        android:windowSecureFlags="true">
    </activity>
</application>
```

### Network Security Config

```xml
<!-- android/app/src/main/res/xml/network_security_config.xml -->
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>

    <!-- Certificate pinning for API -->
    <domain-config>
        <domain includeSubdomains="true">api.example.com</domain>
        <pin-set expiration="2025-12-31">
            <pin digest="SHA-256">CLOUDFLARE_PIN_HASH_HERE</pin>
            <pin digest="SHA-256">BACKUP_PIN_HASH_HERE</pin>
        </pin-set>
    </domain-config>
</network-security-config>
```

---

## Current State Analysis

### What Exists
```
Elephinance/
├── App.tsx                    # Root with theme-aware NavigationContainer
├── src/
│   ├── navigation/
│   │   └── RootNavigator.tsx  # 6 routes defined, stack navigator
│   ├── screens/
│   │   └── HomeScreen.tsx     # Basic dashboard with inline styles
│   ├── store/
│   │   └── useSettingsStore.ts # Settings with Zustand + AsyncStorage persist
│   └── components/            # All subdirs empty (ui/, expense/, etc.)
├── tailwind.config.js         # Custom colors (primary green, accent purple)
└── package.json               # React Native 0.84, Zustand 5.0.11, NativeWind 4.2.2
```

### What's Missing
- Global state architecture with cross-store sync
- UI component library
- Service layer (database, encryption, sync)
- Feature flag system
- Type definitions
- Custom hooks

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER                       │
│  Screens → Templates → Organisms → Molecules → Atoms         │
├─────────────────────────────────────────────────────────────┤
│                     STATE LAYER (Zustand)                    │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐     │
│  │Settings │ │ Feature  │ │ Expenses │ │ Accounts    │     │
│  │ Store   │ │  Flags   │ │  Store   │ │   Store     │ ... │
│  └────┬────┘ └────┬─────┘ └────┬─────┘ └──────┬──────┘     │
│       │           │            │              │             │
│       └───────────┴─────┬──────┴──────────────┘             │
│                         │                                    │
│              ┌──────────▼──────────┐                        │
│              │      EVENT BUS      │ ← Cross-store sync     │
│              └──────────┬──────────┘                        │
├─────────────────────────┼───────────────────────────────────┤
│                     SERVICE LAYER                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Database │ │Encryption│ │   Sync   │ │   OCR    │       │
│  │ Service  │ │ Service  │ │ Service  │ │ Service  │       │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘       │
│       │            │            │            │              │
│       └────────────┴─────┬──────┴────────────┘              │
│                          │                                   │
│              ┌───────────▼───────────┐                      │
│              │   STORAGE ADAPTER     │ ← Encryption-ready   │
│              └───────────┬───────────┘                      │
├──────────────────────────┼──────────────────────────────────┤
│              ┌───────────▼───────────┐                      │
│              │   SQLite / AsyncStorage│                      │
│              └───────────────────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Core Infrastructure

### 1.1 Type Definitions (`src/types/`)

Create centralized type definitions that all modules depend on.

**Files to create:**
- `src/types/index.ts` - Barrel export
- `src/types/models.ts` - Domain entities
- `src/types/store.ts` - Store types
- `src/types/services.ts` - Service interfaces

**Domain Models (`src/types/models.ts`):**
```typescript
// Core entities
interface Expense {
  id: string;
  amount: number;
  currency: string;
  merchant: string;
  category: string;
  subcategory?: string;
  date: string; // ISO
  accountId: string;
  groupId?: string;
  notes?: string;
  tags: string[];
  paymentMethod: 'cash' | 'upi' | 'card' | 'bank_transfer';
  source: 'manual' | 'voice' | 'screenshot' | 'notification';
  imagePath?: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Account {
  id: string;
  name: string;
  type: 'savings' | 'current' | 'cash' | 'credit_card' | 'wallet';
  balance: number;
  currency: string;
  creditLimit?: number;
  dueDate?: number;
  bankName?: string;
  last4Digits?: string;
  color: string;
  icon: string;
  isActive: boolean;
  includeInTotal: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Subscription {
  id: string;
  name: string;
  amount: number;
  cycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  nextRenewal: string;
  categoryId: string;
  status: 'active' | 'paused' | 'cancelled';
  reminderDays: number;
  autoRenew: boolean;
  notes?: string;
  logoUrl?: string;
  createdAt: string;
}

interface Bill {
  id: string;
  name: string;
  amount: number | null; // null if variable
  isVariable: boolean;
  dueDay: number;
  categoryId: string;
  reminderDays: number;
  createdAt: string;
}

interface Loan {
  id: string;
  name: string;
  principal: number;
  interestRate: number;
  tenureMonths: number;
  emiAmount: number;
  emiDay: number;
  startDate: string;
  totalEmis: number;
  emisPaid: number;
  status: 'active' | 'closed';
  notes?: string;
  createdAt: string;
}

interface Investment {
  id: string;
  name: string;
  type: 'sip' | 'stock' | 'mf' | 'fd' | 'crypto' | 'gold' | 'other';
  amount: number;
  currentValue: number;
  isSip: boolean;
  sipDate?: number;
  sipAmount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface Budget {
  id: string;
  type: 'overall' | 'category' | 'group';
  referenceId?: string;
  amount: number;
  period: 'monthly' | 'weekly';
  rollover: boolean;
  createdAt: string;
}

interface Group {
  id: string;
  name: string;
  parentId?: string;
  icon: string;
  color: string;
  budget?: number;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
  isDefault: boolean;
  parentId?: string;
}
```

### 1.2 Store Infrastructure (`src/store/core/`)

**Files to create:**
```
src/store/
├── core/
│   ├── types.ts              # Base store types, event types
│   ├── eventBus.ts           # Cross-store communication
│   ├── createStore.ts        # Store factory with unified middleware
│   ├── storeRegistry.ts      # Central store access
│   └── hydrationManager.ts   # Coordinated hydration
├── middleware/
│   ├── persistMiddleware.ts  # Unified persistence
│   ├── loggingMiddleware.ts  # Dev logging
│   └── errorMiddleware.ts    # Error capture
├── storage/
│   ├── storageAdapter.ts     # AsyncStorage wrapper (encryption-ready)
│   └── storageKeys.ts        # Centralized keys
```

**Event Bus (`src/store/core/eventBus.ts`):**
```typescript
// Event types for cross-store sync
type StoreEventType =
  | 'EXPENSE_ADDED' | 'EXPENSE_UPDATED' | 'EXPENSE_DELETED'
  | 'ACCOUNT_BALANCE_CHANGED'
  | 'SUBSCRIPTION_RENEWED'
  | 'BILL_PAID'
  | 'LOAN_PAYMENT_MADE'
  | 'BUDGET_EXCEEDED'
  | 'FEATURE_FLAG_CHANGED'
  | 'SETTINGS_CHANGED'
  | 'CURRENCY_CHANGED'
  | 'STORE_HYDRATED'
  | 'STORE_ERROR';

// Singleton event bus
class EventBus {
  private listeners: Map<StoreEventType | '*', Set<EventListener>>;

  subscribe(type: StoreEventType | '*', listener: EventListener): () => void;
  emit<T>(type: StoreEventType, payload: T, source: string): void;
  getHistory(): readonly StoreEvent[];
}
```

**Store Factory Pattern:**
- Every store extends `BaseStoreState` with error handling and hydration state
- Actions get an `emit` function for cross-store events
- Subscriptions allow stores to react to other stores' events
- Unified persistence middleware handles all storage

### 1.3 Feature Flag Store

**Critical for unified toggles:**
```typescript
// src/store/slices/featureFlags/useFeatureFlagStore.ts

interface FeatureFlags {
  // Core features
  expenseTracking: boolean;
  subscriptionManagement: boolean;
  billReminders: boolean;
  loanTracking: boolean;
  investmentPortfolio: boolean;
  budgetPlanning: boolean;
  groupExpenses: boolean;

  // Settings features
  cloudSync: boolean;
  biometricAuth: boolean;
  darkMode: boolean;

  // Premium features
  advancedAnalytics: boolean;
  exportData: boolean;
  multiCurrency: boolean;
  aiInsights: boolean;
}

// Usage in components:
const isEnabled = useFeatureFlagStore(state => state.flags.investmentPortfolio);

// Toggle emits event, all subscribed stores/components react
store.setFlag('cloudSync', true);
// → emits FEATURE_FLAG_CHANGED
// → all components using useFeatureEnabled('cloudSync') re-render
```

---

## Phase 2: Theme & UI Component System

### 2.1 Design Tokens (`src/theme/tokens.ts`)

```typescript
export const tokens = {
  colors: {
    primary: {
      50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0',
      300: '#86efac', 400: '#4ade80', 500: '#22c55e', // Main
      600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d',
    },
    accent: {
      50: '#fdf4ff', 500: '#d946ef', 900: '#701a75', // Purple
    },
    semantic: {
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
      income: '#22c55e',
      expense: '#ef4444',
    },
  },
  spacing: { /* 0-24 scale */ },
  typography: { /* fontSize, lineHeight, fontWeight */ },
  radius: { none: 0, sm: 4, md: 8, lg: 12, xl: 16, '2xl': 24, full: 9999 },
  shadows: { sm, md, lg, xl, fab },
  animations: { duration: { fast: 150, normal: 300, slow: 500 } },
};
```

### 2.2 Theme Provider (`src/theme/ThemeContext.tsx`)

```typescript
interface Theme {
  dark: boolean;
  colors: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    primary: string;
    income: string;
    expense: string;
    // ... all semantic colors
  };
}

// Light theme
const lightTheme: Theme = {
  dark: false,
  colors: {
    background: '#ffffff',
    card: '#f5f5f5',
    text: '#111827',
    textSecondary: '#4b5563',
    border: '#e5e5e5',
    primary: '#22c55e',
    // ...
  },
};

// Dark theme
const darkTheme: Theme = {
  dark: true,
  colors: {
    background: '#0f0f0f',
    card: '#1a1a1a',
    text: '#ffffff',
    textSecondary: '#a1a1aa',
    border: '#2a2a2a',
    primary: '#22c55e',
    // ...
  },
};

// Hooks
export function useTheme(): Theme;
export function useColors(): ThemeColors;
export function useThemedValue<T>(light: T, dark: T): T;
```

### 2.3 Component Library Structure

```
src/components/
├── ui/                          # Atoms & Molecules
│   ├── Button.tsx               # Variants: primary, secondary, ghost, outline, danger
│   ├── Input.tsx                # Variants: default, filled, underlined
│   ├── Text.tsx                 # Variants: h1-h4, body, caption, label
│   ├── Badge.tsx                # success, warning, error, info
│   ├── Icon.tsx                 # Theme-aware icon wrapper
│   ├── Avatar.tsx               # Image + initials fallback
│   ├── Card.tsx                 # default, elevated, outlined
│   ├── ListItem.tsx             # Title, subtitle, left/right content
│   ├── Chip.tsx                 # Selectable chips
│   ├── Toggle.tsx               # On/off switch
│   ├── BalanceDisplay.tsx       # Currency-formatted amounts
│   ├── Divider.tsx
│   └── Spinner.tsx
│
├── shared/                      # Organisms
│   ├── Header.tsx               # Navigation header
│   ├── BottomSheet.tsx          # Modal sheet (Reanimated + Gesture)
│   ├── QuickActionGrid.tsx      # Action button grid
│   ├── FloatingActionButton.tsx # FAB with shadow
│   ├── EmptyState.tsx           # No data state
│   ├── LoadingState.tsx
│   ├── ErrorState.tsx
│   └── SectionHeader.tsx
│
├── expense/
│   ├── TransactionCard.tsx      # Transaction list item (72px height)
│   ├── TransactionList.tsx      # Virtualized list
│   ├── CategoryPicker.tsx       # Horizontal chip scroll
│   ├── AmountInput.tsx          # Large centered amount display
│   └── Numpad.tsx               # 4x3 number grid
│
├── subscription/
│   ├── SubscriptionCard.tsx     # 80px height, logo + details
│   └── SubscriptionList.tsx
│
├── charts/
│   ├── PieChart.tsx             # Category breakdown
│   ├── ProgressBar.tsx          # Budget/category progress
│   └── LineChart.tsx            # Spending trends
│
├── mascot/
│   ├── Mascot.tsx               # Elephant character
│   └── MascotReactions.tsx      # Animated reactions
│
└── templates/
    ├── ScreenLayout.tsx         # SafeArea + optional header/footer/FAB
    └── ModalLayout.tsx          # Modal with title and actions
```

### 2.4 Button Component Example

```typescript
// src/components/ui/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}

// Size dimensions:
// sm: h-8 (32px), px-3, text-sm (14px)
// md: h-11 (44px), px-4, text-base (16px)
// lg: h-13 (52px), px-6, text-lg (18px)

// NativeWind classes by variant:
// primary: bg-primary-500 active:bg-primary-600 text-white
// secondary: bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white
// ghost: bg-transparent active:bg-gray-100
// outline: border-2 border-primary-500 bg-transparent text-primary-500
// danger: bg-red-500 active:bg-red-600 text-white
```

---

## Phase 3: Screen Layouts with Exact Positioning

### 3.1 Dashboard (HomeScreen)

```
┌────────────────────────────────────────┐
│ SafeArea top padding                    │
├────────────────────────────────────────┤
│ px-4 py-6                               │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ HEADER (mb-6)                    │   │
│ │ "Elephinance" (text-2xl bold)    │   │
│ │ "Your money never forgets"       │   │
│ │                     [Avatar 40px]│   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ BALANCE CARD (p-5, rounded-2xl)  │   │
│ │ bg-primary-500, h-36             │   │
│ │                                  │   │
│ │ "Total Balance" (text-sm)        │   │
│ │ "₹12,450.00" (text-3xl bold)     │   │
│ │                                  │   │
│ │ ┌──────────┐  ┌──────────┐      │   │
│ │ │ Income   │  │ Expenses │      │   │
│ │ │ +₹25,000 │  │ -₹12,550 │      │   │
│ │ └──────────┘  └──────────┘      │   │
│ └──────────────────────────────────┘   │
│                                  mb-6   │
│ ┌──────────────────────────────────┐   │
│ │ QUICK ACTIONS                    │   │
│ │ "Quick Actions" (text-lg bold)   │   │
│ │                                  │   │
│ │ ┌────┐ ┌────┐ ┌────┐ ┌────┐     │   │
│ │ │Add │ │Add │ │Subs│ │Anal│     │   │
│ │ │Exp │ │Inc │ │    │ │    │     │   │
│ │ └────┘ └────┘ └────┘ └────┘     │   │
│ │ h-20, px-4 py-3, rounded-xl      │   │
│ └──────────────────────────────────┘   │
│                                  mb-6   │
│ ┌──────────────────────────────────┐   │
│ │ RECENT TRANSACTIONS (flex-1)     │   │
│ │ "Recent" (text-lg bold)          │   │
│ │                                  │   │
│ │ [TransactionCard h-18]           │   │
│ │ [TransactionCard h-18]           │   │
│ │ [TransactionCard h-18]           │   │
│ │                                  │   │
│ │ or EmptyState with elephant      │   │
│ └──────────────────────────────────┘   │
│                                         │
│                    ┌──────┐            │
│                    │ FAB  │ absolute   │
│                    │ 56px │ bottom-8   │
│                    └──────┘ right-6    │
└────────────────────────────────────────┘
```

### 3.2 Add Expense Screen

```
┌────────────────────────────────────────┐
│ HEADER (h-14)                           │
│ [←Back] "Add Expense"      [Mic Icon]   │
├────────────────────────────────────────┤
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ AMOUNT INPUT (h-32, centered)    │   │
│ │                                  │   │
│ │      ₹ 0.00                      │   │
│ │   (text-5xl bold, primary-500)   │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ MERCHANT INPUT (h-14, mx-4)      │   │
│ │ [🔍] "Merchant name..."          │   │
│ │ Autocomplete dropdown below      │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ CATEGORY PICKER (h-10, mx-4)     │   │
│ │ ← [Food] [Shopping] [Travel] →   │   │
│ │   Horizontal scroll, h-8 chips   │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌─────────────┐ ┌─────────────┐        │
│ │ DATE        │ │ TIME        │        │
│ │ [📅] Today  │ │ [🕐] Now    │        │
│ │ h-12        │ │ h-12        │        │
│ └─────────────┘ └─────────────┘        │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ NOTES (h-14, optional)           │   │
│ │ "Add notes..."                   │   │
│ └──────────────────────────────────┘   │
│                                         │
│ [SPACER flex-1]                         │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ NUMPAD (h-72)                    │   │
│ │ ┌────┬────┬────┐                 │   │
│ │ │ 1  │ 2  │ 3  │  h-18 each      │   │
│ │ ├────┼────┼────┤                 │   │
│ │ │ 4  │ 5  │ 6  │                 │   │
│ │ ├────┼────┼────┤                 │   │
│ │ │ 7  │ 8  │ 9  │                 │   │
│ │ ├────┼────┼────┤                 │   │
│ │ │ .  │ 0  │ ⌫  │                 │   │
│ │ └────┴────┴────┘                 │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ SAVE BUTTON (h-14, mx-4, mb-safe)│   │
│ │ [    Save Expense    ]           │   │
│ │ Primary, full width              │   │
│ └──────────────────────────────────┘   │
└────────────────────────────────────────┘
```

### 3.3 Subscriptions Screen

```
┌────────────────────────────────────────┐
│ HEADER (h-14)                           │
│ "Subscriptions"              [Add Icon] │
├────────────────────────────────────────┤
│ px-4                                    │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ TOTAL CARD (h-20, mb-4)          │   │
│ │ "Monthly Total"        "₹1,299"  │   │
│ │ bg-accent-500/10, rounded-xl     │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ FILTER TABS (h-10, mb-4)         │   │
│ │ [All] [Active] [Paused] [Soon]   │   │
│ │ Horizontal chip scroll           │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ SUBSCRIPTION LIST (flex-1)       │   │
│ │                                  │   │
│ │ "This Week" (caption, mb-2)      │   │
│ │ ┌────────────────────────────┐   │   │
│ │ │ [Logo] Netflix      ₹199/mo│   │   │
│ │ │        Renews in 3 days    │   │   │
│ │ │        [Active]            │   │   │
│ │ └────────────────────────────┘   │   │
│ │ h-20 per card                    │   │
│ │                                  │   │
│ │ "This Month" (caption, mb-2)     │   │
│ │ ┌────────────────────────────┐   │   │
│ │ │ [Logo] Spotify      ₹119/mo│   │   │
│ │ │        Renews Feb 28       │   │   │
│ │ │        [Active]            │   │   │
│ │ └────────────────────────────┘   │   │
│ └──────────────────────────────────┘   │
│                                         │
│                    ┌──────┐            │
│                    │ FAB  │ absolute   │
│                    │ 56px │ bottom-8   │
│                    └──────┘ right-6    │
└────────────────────────────────────────┘
```

### 3.4 Analytics Screen

```
┌────────────────────────────────────────┐
│ HEADER (h-14)                           │
│ "Analytics"                  [Export]   │
├────────────────────────────────────────┤
│ px-4                                    │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ DATE RANGE PICKER (h-12, mb-4)   │   │
│ │ [This Month ▼]    Feb 1 - Feb 19 │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ SUMMARY CARDS (h-20, mb-4)       │   │
│ │ ┌─────────────┐ ┌─────────────┐  │   │
│ │ │ Total Spent │ │ vs Last Mo  │  │   │
│ │ │ ₹12,450     │ │ +15% ↑      │  │   │
│ │ │ (success)   │ │ (warning)   │  │   │
│ │ └─────────────┘ └─────────────┘  │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ PIE CHART (h-56, mb-4)           │   │
│ │ "Spending by Category"           │   │
│ │                                  │   │
│ │         ┌─────────┐              │   │
│ │        ╱    Food   ╲             │   │
│ │       │   Shopping  │            │   │
│ │        ╲  Travel   ╱             │   │
│ │         └─────────┘              │   │
│ │     200px diameter, centered     │   │
│ └──────────────────────────────────┘   │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ CATEGORY BREAKDOWN (flex-1)      │   │
│ │                                  │   │
│ │ [🍔] Food            ₹4,500  32% │   │
│ │ [████████░░░░░░░]                │   │
│ │                                  │   │
│ │ [🛍️] Shopping        ₹3,200  23% │   │
│ │ [██████░░░░░░░░░]                │   │
│ │                                  │   │
│ │ [🚗] Travel          ₹2,100  15% │   │
│ │ [████░░░░░░░░░░░]                │   │
│ │                                  │   │
│ │ h-12 per category row            │   │
│ └──────────────────────────────────┘   │
└────────────────────────────────────────┘
```

### 3.5 Settings Screen

```
┌────────────────────────────────────────┐
│ HEADER (h-14)                           │
│ "Settings"                              │
├────────────────────────────────────────┤
│ px-4                                    │
│                                         │
│ ┌──────────────────────────────────┐   │
│ │ PROFILE SECTION (h-20, mb-6)     │   │
│ │ [Avatar 56px] User Name          │   │
│ │               user@email.com     │   │
│ │               [Edit Profile →]   │   │
│ └──────────────────────────────────┘   │
│                                         │
│ "PREFERENCES" (caption, uppercase)      │
│ ┌──────────────────────────────────┐   │
│ │ [ListItem h-14]                  │   │
│ │ Theme                  [Light ▼] │   │
│ ├──────────────────────────────────┤   │
│ │ Currency               [INR ₹ ▼] │   │
│ ├──────────────────────────────────┤   │
│ │ Notifications          [Toggle]  │   │
│ └──────────────────────────────────┘   │
│                                  mt-6   │
│ "SECURITY" (caption, uppercase)         │
│ ┌──────────────────────────────────┐   │
│ │ Biometric Lock         [Toggle]  │   │
│ ├──────────────────────────────────┤   │
│ │ Cloud Sync             [Toggle]  │   │
│ ├──────────────────────────────────┤   │
│ │ Export Data                  →   │   │
│ └──────────────────────────────────┘   │
│                                  mt-6   │
│ "ABOUT" (caption, uppercase)            │
│ ┌──────────────────────────────────┐   │
│ │ Privacy Policy               →   │   │
│ ├──────────────────────────────────┤   │
│ │ Terms of Service             →   │   │
│ ├──────────────────────────────────┤   │
│ │ Version                  1.0.0   │   │
│ └──────────────────────────────────┘   │
│                                  mt-8   │
│ ┌──────────────────────────────────┐   │
│ │ [Delete Account] danger button   │   │
│ └──────────────────────────────────┘   │
└────────────────────────────────────────┘
```

---

## Phase 4: Service Layer

### 4.1 Service Structure

```
src/services/
├── index.ts                    # Service container & exports
├── ServiceContainer.ts         # Dependency injection container
│
├── database/
│   ├── DatabaseService.ts      # SQLite wrapper
│   ├── migrations/             # Schema migrations
│   │   ├── index.ts
│   │   └── 001_initial.ts
│   ├── repositories/           # Data access layer
│   │   ├── BaseRepository.ts   # Generic CRUD
│   │   ├── ExpenseRepository.ts
│   │   ├── AccountRepository.ts
│   │   ├── SubscriptionRepository.ts
│   │   ├── BillRepository.ts
│   │   ├── LoanRepository.ts
│   │   ├── InvestmentRepository.ts
│   │   ├── BudgetRepository.ts
│   │   ├── GroupRepository.ts
│   │   └── CategoryRepository.ts
│   └── queryBuilder.ts         # Type-safe query builder
│
├── encryption/
│   ├── EncryptionService.ts    # AES-256-GCM encryption for all data
│   ├── KeyDerivation.ts        # PBKDF2 key derivation from password
│   ├── SecureStorage.ts        # Android Keystore wrapper
│   ├── SQLCipherManager.ts     # Database encryption (SQLCipher)
│   └── BiometricAuth.ts        # Biometric authentication
│
├── sync/
│   ├── SyncService.ts          # Sync orchestration
│   ├── SyncQueue.ts            # Offline operation queue
│   ├── ConflictResolver.ts     # Conflict resolution
│   └── CloudAdapter.ts         # Cloudflare Workers API
│
├── ocr/
│   ├── OcrService.ts           # ML Kit integration
│   └── ReceiptParser.ts        # Extract amount/merchant/date
│
├── voice/
│   ├── VoiceService.ts         # Speech-to-text
│   └── NlpParser.ts            # Natural language parsing
│
├── notifications/
│   ├── NotificationService.ts  # Local notifications
│   └── PaymentNotificationListener.ts # Android payment notifs
│
├── auth/
│   ├── AuthService.ts          # Optional account management
│   ├── PasswordValidator.ts    # Password strength validation
│   ├── SessionManager.ts       # Session handling
│   └── TokenStorage.ts         # Secure token storage
│
└── api/
    ├── ApiClient.ts            # HTTP client with interceptors
    ├── CertificatePinning.ts   # SSL certificate pinning
    └── endpoints.ts            # API endpoint definitions
```

### 4.2 Repository Pattern

```typescript
// src/services/database/repositories/BaseRepository.ts
interface IRepository<T, CreateDTO, UpdateDTO> {
  findById(id: string): Promise<T | null>;
  findAll(options?: QueryOptions): Promise<T[]>;
  findWhere(conditions: Partial<T>): Promise<T[]>;
  create(data: CreateDTO): Promise<T>;
  update(id: string, data: UpdateDTO): Promise<T>;
  delete(id: string): Promise<void>;
  count(conditions?: Partial<T>): Promise<number>;
  exists(id: string): Promise<boolean>;
  transaction<R>(fn: (trx: Transaction) => Promise<R>): Promise<R>;
}

// Example: ExpenseRepository
class ExpenseRepository extends BaseRepository<Expense> {
  async findByDateRange(start: string, end: string): Promise<Expense[]>;
  async findByCategory(categoryId: string): Promise<Expense[]>;
  async findByAccount(accountId: string): Promise<Expense[]>;
  async getTotalByCategory(categoryId: string, period: Period): Promise<number>;
  async getMonthlyTotals(year: number): Promise<MonthlyTotal[]>;
}
```

### 4.3 Encryption Service Implementation

```typescript
// src/services/encryption/EncryptionService.ts

interface EncryptionService {
  // Initialization
  initialize(password: string): Promise<void>;
  isInitialized(): boolean;
  lock(): void;

  // Key management
  deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>;
  generateSalt(): Uint8Array;
  generateNonce(): Uint8Array;

  // Data encryption (for cloud sync)
  encrypt(plaintext: string): Promise<EncryptedPayload>;
  decrypt(payload: EncryptedPayload): Promise<string>;

  // File encryption (for receipts/images)
  encryptFile(filePath: string): Promise<string>;
  decryptFile(encryptedPath: string): Promise<string>;

  // Key rotation
  rotateKeys(oldPassword: string, newPassword: string): Promise<void>;

  // Secure deletion
  secureDelete(data: Uint8Array): void;
}

interface EncryptedPayload {
  ciphertext: string;   // Base64 encoded
  nonce: string;        // Base64 encoded
  salt: string;         // Base64 encoded
  version: number;      // For migration
}

// src/services/encryption/SQLCipherManager.ts
interface SQLCipherManager {
  // Database encryption
  openDatabase(dbName: string, encryptionKey: Uint8Array): Promise<SQLiteDatabase>;
  changePassword(oldKey: Uint8Array, newKey: Uint8Array): Promise<void>;
  rekey(newKey: Uint8Array): Promise<void>;

  // Verify encryption
  verifyEncryption(): Promise<boolean>;

  // Export
  exportDecrypted(outputPath: string): Promise<void>; // For user export only
}

// src/services/encryption/SecureStorage.ts
interface SecureStorage {
  // Android Keystore operations
  storeKey(alias: string, key: Uint8Array): Promise<void>;
  retrieveKey(alias: string): Promise<Uint8Array | null>;
  deleteKey(alias: string): Promise<void>;
  keyExists(alias: string): Promise<boolean>;

  // Biometric-protected keys
  storeWithBiometric(alias: string, key: Uint8Array): Promise<void>;
  retrieveWithBiometric(alias: string): Promise<Uint8Array>;

  // Encrypted preferences
  setSecure(key: string, value: string): Promise<void>;
  getSecure(key: string): Promise<string | null>;
  removeSecure(key: string): Promise<void>;
}
```

### 4.4 Authentication Service (Optional Account)

```typescript
// src/services/auth/AuthService.ts

interface AuthService {
  // Account status
  hasAccount(): boolean;
  isLoggedIn(): boolean;
  isEmailVerified(): boolean;

  // Registration
  register(email: string, password: string): Promise<RegisterResult>;
  verifyEmail(token: string): Promise<boolean>;
  resendVerification(): Promise<void>;

  // Login/Logout
  login(email: string, password: string): Promise<LoginResult>;
  logout(): Promise<void>;

  // Password management
  changePassword(oldPassword: string, newPassword: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;

  // Account deletion
  requestAccountDeletion(): Promise<void>;
  confirmAccountDeletion(password: string): Promise<void>;
  cancelAccountDeletion(): Promise<void>;
}

interface RegisterResult {
  success: boolean;
  userId?: string;
  error?: 'EMAIL_EXISTS' | 'WEAK_PASSWORD' | 'INVALID_EMAIL' | 'NETWORK_ERROR';
}

interface LoginResult {
  success: boolean;
  requiresVerification?: boolean;
  error?: 'INVALID_CREDENTIALS' | 'ACCOUNT_LOCKED' | 'NOT_VERIFIED' | 'NETWORK_ERROR';
}

// Password validation (client-side)
interface PasswordValidation {
  validate(password: string): ValidationResult;
}

interface ValidationResult {
  isValid: boolean;
  errors: PasswordError[];
  strength: 'weak' | 'fair' | 'strong' | 'very_strong';
}

type PasswordError =
  | 'TOO_SHORT'        // < 12 chars
  | 'NO_UPPERCASE'
  | 'NO_LOWERCASE'
  | 'NO_NUMBER'
  | 'NO_SPECIAL'
  | 'COMMON_PASSWORD'  // Check against common password list
  | 'CONTAINS_EMAIL';  // Password contains email
```

### 4.5 Service Container (DI)

```typescript
// src/services/ServiceContainer.ts
class ServiceContainer {
  private services: Map<string, any> = new Map();
  private factories: Map<string, () => any> = new Map();

  register<T>(token: string, factory: () => T): void;
  resolve<T>(token: string): T;

  // Singleton accessors
  get database(): DatabaseService;
  get encryption(): EncryptionService;
  get secureStorage(): SecureStorage;
  get auth(): AuthService;
  get sync(): SyncService;
  get ocr(): OcrService;
  get voice(): VoiceService;
  get notifications(): NotificationService;
  get api(): ApiClient;
}

// Global instance
export const container = new ServiceContainer();

// Usage in stores/components
const expenses = await container.database.expenses.findByDateRange(start, end);
```

---

## Phase 5: Global Hooks

### 5.1 Hook Structure

```
src/hooks/
├── index.ts
├── useHydrated.ts              # Wait for store hydration
├── useFeatureEnabled.ts        # Check feature flag
├── useTheme.ts                 # Theme access
├── useExpenses.ts              # Expense data + actions
├── useAccounts.ts              # Account data + actions
├── useSubscriptions.ts         # Subscription data + actions
├── useBudget.ts                # Budget tracking
├── useAnalytics.ts             # Computed analytics
├── useTotalBalance.ts          # Cross-store balance calc
├── useCurrency.ts              # Currency formatting
├── useNotifications.ts         # Notification scheduling
└── useDatabase.ts              # Database service access
```

### 5.2 Key Hook Implementations

```typescript
// useFeatureEnabled - Single source of truth for feature toggles
function useFeatureEnabled(key: FeatureFlagKey): boolean {
  return useFeatureFlagStore(state => state.flags[key]);
}

// useTotalBalance - Cross-store computed value
function useTotalBalance() {
  const accounts = useAccountStore(state => state.accounts);
  const accountIds = useAccountStore(state => state.accountIds);
  const { currency, currencySymbol } = useSettingsStore();

  const total = useMemo(() =>
    accountIds
      .map(id => accounts[id])
      .filter(acc => acc.isActive && acc.includeInTotal)
      .reduce((sum, acc) => {
        if (acc.type === 'credit_card' || acc.type === 'loan') {
          return sum - Math.abs(acc.balance);
        }
        return sum + acc.balance;
      }, 0),
    [accounts, accountIds]
  );

  return {
    amount: total,
    currency,
    formatted: `${currencySymbol}${total.toLocaleString()}`,
  };
}

// useCurrency - Formatting utility
function useCurrency() {
  const { currency, currencySymbol } = useSettingsStore();

  const format = useCallback((amount: number, options?: FormatOptions) => {
    const formatted = amount.toLocaleString('en-IN', {
      minimumFractionDigits: options?.decimals ?? 2,
      maximumFractionDigits: options?.decimals ?? 2,
    });

    if (options?.showSign && amount > 0) {
      return `+${currencySymbol}${formatted}`;
    }
    if (options?.showSign && amount < 0) {
      return `-${currencySymbol}${Math.abs(amount).toLocaleString('en-IN')}`;
    }
    return `${currencySymbol}${formatted}`;
  }, [currencySymbol]);

  return { currency, currencySymbol, format };
}
```

---

## Phase 6: Extended Tailwind Config

Update `tailwind.config.js` with production-ready configuration:

```javascript
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Existing primary/accent colors preserved
        primary: { 50: '#f0fdf4', /* ... */ 500: '#22c55e', /* ... */ 900: '#14532d' },
        accent: { 50: '#fdf4ff', /* ... */ 500: '#d946ef', /* ... */ 900: '#701a75' },
        dark: { bg: '#0f0f0f', card: '#1a1a1a', border: '#2a2a2a' },
        light: { bg: '#ffffff', card: '#f5f5f5', border: '#e5e5e5' },

        // Semantic colors
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
        income: '#22c55e',
        expense: '#ef4444',
      },

      spacing: {
        '0.5': '2px', '1.5': '6px', '2.5': '10px', '3.5': '14px',
        '4.5': '18px', '13': '52px', '15': '60px', '18': '72px', '22': '88px',
      },

      fontSize: {
        'xxs': ['10px', { lineHeight: '14px' }],
        '2xs': ['11px', { lineHeight: '16px' }],
      },

      borderRadius: {
        '4xl': '32px',
      },

      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card-dark': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'fab': '0 4px 12px rgba(34, 197, 94, 0.4)',
        'elevated': '0 4px 16px rgba(0, 0, 0, 0.12)',
      },

      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },

      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
```

---

## Implementation Order & Critical Files

### Week 1: Core Infrastructure
1. `src/types/index.ts` - All type definitions
2. `src/types/models.ts` - Domain entities
3. `src/store/core/types.ts` - Store base types
4. `src/store/core/eventBus.ts` - Cross-store communication
5. `src/store/storage/storageAdapter.ts` - Encryption-ready storage
6. `src/store/middleware/persistMiddleware.ts` - Unified persistence
7. `src/store/core/createStore.ts` - Store factory

### Week 2: State Layer
1. Migrate `src/store/useSettingsStore.ts` to new pattern
2. `src/store/slices/featureFlags/useFeatureFlagStore.ts`
3. `src/store/slices/accounts/useAccountStore.ts`
4. `src/store/slices/expenses/useExpenseStore.ts`
5. `src/store/core/storeRegistry.ts`
6. `src/store/hooks/useHydrated.ts`
7. `src/providers/StoreProvider.tsx`

### Week 3: Theme & Core Components
1. `src/theme/tokens.ts` - Design tokens
2. `src/theme/ThemeContext.tsx` - Theme provider
3. `src/theme/hooks.ts` - Theme hooks
4. `src/components/ui/Button.tsx` - Pattern template
5. `src/components/ui/Text.tsx`
6. `src/components/ui/Input.tsx`
7. `src/components/ui/Card.tsx`
8. Update `tailwind.config.js`

### Week 4: Component Library
1. `src/components/ui/Badge.tsx`
2. `src/components/ui/ListItem.tsx`
3. `src/components/ui/Toggle.tsx`
4. `src/components/ui/BalanceDisplay.tsx`
5. `src/components/shared/Header.tsx`
6. `src/components/shared/FloatingActionButton.tsx`
7. `src/components/shared/EmptyState.tsx`
8. `src/components/expense/TransactionCard.tsx`

### Week 5: Encryption & Security Foundation
1. `src/services/encryption/SecureStorage.ts` - Android Keystore wrapper
2. `src/services/encryption/KeyDerivation.ts` - PBKDF2 implementation
3. `src/services/encryption/EncryptionService.ts` - AES-256-GCM
4. `src/services/encryption/SQLCipherManager.ts` - Database encryption
5. `src/services/encryption/BiometricAuth.ts` - Biometric authentication
6. Configure Android security settings (Manifest, ProGuard, Network Security)

### Week 6: Database & Service Layer
1. `src/services/ServiceContainer.ts`
2. `src/services/database/DatabaseService.ts` - With SQLCipher integration
3. `src/services/database/repositories/BaseRepository.ts`
4. `src/services/database/repositories/ExpenseRepository.ts`
5. `src/services/database/migrations/001_initial.ts`

### Week 7: Remaining Stores & Auth
1. `src/store/slices/subscriptions/useSubscriptionStore.ts`
2. `src/store/slices/bills/useBillStore.ts`
3. `src/store/slices/loans/useLoanStore.ts`
4. `src/store/slices/investments/useInvestmentStore.ts`
5. `src/store/slices/budgets/useBudgetStore.ts`
6. `src/services/auth/AuthService.ts` - Optional account
7. `src/services/auth/PasswordValidator.ts`

### Week 8: Advanced Input Features
1. `src/services/ocr/OcrService.ts` - Receipt scanning
2. `src/services/voice/VoiceService.ts` - Voice input
3. `src/services/notifications/NotificationService.ts` - Local notifications
4. `src/components/expense/Numpad.tsx`
5. `src/components/expense/AmountInput.tsx`
6. `src/components/expense/CategoryPicker.tsx`

### Week 9: Cloud Sync (Optional Feature)
1. `src/services/sync/SyncService.ts` - Sync orchestration
2. `src/services/sync/SyncQueue.ts` - Offline queue
3. `src/services/sync/ConflictResolver.ts` - Conflict handling
4. `src/services/sync/CloudAdapter.ts` - Cloudflare API
5. `src/services/api/ApiClient.ts` - HTTP client
6. `src/services/api/CertificatePinning.ts` - SSL pinning

### Week 10: Screens & Polish
1. Refactor `src/screens/HomeScreen.tsx` with new components
2. Create `src/screens/AddExpenseScreen.tsx`
3. Create `src/screens/SubscriptionsScreen.tsx`
4. Create `src/screens/AnalyticsScreen.tsx`
5. Create `src/screens/SettingsScreen.tsx`
6. Create `src/screens/AuthScreen.tsx` - Optional login/register
7. `src/components/charts/PieChart.tsx`
8. `src/components/mascot/Mascot.tsx`

---

## Verification Plan

### Unit Tests
- Store tests: Actions, selectors, cross-store sync via EventBus
- Repository tests: CRUD operations, queries
- Component tests: Render states, interactions
- Hook tests: Computed values, side effects
- Encryption tests: Encrypt/decrypt cycles, key derivation
- Password validation tests: Strength checking, policy enforcement

### Integration Tests
- Store hydration flow
- Feature flag propagation
- Database transactions with SQLCipher
- Encryption/decryption round-trips
- Biometric authentication flow
- Cloud sync with encryption

### Security Tests
1. **Database encryption verification**
   - Verify SQLCipher database cannot be read without key
   - Test key rotation preserves data
2. **Key storage security**
   - Verify keys stored in Android Keystore
   - Test biometric-protected key access
3. **Network security**
   - Verify certificate pinning blocks MITM
   - Test TLS 1.3 enforcement
4. **App security**
   - Verify FLAG_SECURE prevents screenshots
   - Test auto-lock after timeout
   - Verify clipboard clearing

### E2E Tests (Detox)
1. Add expense → appears in list → balance updates
2. Toggle feature flag → UI updates across screens
3. Theme switch → all components update
4. Add subscription → reminder scheduled
5. Enable biometric → lock screen appears on background
6. Create account → verify email → cloud sync works
7. Export data → decrypt with password → data matches

### Performance Benchmarks
- App launch: < 2 seconds
- Store hydration (with decryption): < 500ms
- List scroll: 60fps
- Expense add (with encryption): < 100ms
- Database encryption overhead: < 20%

### Play Store Compliance
- Privacy policy covering all data handling
- Data safety section accurately filled
- No unnecessary permissions requested
- GDPR/CCPA compliance for account features

---

## Key Design Decisions

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| State Management | Zustand with unified middleware | Simpler than Redux, better DX than Context |
| Cross-Store Sync | EventBus pattern | Decoupled, testable, scalable |
| Persistence | Single storage adapter | Easy to add encryption later |
| Feature Flags | Dedicated store with emit | Ensures all UIs react to toggle |
| Components | Atomic design + NativeWind | Consistent, maintainable, theme-aware |
| Services | Repository pattern + DI | Testable, swappable implementations |
| Database | SQLite with migrations | Reliable, supports complex queries |

---

## Files to Modify

| File | Changes |
|------|---------|
| `App.tsx` | Wrap with StoreProvider, ThemeProvider |
| `tailwind.config.js` | Add semantic colors, spacing, shadows, animations |
| `src/store/useSettingsStore.ts` | Migrate to new store factory pattern |
| `src/screens/HomeScreen.tsx` | Replace inline styles with components |
| `src/navigation/RootNavigator.tsx` | Add missing screens |

---

## Summary

This implementation plan transforms Elephinance from a scaffold into a production-grade Android app with:

1. **Unified State Architecture** - EventBus ensures feature toggles sync everywhere
2. **Component Design System** - Atomic design with theme-aware variants
3. **Repository Pattern** - Clean data access with encryption support
4. **Type Safety** - Full TypeScript coverage throughout
5. **Offline-First** - Local SQLCipher with optional E2E encrypted cloud sync
6. **Zero-Knowledge Security** - User data encrypted locally, server sees only blobs
7. **Privacy by Design** - No tracking, no analytics, no data collection

### Security Highlights

| Feature | Implementation |
|---------|----------------|
| **Database Encryption** | SQLCipher (AES-256-CBC) - all data encrypted at rest |
| **Key Storage** | Android Keystore (hardware-backed) |
| **Cloud Encryption** | AES-256-GCM with PBKDF2-derived keys |
| **Authentication** | Optional, email + password with Argon2id hashing |
| **Biometric Lock** | Android BiometricPrompt (Class 3 biometrics) |
| **Network Security** | TLS 1.3 + Certificate pinning |
| **App Security** | Screenshot prevention, auto-lock, secure clipboard |

### Privacy Highlights

| Feature | Status |
|---------|--------|
| **Account Required** | No - fully functional offline |
| **Data Collection** | None - no analytics, no telemetry |
| **Third-Party SDKs** | Minimal - only essential libraries |
| **Cloud Storage** | Optional - user choice |
| **Data Export** | Full export in JSON/CSV/PDF |
| **Data Deletion** | Complete removal with secure shredding |

The architecture prioritizes:
- **Privacy** - Local-first, user-controlled, no tracking
- **Security** - E2E encryption, hardware-backed keys, zero-knowledge
- **Consistency** - Single sources of truth for state, themes, types
- **Testability** - DI, pure functions, isolated stores
- **Maintainability** - Clear separation of concerns, predictable patterns
