# Elephinance - Comprehensive Frontend Implementation Plan

## Executive Summary

This plan transforms the existing Elephinance scaffold (strong types, stores, hooks foundation) into a production-ready Android-first finance app with complete UI implementation.

**Current State:** ~35% complete (foundation excellent, UI missing)
**Target:** 100% production-ready frontend

**Bottom Navigation Structure:**
```
[Home] [Expenses] [+] [Subscriptions] [Settings]
```

---

## Table of Contents

1. [Design System Foundation](#phase-1-design-system-foundation)
2. [Core UI Components](#phase-2-core-ui-components)
3. [Form & Input Components](#phase-3-form--input-components)
4. [Feedback & Overlay Components](#phase-4-feedback--overlay-components)
5. [Navigation & Layout System](#phase-5-navigation--layout-system)
6. [Home Screen & Dashboard](#phase-6-home-screen--dashboard)
7. [Expense Management Screens](#phase-7-expense-management-screens)
8. [Subscription Management Screens](#phase-8-subscription-management-screens)
9. [Settings & Profile Screens](#phase-9-settings--profile-screens)
10. [Analytics & Reports](#phase-10-analytics--reports)
11. [Advanced Features](#phase-11-advanced-features)
12. [Polish & Production Readiness](#phase-12-polish--production-readiness)

---

## Phase 1: Design System Foundation

### 1.1 Design Tokens (`src/theme/tokens.ts`)

**Purpose:** Single source of truth for all design values

```
Tokens to define:
├── colors/
│   ├── primitives (raw color values)
│   ├── semantic (success, warning, error, info)
│   ├── surface (background, card, elevated)
│   ├── text (primary, secondary, muted, inverse)
│   ├── border (default, subtle, strong)
│   └── interactive (primary, secondary, destructive)
├── spacing/
│   ├── base: 4px
│   ├── scale: 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64
│   └── semantic: xs(4), sm(8), md(16), lg(24), xl(32), 2xl(48)
├── typography/
│   ├── fontFamily: System default (no custom fonts for performance)
│   ├── fontSize: 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48
│   ├── fontWeight: 400, 500, 600, 700
│   ├── lineHeight: tight(1.2), normal(1.5), relaxed(1.75)
│   └── letterSpacing: tight(-0.5), normal(0), wide(0.5)
├── borderRadius/
│   ├── none: 0, xs: 2, sm: 4, md: 8, lg: 12, xl: 16, 2xl: 24, full: 9999
├── shadows/
│   ├── none, sm, md, lg, xl (elevation system)
│   └── Android-specific elevation values
├── animation/
│   ├── duration: instant(0), fast(150), normal(300), slow(500)
│   ├── easing: linear, easeIn, easeOut, easeInOut, spring
└── breakpoints/
    ├── sm: 320px (small phones)
    ├── md: 375px (standard phones)
    ├── lg: 414px (large phones)
    └── xl: 480px (tablets/landscape)
```

### 1.2 Responsive Utilities (`src/theme/responsive.ts`)

**Purpose:** Handle different Android screen sizes

```typescript
Features:
- useScreenSize() - Returns current screen category
- useResponsiveValue(sm, md, lg, xl) - Pick value by screen size
- useScaledSize(baseSize) - Scale based on screen density
- useSafeAreaInsets() - Handle notches, navigation bars
- useKeyboardHeight() - Keyboard-aware layouts
- isSmallScreen(), isLargeScreen() - Boolean helpers
- wp(percentage), hp(percentage) - Width/height percentage
- normalize(size) - Normalize across densities
```

### 1.3 Theme Context Enhancement (`src/theme/ThemeContext.tsx`)

**Purpose:** Provide theme to entire app

```typescript
Features:
- ThemeProvider component
- useThemeContext() hook
- Automatic StatusBar styling
- System theme change listener
- Theme persistence
- Color scheme detection
```

### 1.4 Extended Tailwind Config

**Update `tailwind.config.js` with:**
```
- All semantic color aliases
- Custom spacing scale
- Custom font sizes
- Shadow utilities for Android elevation
- Safe area utilities
- Animation keyframes
- Container queries for responsive
```

### 1.5 Global Styles (`src/theme/globalStyles.ts`)

**Purpose:** Reusable style compositions

```typescript
Presets:
- container: Safe horizontal padding
- screenPadding: Standard screen edge spacing
- card: Rounded card with shadow
- cardElevated: Higher elevation card
- inputBase: Standard input styling
- buttonBase: Standard button styling
- textStyles: h1, h2, h3, body, caption, label
- listItem: Standard list item height/padding
- divider: Standard divider styling
- iconSizes: sm(16), md(20), lg(24), xl(32)
```

**Files to Create:**
- `src/theme/tokens.ts`
- `src/theme/responsive.ts`
- `src/theme/ThemeContext.tsx`
- `src/theme/globalStyles.ts`
- `src/theme/index.ts` (barrel export)
- Update `tailwind.config.js`

**Verification:**
- [ ] All tokens accessible via hooks
- [ ] Responsive utilities work on different screen sizes
- [ ] Theme switching works correctly
- [ ] No TypeScript errors

---

## Phase 2: Core UI Components

### 2.1 Text Component (`src/components/ui/Text.tsx`)

**Purpose:** Consistent typography across app

```
Variants:
- h1: 32px, bold, tight line height
- h2: 24px, semibold
- h3: 20px, semibold
- h4: 18px, medium
- body: 16px, regular
- bodySmall: 14px, regular
- caption: 12px, regular
- label: 14px, medium, uppercase tracking
- currency: Tabular numbers for alignment

Props:
- variant: string
- color: 'primary' | 'secondary' | 'muted' | 'error' | 'success' | 'inherit'
- weight: 'regular' | 'medium' | 'semibold' | 'bold'
- align: 'left' | 'center' | 'right'
- numberOfLines: number
- selectable: boolean
- children: React.ReactNode
```

### 2.2 Button Component (`src/components/ui/Button.tsx`)

**Purpose:** All interactive buttons

```
Variants:
- primary: Green background, white text
- secondary: Gray background, dark text
- outline: Border only, transparent background
- ghost: No background, text only
- destructive: Red for dangerous actions
- icon: Icon-only circular button

Sizes:
- sm: height 32px, padding 12px, text 14px
- md: height 44px, padding 16px, text 16px (default)
- lg: height 52px, padding 20px, text 18px
- xl: height 60px, padding 24px, text 20px

States:
- default, pressed (active:opacity-90), disabled (opacity-50), loading

Props:
- variant, size
- disabled, loading
- icon, iconPosition ('left' | 'right')
- fullWidth: boolean
- hapticFeedback: boolean
- onPress, onLongPress
```

### 2.3 Card Component (`src/components/ui/Card.tsx`)

**Purpose:** Container for grouped content

```
Variants:
- default: White/dark background, subtle shadow
- elevated: Higher shadow/elevation
- outlined: Border, no shadow
- filled: Colored background
- interactive: Pressable with feedback

Props:
- variant
- padding: 'none' | 'sm' | 'md' | 'lg'
- rounded: 'sm' | 'md' | 'lg' | 'xl'
- onPress (for interactive)
- children
```

### 2.4 Icon Component (`src/components/ui/Icon.tsx`)

**Purpose:** Consistent icon rendering

```
Features:
- Wrapper for icon library (lucide-react-native or similar)
- Automatic theme color
- Size presets: xs(14), sm(18), md(22), lg(28), xl(36)
- Color inheritance from parent
- Accessibility labels

Props:
- name: IconName (typed)
- size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
- color: ThemeColor | string
- strokeWidth: number
```

### 2.5 Avatar Component (`src/components/ui/Avatar.tsx`)

**Purpose:** User/entity representation

```
Types:
- image: URL-based
- initials: Letter-based fallback
- icon: Icon-based

Sizes:
- xs: 24px, sm: 32px, md: 40px, lg: 56px, xl: 72px

Props:
- source: ImageSource | string (initials) | IconName
- size
- rounded: 'sm' | 'md' | 'lg' | 'full'
- badge: BadgeProps (for notification dot)
- backgroundColor: for initials
```

### 2.6 Badge Component (`src/components/ui/Badge.tsx`)

**Purpose:** Status indicators, counts

```
Variants:
- solid: Filled background
- outline: Border only
- soft: Muted background

Colors:
- primary, secondary, success, warning, error, info

Sizes:
- sm: 18px height, md: 22px height, lg: 28px height

Props:
- variant, color, size
- count: number (shows number, 99+)
- dot: boolean (just a dot)
- children: ReactNode (text content)
```

### 2.7 Divider Component (`src/components/ui/Divider.tsx`)

```
Props:
- orientation: 'horizontal' | 'vertical'
- thickness: 'hairline' | 'thin' | 'thick'
- color: ThemeColor
- spacing: number (margin)
- label: string (centered text divider)
```

### 2.8 Spacer Component (`src/components/ui/Spacer.tsx`)

```
Props:
- size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
- direction: 'horizontal' | 'vertical' (default: vertical)
- flex: boolean (takes remaining space)
```

### 2.9 Skeleton Component (`src/components/ui/Skeleton.tsx`)

**Purpose:** Loading placeholders

```
Variants:
- text: Line of text
- circle: Circular (for avatars)
- rect: Rectangle (for cards, images)
- custom: Any shape

Props:
- variant
- width, height
- rounded
- animated: boolean (shimmer effect)
```

### 2.10 Chip Component (`src/components/ui/Chip.tsx`)

**Purpose:** Selectable tags/filters

```
Variants:
- filled: Solid when selected
- outlined: Border always
- soft: Muted colors

Props:
- label: string
- selected: boolean
- onPress
- icon: left icon
- onDelete: show X button
- disabled
- color
```

**Files to Create:**
```
src/components/ui/
├── Text.tsx
├── Button.tsx
├── Card.tsx
├── Icon.tsx
├── Avatar.tsx
├── Badge.tsx
├── Divider.tsx
├── Spacer.tsx
├── Skeleton.tsx
├── Chip.tsx
└── index.ts (barrel export)
```

**Verification:**
- [ ] All components render in light mode
- [ ] All components render in dark mode
- [ ] All variants work correctly
- [ ] All states (pressed, disabled, loading) work
- [ ] Touch targets minimum 44px
- [ ] No clipping or overflow issues

---

## Phase 3: Form & Input Components

### 3.1 TextInput Component (`src/components/form/TextInput.tsx`)

**Purpose:** Text entry fields

```
Variants:
- default: Standard bordered input
- filled: Filled background
- underlined: Bottom border only

States:
- default, focused, error, disabled, readonly

Features:
- Label (floating or static)
- Helper text
- Error message
- Character count
- Clear button
- Left/right icons or actions
- Secure text entry
- Multiline support

Props:
- variant
- label, placeholder
- value, onChangeText
- error: string | boolean
- helperText: string
- maxLength, showCount
- leftIcon, rightIcon
- leftAction, rightAction
- secureTextEntry
- multiline, numberOfLines
- autoCapitalize, autoCorrect, keyboardType
- returnKeyType, onSubmitEditing
- disabled, readonly
- inputRef
```

### 3.2 NumberInput Component (`src/components/form/NumberInput.tsx`)

**Purpose:** Numeric entry with formatting

```
Features:
- Increment/decrement buttons (optional)
- Decimal places control
- Min/max validation
- Formatted display
- Thousands separator

Props:
- value, onChange
- min, max
- step
- decimalPlaces
- allowNegative
- showStepper
- format: 'plain' | 'currency' | 'percentage'
```

### 3.3 CurrencyInput Component (`src/components/form/CurrencyInput.tsx`)

**Purpose:** Money entry

```
Features:
- Currency symbol display
- Indian/international number formatting
- Decimal handling
- Large number support
- Tabular figures for alignment

Props:
- value, onChange
- currency: Currency
- showSymbol
- symbolPosition: 'left' | 'right'
- allowNegative
- maxValue
```

### 3.4 AmountInput Component (`src/components/form/AmountInput.tsx`)

**Purpose:** Large centered amount for expense entry

```
Features:
- Large centered display (48-64px font)
- Animated cursor
- Currency symbol
- Formatted as you type
- Delete animation
- Haptic feedback

Layout:
┌─────────────────────────────┐
│                             │
│        ₹ 1,234.00          │
│           ▌                 │
│                             │
└─────────────────────────────┘
```

### 3.5 SearchInput Component (`src/components/form/SearchInput.tsx`)

```
Features:
- Search icon (left)
- Clear button (right, when has value)
- Cancel button (optional)
- Debounced onChange
- Loading indicator
- Recent searches (optional)

Props:
- value, onChangeText
- onSearch (debounced)
- placeholder
- debounceMs
- showCancel
- onCancel
- loading
```

### 3.6 Select/Dropdown Component (`src/components/form/Select.tsx`)

```
Features:
- Dropdown/bottom sheet picker
- Search within options
- Multi-select support
- Option groups
- Custom option rendering

Props:
- options: SelectOption[]
- value, onChange
- multiple: boolean
- searchable: boolean
- placeholder
- label
- error
- disabled
- renderOption
```

### 3.7 DatePicker Component (`src/components/form/DatePicker.tsx`)

```
Features:
- Calendar modal
- Quick selects (Today, Yesterday, Last week)
- Date range support
- Min/max date constraints
- Format customization
- Native picker fallback

Props:
- value, onChange
- mode: 'date' | 'time' | 'datetime'
- minDate, maxDate
- format
- quickSelects: boolean
```

### 3.8 TimePicker Component (`src/components/form/TimePicker.tsx`)

```
Features:
- Time wheel picker
- 12/24 hour format
- Minute intervals (1, 5, 15, 30)

Props:
- value, onChange
- format: '12h' | '24h'
- minuteInterval
- minTime, maxTime
```

### 3.9 Switch Component (`src/components/form/Switch.tsx`)

```
Features:
- Animated toggle
- Label support
- Disabled state
- Custom colors

Props:
- value, onValueChange
- label
- labelPosition: 'left' | 'right'
- disabled
- size: 'sm' | 'md' | 'lg'
```

### 3.10 Checkbox Component (`src/components/form/Checkbox.tsx`)

```
Features:
- Animated check mark
- Indeterminate state
- Label support
- Group support

Props:
- checked, onChange
- indeterminate
- label
- disabled
- error
```

### 3.11 Radio Component (`src/components/form/Radio.tsx`)

```
Features:
- Radio group context
- Animated selection
- Horizontal/vertical layout

Props (RadioGroup):
- value, onChange
- options: RadioOption[]
- direction: 'horizontal' | 'vertical'
- disabled

Props (Radio):
- value
- label
- disabled
```

### 3.12 Slider Component (`src/components/form/Slider.tsx`)

```
Features:
- Value tooltip
- Step markers
- Range slider (two thumbs)
- Custom thumb/track styling

Props:
- value, onChange
- min, max, step
- showTooltip
- showMarkers
- disabled
```

### 3.13 Numpad Component (`src/components/form/Numpad.tsx`)

**Purpose:** Calculator-style number entry

```
Layout:
┌────┬────┬────┐
│ 1  │ 2  │ 3  │
├────┼────┼────┤
│ 4  │ 5  │ 6  │
├────┼────┼────┤
│ 7  │ 8  │ 9  │
├────┼────┼────┤
│ .  │ 0  │ ⌫  │
└────┴────┴────┘

Features:
- Large touch targets (min 64px)
- Haptic feedback
- Decimal point control
- Backspace with long-press clear
- Animated press states

Props:
- onKeyPress
- onBackspace
- onClear
- allowDecimal
- maxDecimalPlaces
- hapticFeedback
```

### 3.14 FormField Wrapper (`src/components/form/FormField.tsx`)

**Purpose:** Consistent form field layout

```
Features:
- Label positioning
- Required indicator
- Helper/error text
- Consistent spacing

Props:
- label, required
- helperText, error
- children (the actual input)
```

**Files to Create:**
```
src/components/form/
├── TextInput.tsx
├── NumberInput.tsx
├── CurrencyInput.tsx
├── AmountInput.tsx
├── SearchInput.tsx
├── Select.tsx
├── DatePicker.tsx
├── TimePicker.tsx
├── Switch.tsx
├── Checkbox.tsx
├── Radio.tsx
├── Slider.tsx
├── Numpad.tsx
├── FormField.tsx
└── index.ts
```

**Verification:**
- [ ] All inputs work with keyboard
- [ ] All inputs handle edge cases (empty, max length, etc.)
- [ ] Form validation displays correctly
- [ ] Keyboard avoidance works
- [ ] Dark mode styling correct
- [ ] Accessibility labels present

---

## Phase 4: Feedback & Overlay Components

### 4.1 Toast Component (`src/components/feedback/Toast.tsx`)

**Purpose:** Brief notifications

```
Variants:
- success (green, check icon)
- error (red, X icon)
- warning (yellow, alert icon)
- info (blue, info icon)
- default (neutral)

Position:
- top, bottom

Features:
- Auto dismiss
- Swipe to dismiss
- Action button
- Queue system

Props:
- message: string
- variant
- duration: number
- position
- action: { label, onPress }
- onDismiss
```

### 4.2 Toast Provider & Hook (`src/components/feedback/ToastProvider.tsx`)

```typescript
useToast() returns:
- show(message, options)
- success(message)
- error(message)
- warning(message)
- info(message)
- dismiss(id)
- dismissAll()
```

### 4.3 Modal Component (`src/components/feedback/Modal.tsx`)

**Purpose:** Centered overlay dialogs

```
Features:
- Backdrop with blur/dim
- Close on backdrop press (optional)
- Close button
- Header with title
- Footer with actions
- Keyboard avoiding
- Animation (fade + scale)

Props:
- visible, onClose
- title
- closeOnBackdrop
- showCloseButton
- children
- footer: ReactNode
```

### 4.4 BottomSheet Component (`src/components/feedback/BottomSheet.tsx`)

**Purpose:** Bottom slide-up panels

```
Features:
- Drag handle
- Snap points (percentage or fixed)
- Swipe to dismiss
- Keyboard aware
- Scrollable content
- Dynamic height
- Detached mode (floating)

Props:
- visible, onClose
- snapPoints: (string | number)[]
- initialSnap: number
- enableDrag
- enableBackdrop
- detached
- children
```

### 4.5 Dialog Component (`src/components/feedback/Dialog.tsx`)

**Purpose:** Confirmation/alert dialogs

```
Types:
- alert: Single action (OK)
- confirm: Two actions (Cancel, Confirm)
- prompt: With text input
- destructive: Red confirm button

Props:
- visible, onClose
- type
- title, message
- confirmText, cancelText
- onConfirm, onCancel
- destructive: boolean
- input: { placeholder, defaultValue } (for prompt)
```

### 4.6 ActionSheet Component (`src/components/feedback/ActionSheet.tsx`)

**Purpose:** iOS-style action menu

```
Features:
- List of actions
- Cancel button
- Destructive action styling
- Icons support

Props:
- visible, onClose
- title, message
- actions: ActionSheetOption[]
- cancelText
```

### 4.7 Loading Overlay (`src/components/feedback/LoadingOverlay.tsx`)

**Purpose:** Full-screen loading

```
Features:
- Spinner animation
- Optional message
- Backdrop blur
- Prevents interaction

Props:
- visible
- message
- transparent
```

### 4.8 Progress Components

**ProgressBar (`src/components/feedback/ProgressBar.tsx`):**
```
Props:
- value: number (0-100)
- color
- height
- showLabel
- animated
- indeterminate
```

**ProgressCircle (`src/components/feedback/ProgressCircle.tsx`):**
```
Props:
- value: number (0-100)
- size
- strokeWidth
- color
- showValue
- children (center content)
```

### 4.9 Empty State Component (`src/components/feedback/EmptyState.tsx`)

**Purpose:** No data screens

```
Features:
- Illustration/icon
- Title
- Description
- Action button
- Mascot option

Props:
- icon: IconName | ReactNode
- title: string
- description: string
- action: { label, onPress }
- useMascot: boolean
```

### 4.10 Error State Component (`src/components/feedback/ErrorState.tsx`)

```
Props:
- error: Error | string
- title
- description
- onRetry
- showDetails: boolean
```

### 4.11 Snackbar Component (`src/components/feedback/Snackbar.tsx`)

**Purpose:** Persistent notifications with action

```
Features:
- Bottom positioned
- Long duration
- Single action
- Queue system

Props:
- message
- action: { label, onPress }
- duration
- onDismiss
```

**Files to Create:**
```
src/components/feedback/
├── Toast.tsx
├── ToastProvider.tsx
├── Modal.tsx
├── BottomSheet.tsx
├── Dialog.tsx
├── ActionSheet.tsx
├── LoadingOverlay.tsx
├── ProgressBar.tsx
├── ProgressCircle.tsx
├── EmptyState.tsx
├── ErrorState.tsx
├── Snackbar.tsx
└── index.ts
```

**Verification:**
- [ ] Toasts appear and auto-dismiss
- [ ] Modals prevent background interaction
- [ ] BottomSheet drag works smoothly
- [ ] Dialogs handle all action types
- [ ] Loading overlay blocks interaction
- [ ] Progress animations smooth
- [ ] All work in both themes

---

## Phase 5: Navigation & Layout System

### 5.1 Screen Container (`src/components/layout/ScreenContainer.tsx`)

**Purpose:** Base wrapper for all screens

```
Features:
- SafeAreaView handling
- Keyboard avoiding
- Scroll wrapper (optional)
- Background color
- Status bar styling
- Edge-to-edge support

Props:
- scroll: boolean
- keyboardAware: boolean
- edges: ('top' | 'bottom' | 'left' | 'right')[]
- backgroundColor
- statusBarStyle
- children
```

### 5.2 Header Component (`src/components/layout/Header.tsx`)

**Purpose:** Screen headers

```
Variants:
- default: Title centered, back button
- large: Large title (iOS-style)
- search: With search input
- transparent: Overlay on content

Features:
- Back button with custom handler
- Right actions (up to 3)
- Subtitle
- Border/shadow options

Props:
- title, subtitle
- variant
- leftAction: HeaderAction
- rightActions: HeaderAction[]
- showBorder
- transparent
- onBack
```

### 5.3 Bottom Tab Bar (`src/components/layout/BottomTabBar.tsx`)

**Purpose:** Main app navigation

```
Layout:
┌─────────────────────────────────────────┐
│ [Home] [Expenses] [+] [Subs] [Settings] │
└─────────────────────────────────────────┘

Features:
- 5 tabs with center FAB-style add button
- Active state indicators
- Badge support
- Haptic feedback
- Safe area handling
- Theme aware

Tab Items:
1. Home - House icon - Dashboard
2. Expenses - Receipt icon - Transaction list
3. Add (+) - Plus icon (FAB style) - Quick add modal
4. Subscriptions - Repeat icon - Subscriptions list
5. Settings - Gear icon - Settings screen

Props:
- state: NavigationState
- descriptors
- navigation
```

### 5.4 Floating Action Button (`src/components/layout/FAB.tsx`)

```
Variants:
- primary: Large, main action
- secondary: Smaller, secondary
- extended: With label text

Features:
- Shadow/elevation
- Press animation
- Expandable (multiple actions)
- Position: bottom-right (default)

Props:
- icon
- label (for extended)
- onPress
- variant
- position
- expanded: FABAction[]
```

### 5.5 List Components

**ListItem (`src/components/layout/ListItem.tsx`):**
```
Features:
- Left icon/avatar
- Title + subtitle
- Right content (text, icon, switch, chevron)
- Pressable with feedback
- Swipe actions
- Divider option

Props:
- title, subtitle
- leftIcon, leftAvatar
- rightContent
- onPress
- swipeActions: SwipeAction[]
- showDivider
- disabled
```

**ListSection (`src/components/layout/ListSection.tsx`):**
```
Props:
- title
- children (ListItems)
- footer
```

**SectionList wrapper for grouped lists**

### 5.6 Tab Bar (In-Screen) (`src/components/layout/TabBar.tsx`)

**Purpose:** Tab navigation within screens

```
Features:
- Scrollable tabs
- Indicator animation
- Badge support

Props:
- tabs: Tab[]
- activeTab
- onChange
- scrollable
```

### 5.7 Navigation Configuration

**Update `src/navigation/` structure:**

```
src/navigation/
├── RootNavigator.tsx (auth check, main navigator)
├── MainTabNavigator.tsx (bottom tabs)
├── stacks/
│   ├── HomeStack.tsx
│   ├── ExpensesStack.tsx
│   ├── SubscriptionsStack.tsx
│   └── SettingsStack.tsx
├── modals/
│   └── AddExpenseModal.tsx (modal navigator)
├── types.ts (typed navigation)
└── linking.ts (deep linking config)
```

**Navigation Structure:**
```
RootNavigator
├── MainTabNavigator
│   ├── HomeStack
│   │   ├── HomeScreen
│   │   ├── NotificationsScreen
│   │   └── QuickStatsScreen
│   ├── ExpensesStack
│   │   ├── ExpenseListScreen
│   │   ├── ExpenseDetailScreen
│   │   ├── ExpenseFilterScreen
│   │   └── ExpenseSearchScreen
│   ├── SubscriptionsStack
│   │   ├── SubscriptionListScreen
│   │   ├── SubscriptionDetailScreen
│   │   └── AddSubscriptionScreen
│   └── SettingsStack
│       ├── SettingsScreen
│       ├── ProfileScreen
│       ├── PreferencesScreen
│       ├── SecurityScreen
│       ├── DataManagementScreen
│       ├── AboutScreen
│       └── CategoryManagementScreen
├── AddExpenseModal (modal stack)
│   ├── AddExpenseScreen
│   ├── CategorySelectScreen
│   ├── AccountSelectScreen
│   └── VoiceInputScreen
└── AccountsFlow
    ├── AccountsScreen
    ├── AccountDetailScreen
    └── AddAccountScreen
```

**Files to Create:**
```
src/components/layout/
├── ScreenContainer.tsx
├── Header.tsx
├── BottomTabBar.tsx
├── FAB.tsx
├── ListItem.tsx
├── ListSection.tsx
├── TabBar.tsx
└── index.ts

src/navigation/
├── RootNavigator.tsx (update)
├── MainTabNavigator.tsx (new)
├── stacks/ (new directory)
├── types.ts (new)
└── linking.ts (new)
```

**Verification:**
- [ ] Bottom tabs work with all 5 items
- [ ] Center add button opens modal
- [ ] Navigation between screens works
- [ ] Back navigation works correctly
- [ ] Deep linking works
- [ ] Tab state persists correctly
- [ ] Header renders correctly on all screens
- [ ] Safe areas respected on all devices

---

## Phase 6: Home Screen & Dashboard

### 6.1 Home Screen Layout

```
┌────────────────────────────────────────────┐
│ ▼ Status Bar                               │
├────────────────────────────────────────────┤
│ Header: "Elephinance"          [🔔] [👤]   │
├────────────────────────────────────────────┤
│ ScrollView                                 │
│ ┌────────────────────────────────────────┐ │
│ │ BALANCE CARD                           │ │
│ │ Total Balance                          │ │
│ │ ₹ 1,23,456.00                         │ │
│ │ ┌─────────────┐ ┌─────────────┐       │ │
│ │ │ ↑ Income    │ │ ↓ Expenses  │       │ │
│ │ │ ₹45,000     │ │ ₹32,544     │       │ │
│ │ └─────────────┘ └─────────────┘       │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ QUICK ACTIONS                          │ │
│ │ ┌────┐ ┌────┐ ┌────┐ ┌────┐          │ │
│ │ │Add │ │Add │ │Trans│ │Stats│          │ │
│ │ │Exp │ │Inc │ │fer  │ │    │          │ │
│ │ └────┘ └────┘ └────┘ └────┘          │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ BUDGET OVERVIEW                        │ │
│ │ This Month         ₹32,544 / ₹50,000  │ │
│ │ [████████████░░░░░░░░░░░░░] 65%       │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ RECENT TRANSACTIONS          See All → │ │
│ │ ┌────────────────────────────────────┐ │ │
│ │ │ [🍔] Swiggy           -₹450    Today│ │ │
│ │ │ [🛒] Amazon           -₹2,999  Yest │ │ │
│ │ │ [⛽] Petrol            -₹1,200  Feb18│ │ │
│ │ └────────────────────────────────────┘ │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ UPCOMING                     See All → │ │
│ │ [Netflix] Renewal in 3 days    ₹199   │ │
│ │ [Electric] Due in 5 days       ~₹1,500│ │
│ └────────────────────────────────────────┘ │
│                                            │
└────────────────────────────────────────────┘
│ [Home] [Expenses] [+] [Subs] [Settings]   │
└────────────────────────────────────────────┘
```

### 6.2 Dashboard Components

**BalanceCard (`src/components/dashboard/BalanceCard.tsx`):**
```
Features:
- Total balance with currency
- Income/expense breakdown
- Gradient background (primary color)
- Tap to show/hide balance
- Animated number transitions
```

**QuickActionGrid (`src/components/dashboard/QuickActionGrid.tsx`):**
```
Actions:
- Add Expense → AddExpenseModal
- Add Income → AddIncomeScreen
- Transfer → TransferScreen
- Analytics → AnalyticsScreen

Features:
- 4 items in a row
- Icon + label
- Press feedback
```

**BudgetOverviewCard (`src/components/dashboard/BudgetOverviewCard.tsx`):**
```
Features:
- Overall budget progress
- Spent vs total
- Color coding (green → yellow → red)
- Tap for details
```

**RecentTransactionsList (`src/components/dashboard/RecentTransactionsList.tsx`):**
```
Features:
- Last 5 transactions
- Category icon + merchant
- Amount with sign
- Relative date
- "See All" link
- Empty state with mascot
```

**UpcomingCard (`src/components/dashboard/UpcomingCard.tsx`):**
```
Features:
- Upcoming subscriptions (next 7 days)
- Upcoming bills
- Tap for details
```

### 6.3 Mascot Component (`src/components/mascot/Mascot.tsx`)

**Purpose:** Friendly elephant character

```
States:
- happy: Default, smiling
- thinking: For loading states
- sad: For errors/empty states
- excited: For achievements
- sleeping: For inactive states

Sizes:
- sm: 64px, md: 100px, lg: 150px

Features:
- Subtle idle animation
- State transition animations
- Speech bubble option

Props:
- state
- size
- message (speech bubble)
- animated
```

**Files to Create:**
```
src/components/dashboard/
├── BalanceCard.tsx
├── QuickActionGrid.tsx
├── BudgetOverviewCard.tsx
├── RecentTransactionsList.tsx
├── UpcomingCard.tsx
└── index.ts

src/components/mascot/
├── Mascot.tsx
├── MascotAnimations.ts
└── index.ts

src/screens/
├── HomeScreen.tsx (refactor existing)
```

**Verification:**
- [ ] Balance card shows correct totals
- [ ] Quick actions navigate correctly
- [ ] Recent transactions fetch from store
- [ ] Pull to refresh works
- [ ] Empty states display with mascot
- [ ] All cards theme correctly

---

## Phase 7: Expense Management Screens

### 7.1 Add Expense Screen

```
┌────────────────────────────────────────────┐
│ [←] Add Expense                     [🎤]  │
├────────────────────────────────────────────┤
│                                            │
│              ₹ 0.00                        │
│         (tap to enter amount)              │
│                                            │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │ 🔍 Merchant name...                    │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ Category                                   │
│ ← [Food] [Shopping] [Travel] [Bills] →    │
│                                            │
│ ┌─────────────────┐ ┌─────────────────┐   │
│ │ 📅 Today        │ │ 🕐 Now          │   │
│ └─────────────────┘ └─────────────────┘   │
│                                            │
│ Account                                    │
│ [HDFC Savings ▼]                          │
│                                            │
│ Payment Method                             │
│ [UPI] [Card] [Cash] [Bank]                │
│                                            │
│ Notes (optional)                           │
│ ┌────────────────────────────────────────┐ │
│ │ Add a note...                          │ │
│ └────────────────────────────────────────┘ │
│                                            │
├────────────────────────────────────────────┤
│ ┌────┬────┬────┐                          │
│ │ 1  │ 2  │ 3  │                          │
│ ├────┼────┼────┤                          │
│ │ 4  │ 5  │ 6  │                          │
│ ├────┼────┼────┤                          │
│ │ 7  │ 8  │ 9  │                          │
│ ├────┼────┼────┤                          │
│ │ .  │ 0  │ ⌫  │                          │
│ └────┴────┴────┘                          │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │        Save Expense                    │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 7.2 Expense List Screen

```
┌────────────────────────────────────────────┐
│ Expenses                   [🔍] [⚙️Filter] │
├────────────────────────────────────────────┤
│ [This Month ▼]            Total: ₹32,544  │
├────────────────────────────────────────────┤
│ TODAY                                      │
│ ┌────────────────────────────────────────┐ │
│ │ [🍔] Swiggy                    -₹450   │ │
│ │     Food & Dining • UPI        12:30   │ │
│ ├────────────────────────────────────────┤ │
│ │ [☕] Starbucks                 -₹350   │ │
│ │     Food & Dining • Card       10:15   │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ YESTERDAY                                  │
│ ┌────────────────────────────────────────┐ │
│ │ [🛒] Amazon                   -₹2,999  │ │
│ │     Shopping • Card            18:45   │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ FEB 18                                     │
│ ┌────────────────────────────────────────┐ │
│ │ [⛽] Indian Oil               -₹1,200  │ │
│ │     Transport • UPI            14:20   │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ ... (infinite scroll)                      │
└────────────────────────────────────────────┘
│ [Home] [Expenses] [+] [Subs] [Settings]   │
└────────────────────────────────────────────┘
```

### 7.3 Expense Detail Screen

```
┌────────────────────────────────────────────┐
│ [←] Expense                  [✏️] [🗑️]    │
├────────────────────────────────────────────┤
│                                            │
│          [🍔]                              │
│          Swiggy                            │
│                                            │
│         -₹ 450.00                          │
│                                            │
│    Food & Dining • Today, 12:30 PM        │
│                                            │
├────────────────────────────────────────────┤
│ Details                                    │
│ ──────────────────────────────────────    │
│ Account          HDFC Savings             │
│ Payment          UPI                       │
│ Category         Food & Dining            │
│ Date             21 Feb 2026              │
│ Time             12:30 PM                 │
│                                            │
│ Notes                                      │
│ ──────────────────────────────────────    │
│ Lunch order                               │
│                                            │
│ Tags                                       │
│ ──────────────────────────────────────    │
│ [lunch] [work]                            │
│                                            │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │           Duplicate                    │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 7.4 Expense Components

**ExpenseListItem (`src/components/expense/ExpenseListItem.tsx`):**
```
Features:
- Category icon
- Merchant name
- Amount (colored by type)
- Category + payment method
- Time
- Swipe to delete
- Press for detail
```

**ExpenseFilter (`src/components/expense/ExpenseFilter.tsx`):**
```
Filter Options:
- Date range (preset + custom)
- Categories (multi-select)
- Accounts (multi-select)
- Payment methods
- Amount range
- Tags
```

**CategoryPicker (`src/components/expense/CategoryPicker.tsx`):**
```
Features:
- Horizontal scrollable chips
- Selected state
- All categories visible
- Quick tap selection
```

**MerchantAutocomplete (`src/components/expense/MerchantAutocomplete.tsx`):**
```
Features:
- Recent merchants
- Search as you type
- Create new option
- Category suggestion
```

**Files to Create:**
```
src/components/expense/
├── ExpenseListItem.tsx
├── ExpenseList.tsx
├── ExpenseFilter.tsx
├── ExpenseForm.tsx
├── CategoryPicker.tsx
├── MerchantAutocomplete.tsx
├── PaymentMethodPicker.tsx
├── AccountPicker.tsx
└── index.ts

src/screens/expense/
├── AddExpenseScreen.tsx
├── ExpenseListScreen.tsx
├── ExpenseDetailScreen.tsx
├── ExpenseFilterScreen.tsx
├── ExpenseSearchScreen.tsx
└── EditExpenseScreen.tsx
```

**Verification:**
- [ ] Add expense saves to store
- [ ] Expense list shows correct data
- [ ] Filters work correctly
- [ ] Search finds expenses
- [ ] Edit updates correctly
- [ ] Delete removes with confirmation
- [ ] Numpad works correctly
- [ ] Category picker scrolls smoothly

---

## Phase 8: Subscription Management Screens

### 8.1 Subscription List Screen

```
┌────────────────────────────────────────────┐
│ Subscriptions                       [➕]   │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │ Monthly Total              ₹1,299/mo  │ │
│ │ Yearly Total              ₹15,588/yr  │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ [All] [Active] [Paused] [Expiring Soon]   │
├────────────────────────────────────────────┤
│ RENEWING THIS WEEK                         │
│ ┌────────────────────────────────────────┐ │
│ │ [N] Netflix                    ₹199/mo │ │
│ │     Entertainment • Renews in 3 days   │ │
│ │     [Active]                           │ │
│ ├────────────────────────────────────────┤ │
│ │ [Y] YouTube Premium           ₹129/mo  │ │
│ │     Entertainment • Renews in 5 days   │ │
│ │     [Active]                           │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ RENEWING THIS MONTH                        │
│ ┌────────────────────────────────────────┐ │
│ │ [S] Spotify                   ₹119/mo  │ │
│ │     Entertainment • Renews Feb 28      │ │
│ │     [Active]                           │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ PAUSED                                     │
│ ┌────────────────────────────────────────┐ │
│ │ [G] Gym Membership           ₹1,500/mo │ │
│ │     Health • Paused                    │ │
│ │     [Resume]                           │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 8.2 Add Subscription Screen

```
┌────────────────────────────────────────────┐
│ [←] Add Subscription                       │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │ 🔍 Search or enter name...             │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ POPULAR                                    │
│ [Netflix] [Spotify] [Amazon Prime]        │
│ [YouTube] [Disney+] [Swiggy One]          │
│                                            │
├────────────────────────────────────────────┤
│ Name                                       │
│ ┌────────────────────────────────────────┐ │
│ │ Netflix                                │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ Amount                                     │
│ ┌────────────────────────────────────────┐ │
│ │ ₹ 199                                  │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ Billing Cycle                              │
│ [Monthly] [Quarterly] [Yearly]            │
│                                            │
│ Billing Day                                │
│ [15th of each month ▼]                    │
│                                            │
│ Category                                   │
│ [Entertainment ▼]                         │
│                                            │
│ Account                                    │
│ [HDFC Credit Card ▼]                      │
│                                            │
│ Remind Me                                  │
│ [3 days before] [1 day before]            │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │        Save Subscription               │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 8.3 Subscription Components

**SubscriptionCard (`src/components/subscription/SubscriptionCard.tsx`):**
```
Features:
- Service logo/icon
- Name
- Amount + cycle
- Next renewal date
- Status badge
- Swipe actions (pause, cancel)
```

**SubscriptionTotalCard (`src/components/subscription/SubscriptionTotalCard.tsx`):**
```
Features:
- Monthly total
- Yearly projection
- Comparison to last month
```

**PopularSubscriptions (`src/components/subscription/PopularSubscriptions.tsx`):**
```
Features:
- Pre-populated subscription templates
- Logo, name, typical price
- One-tap add
```

**Files to Create:**
```
src/components/subscription/
├── SubscriptionCard.tsx
├── SubscriptionList.tsx
├── SubscriptionTotalCard.tsx
├── SubscriptionForm.tsx
├── PopularSubscriptions.tsx
├── RenewalAlert.tsx
└── index.ts

src/screens/subscription/
├── SubscriptionListScreen.tsx
├── SubscriptionDetailScreen.tsx
├── AddSubscriptionScreen.tsx
└── EditSubscriptionScreen.tsx
```

---

## Phase 9: Settings & Profile Screens

### 9.1 Settings Screen

```
┌────────────────────────────────────────────┐
│ Settings                                   │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │ [👤] User Name                         │ │
│ │     user@email.com           [Edit →]  │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ PREFERENCES                                │
│ ┌────────────────────────────────────────┐ │
│ │ Theme                      [System ▼]  │ │
│ │ Currency                   [INR ₹  ▼]  │ │
│ │ Date Format               [DD/MM/YY ▼] │ │
│ │ Week Starts On            [Monday  ▼]  │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ NOTIFICATIONS                              │
│ ┌────────────────────────────────────────┐ │
│ │ Push Notifications              [🔘]   │ │
│ │ Daily Reminder                  [🔘]   │ │
│ │ Bill Reminders                  [🔘]   │ │
│ │ Subscription Reminders          [🔘]   │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ SECURITY                                   │
│ ┌────────────────────────────────────────┐ │
│ │ Biometric Lock                  [🔘]   │ │
│ │ Auto-Lock                   [5 min ▼]  │ │
│ │ Hide Balance                    [ ]    │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ DATA                                       │
│ ┌────────────────────────────────────────┐ │
│ │ Categories                        [→]  │ │
│ │ Accounts                          [→]  │ │
│ │ Export Data                       [→]  │ │
│ │ Import Data                       [→]  │ │
│ │ Backup & Restore                  [→]  │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ CLOUD SYNC (Optional)                      │
│ ┌────────────────────────────────────────┐ │
│ │ Enable Cloud Sync               [🔘]   │ │
│ │ Last synced: Never                     │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ ABOUT                                      │
│ ┌────────────────────────────────────────┐ │
│ │ Version                        1.0.0   │ │
│ │ Privacy Policy                    [→]  │ │
│ │ Terms of Service                  [→]  │ │
│ │ Open Source Licenses              [→]  │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ ┌────────────────────────────────────────┐ │
│ │        Delete All Data                 │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 9.2 Category Management Screen

```
┌────────────────────────────────────────────┐
│ [←] Categories                      [➕]   │
├────────────────────────────────────────────┤
│ EXPENSE CATEGORIES                         │
│ ┌────────────────────────────────────────┐ │
│ │ [🍔] Food & Dining              [⋮]   │ │
│ │ [🛒] Shopping                   [⋮]   │ │
│ │ [🚗] Transport                  [⋮]   │ │
│ │ [🏠] Home                       [⋮]   │ │
│ │ [💡] Bills & Utilities          [⋮]   │ │
│ │ [🎬] Entertainment              [⋮]   │ │
│ │ [💊] Health                     [⋮]   │ │
│ │ [✈️] Travel                     [⋮]   │ │
│ │ [📚] Education                  [⋮]   │ │
│ │ [💼] Business                   [⋮]   │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ INCOME CATEGORIES                          │
│ ┌────────────────────────────────────────┐ │
│ │ [💰] Salary                     [⋮]   │ │
│ │ [📈] Investments                [⋮]   │ │
│ │ [🎁] Gifts                      [⋮]   │ │
│ │ [💼] Freelance                  [⋮]   │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 9.3 Account Management Screen

```
┌────────────────────────────────────────────┐
│ [←] Accounts                        [➕]   │
├────────────────────────────────────────────┤
│ Total Balance                 ₹1,23,456   │
├────────────────────────────────────────────┤
│ BANK ACCOUNTS                              │
│ ┌────────────────────────────────────────┐ │
│ │ [🏦] HDFC Savings             ₹85,000  │ │
│ │     ****1234                           │ │
│ │ [🏦] ICICI Current            ₹25,000  │ │
│ │     ****5678                           │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ CASH                                       │
│ ┌────────────────────────────────────────┐ │
│ │ [💵] Cash in Hand             ₹3,456   │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ CREDIT CARDS                               │
│ ┌────────────────────────────────────────┐ │
│ │ [💳] HDFC Credit Card        -₹12,000  │ │
│ │     ****9012 • Due: 25th               │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ WALLETS                                    │
│ ┌────────────────────────────────────────┐ │
│ │ [📱] Paytm                      ₹500   │ │
│ │ [📱] PhonePe                    ₹1,500 │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

**Files to Create:**
```
src/screens/settings/
├── SettingsScreen.tsx
├── ProfileScreen.tsx
├── PreferencesScreen.tsx
├── NotificationSettingsScreen.tsx
├── SecuritySettingsScreen.tsx
├── CategoryManagementScreen.tsx
├── AccountManagementScreen.tsx
├── DataManagementScreen.tsx
├── ExportScreen.tsx
├── ImportScreen.tsx
├── AboutScreen.tsx
├── PrivacyPolicyScreen.tsx
└── TermsScreen.tsx
```

---

## Phase 10: Analytics & Reports

### 10.1 Analytics Dashboard

```
┌────────────────────────────────────────────┐
│ Analytics                      [Export 📤] │
├────────────────────────────────────────────┤
│ [This Month ▼]        Feb 1 - Feb 21      │
├────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐   │
│ │ Total Spent     │ │ vs Last Month   │   │
│ │ ₹32,544         │ │ +15% ↑          │   │
│ │ 📉              │ │ ₹28,230         │   │
│ └─────────────────┘ └─────────────────┘   │
├────────────────────────────────────────────┤
│ SPENDING BY CATEGORY                       │
│ ┌────────────────────────────────────────┐ │
│ │         ╭─────────────╮                │ │
│ │       ╱   Food 32%     ╲               │ │
│ │      │  ┌───────────┐   │              │ │
│ │      │  │           │   │              │ │
│ │      │  │  ₹32,544  │   │              │ │
│ │      │  │   total   │   │              │ │
│ │      │  └───────────┘   │              │ │
│ │       ╲  Shopping 23%  ╱               │ │
│ │         ╰─────────────╯                │ │
│ │          Transport 15%                 │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ BREAKDOWN                                  │
│ ┌────────────────────────────────────────┐ │
│ │ [🍔] Food & Dining                     │ │
│ │ ₹10,415 (32%)                          │ │
│ │ [████████████░░░░░░░░░░░░░░░░░░]      │ │
│ ├────────────────────────────────────────┤ │
│ │ [🛒] Shopping                          │ │
│ │ ₹7,485 (23%)                           │ │
│ │ [████████░░░░░░░░░░░░░░░░░░░░░░]      │ │
│ ├────────────────────────────────────────┤ │
│ │ [🚗] Transport                         │ │
│ │ ₹4,882 (15%)                           │ │
│ │ [█████░░░░░░░░░░░░░░░░░░░░░░░░░]      │ │
│ └────────────────────────────────────────┘ │
├────────────────────────────────────────────┤
│ DAILY TREND                                │
│ ┌────────────────────────────────────────┐ │
│ │         📈                             │ │
│ │    ╱╲      ╱╲                          │ │
│ │   ╱  ╲    ╱  ╲    ╱                   │ │
│ │  ╱    ╲  ╱    ╲  ╱                    │ │
│ │ ╱      ╲╱      ╲╱                     │ │
│ │ 1   5   10   15   21                   │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 10.2 Chart Components

**PieChart (`src/components/charts/PieChart.tsx`):**
```
Features:
- Category breakdown
- Center total
- Legend
- Touch to highlight segment
- Animated transitions
```

**BarChart (`src/components/charts/BarChart.tsx`):**
```
Features:
- Daily/weekly/monthly comparison
- Stacked bars
- Labels
- Grid lines
```

**LineChart (`src/components/charts/LineChart.tsx`):**
```
Features:
- Trend visualization
- Touch to show value
- Gradient fill
- Multiple lines
```

**ProgressBar with Categories (`src/components/charts/CategoryProgressBar.tsx`):**
```
Features:
- Category icon + name
- Amount + percentage
- Horizontal progress bar
- Color by category
```

**Files to Create:**
```
src/components/charts/
├── PieChart.tsx
├── BarChart.tsx
├── LineChart.tsx
├── CategoryProgressBar.tsx
├── TrendIndicator.tsx
├── SparkLine.tsx
└── index.ts

src/screens/analytics/
├── AnalyticsScreen.tsx
├── CategoryDetailScreen.tsx
├── TrendReportScreen.tsx
├── ComparisonScreen.tsx
└── ExportReportScreen.tsx
```

---

## Phase 11: Advanced Features

### 11.1 Voice Input Integration

**VoiceInputButton (`src/components/voice/VoiceInputButton.tsx`):**
```
Features:
- Microphone icon
- Listening state animation
- Waveform visualization
- Cancel option
```

**VoiceInputScreen (`src/screens/voice/VoiceInputScreen.tsx`):**
```
Flow:
1. Press to start recording
2. Show waveform while listening
3. Parse: "Spent 450 at Swiggy for lunch"
4. Show parsed result
5. Confirm or edit
```

### 11.2 Receipt Scanner (OCR)

**CameraScannerScreen (`src/screens/scanner/CameraScannerScreen.tsx`):**
```
Features:
- Camera preview
- Capture button
- Gallery picker
- Processing indicator
```

**ReceiptPreviewScreen (`src/screens/scanner/ReceiptPreviewScreen.tsx`):**
```
Features:
- Scanned receipt image
- Extracted fields highlighted
- Edit extracted values
- Confirm to add expense
```

### 11.3 Onboarding Flow

**OnboardingScreen (`src/screens/onboarding/OnboardingScreen.tsx`):**
```
Slides:
1. Welcome + Mascot introduction
2. Track expenses easily
3. Manage subscriptions
4. Privacy-first design
5. Get started

Features:
- Swipeable carousel
- Skip button
- Progress dots
- Animated illustrations
```

**SetupScreen (`src/screens/onboarding/SetupScreen.tsx`):**
```
Steps:
1. Select currency
2. Add first account (optional)
3. Enable notifications (optional)
4. Set up biometric (optional)
```

### 11.4 Additional Screens

**TransferScreen (`src/screens/TransferScreen.tsx`):**
```
Features:
- From account picker
- To account picker
- Amount input
- Date picker
- Transfer between accounts
```

**AddIncomeScreen (`src/screens/income/AddIncomeScreen.tsx`):**
```
Similar to AddExpenseScreen but for income
```

**BillsScreen (`src/screens/bills/BillsScreen.tsx`):**
```
Features:
- Upcoming bills
- Overdue bills
- Bill payment tracking
```

**LoansScreen (`src/screens/loans/LoansScreen.tsx`):**
```
Features:
- Active loans
- EMI tracking
- Amortization schedule
```

**InvestmentsScreen (`src/screens/investments/InvestmentsScreen.tsx`):**
```
Features:
- Portfolio overview
- SIP tracking
- Returns calculation
```

---

## Phase 12: Polish & Production Readiness

### 12.1 Performance Optimization

```
Optimizations:
- [ ] Implement list virtualization (FlashList)
- [ ] Add image caching
- [ ] Lazy load screens
- [ ] Optimize re-renders with memo
- [ ] Use Reanimated for animations
- [ ] Minimize bundle size
- [ ] Enable Hermes engine
- [ ] Profile and fix memory leaks
```

### 12.2 Accessibility

```
A11y Requirements:
- [ ] All touch targets 44px minimum
- [ ] Screen reader labels
- [ ] Sufficient color contrast
- [ ] Focus management
- [ ] Reduced motion support
- [ ] Dynamic font size support
```

### 12.3 Error Handling

```
Error Handling:
- [ ] Global error boundary
- [ ] Network error states
- [ ] Retry mechanisms
- [ ] Offline support
- [ ] Graceful degradation
- [ ] User-friendly error messages
```

### 12.4 Testing

```
Testing Strategy:
- [ ] Unit tests for utilities
- [ ] Unit tests for hooks
- [ ] Component tests
- [ ] Store tests
- [ ] Integration tests
- [ ] E2E tests (Detox)
```

### 12.5 Android-Specific Polish

```
Android Requirements:
- [ ] Material You color extraction (Android 12+)
- [ ] Edge-to-edge display
- [ ] Predictive back gesture
- [ ] Splash screen API
- [ ] Adaptive icons
- [ ] App shortcuts
- [ ] Widget support (future)
```

### 12.6 App Security

```
Security Measures:
- [ ] Screenshot prevention (when locked)
- [ ] Secure clipboard
- [ ] Certificate pinning
- [ ] Obfuscation (ProGuard)
- [ ] Secure storage
- [ ] Session timeout
```

---

## File Structure Summary

```
src/
├── assets/
│   ├── icons/
│   ├── images/
│   └── animations/
├── components/
│   ├── ui/           (10 components)
│   ├── form/         (14 components)
│   ├── feedback/     (12 components)
│   ├── layout/       (7 components)
│   ├── dashboard/    (5 components)
│   ├── expense/      (8 components)
│   ├── subscription/ (6 components)
│   ├── charts/       (6 components)
│   ├── mascot/       (2 components)
│   └── voice/        (2 components)
├── screens/
│   ├── home/         (3 screens)
│   ├── expense/      (6 screens)
│   ├── subscription/ (4 screens)
│   ├── settings/     (13 screens)
│   ├── analytics/    (5 screens)
│   ├── onboarding/   (2 screens)
│   ├── scanner/      (2 screens)
│   ├── voice/        (1 screen)
│   ├── income/       (3 screens)
│   ├── bills/        (3 screens)
│   ├── loans/        (3 screens)
│   └── investments/  (3 screens)
├── navigation/
│   ├── RootNavigator.tsx
│   ├── MainTabNavigator.tsx
│   ├── stacks/
│   ├── types.ts
│   └── linking.ts
├── theme/
│   ├── tokens.ts
│   ├── responsive.ts
│   ├── ThemeContext.tsx
│   ├── globalStyles.ts
│   └── index.ts
├── hooks/            (existing + new)
├── store/            (existing)
├── services/         (to be implemented)
├── types/            (existing)
└── utils/            (to be implemented)
```

---

## Implementation Priority

**High Priority (Phases 1-7):**
1. Design system foundation
2. Core UI components
3. Form components
4. Navigation setup
5. Home screen
6. Add expense flow
7. Expense list & detail

**Medium Priority (Phases 8-10):**
8. Subscription management
9. Settings screens
10. Analytics & charts

**Lower Priority (Phase 11-12):**
11. Voice input
12. OCR scanner
13. Advanced features
14. Polish & optimization

---

## Verification Plan

After each phase:
1. Visual inspection in light/dark modes
2. Test on multiple screen sizes (small phone, large phone)
3. Verify touch targets (44px minimum)
4. Check for overflow/clipping issues
5. Test keyboard behavior
6. Verify store integration
7. Test navigation flows
8. Run TypeScript compiler
9. Manual testing on physical device

---

## Critical Files to Modify/Create First

1. `tailwind.config.js` - Extended design tokens
2. `src/theme/tokens.ts` - Design system foundation
3. `src/components/ui/Button.tsx` - Pattern for all components
4. `src/components/layout/ScreenContainer.tsx` - Base screen wrapper
5. `src/components/layout/BottomTabBar.tsx` - Main navigation
6. `src/navigation/MainTabNavigator.tsx` - Tab setup
7. `src/screens/HomeScreen.tsx` - Refactor with new components
8. `src/screens/expense/AddExpenseScreen.tsx` - Core feature

---

## Success Criteria

- [ ] All 5 bottom tabs functional
- [ ] Add expense flow complete
- [ ] View expenses list with filtering
- [ ] Subscription tracking works
- [ ] Settings all functional
- [ ] Dark/light mode works everywhere
- [ ] No visual glitches on any screen
- [ ] Performance: 60fps scrolling
- [ ] App size under 25MB
- [ ] Works on Android 8+ (API 26+)
