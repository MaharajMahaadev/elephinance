/**
 * Feedback Components Barrel Export
 * Feedback, overlays, and notifications for Elephinance
 */

// =============================================================================
// TOAST
// =============================================================================

export {
  Toast,
  type ToastProps,
  type ToastType,
  type ToastPosition,
} from './Toast';

// =============================================================================
// TOAST PROVIDER
// =============================================================================

export {
  ToastProvider,
  useToast,
  type ToastProviderProps,
  type ToastOptions,
} from './ToastProvider';

// =============================================================================
// MODAL
// =============================================================================

export {
  Modal,
  type ModalProps,
  type ModalSize,
  type ModalPosition,
} from './Modal';

// =============================================================================
// BOTTOM SHEET
// =============================================================================

export {
  BottomSheet,
  type BottomSheetProps,
  type BottomSheetSnapPoint,
} from './BottomSheet';

// =============================================================================
// DIALOG
// =============================================================================

export {
  Dialog,
  AlertDialog,
  ConfirmDialog,
  DestructiveDialog,
  type DialogProps,
  type DialogType,
  type DialogAction,
} from './Dialog';

// =============================================================================
// ACTION SHEET
// =============================================================================

export {
  ActionSheet,
  type ActionSheetProps,
  type ActionSheetOption,
  type ActionSheetOptionType,
} from './ActionSheet';

// =============================================================================
// LOADING OVERLAY
// =============================================================================

export {
  LoadingOverlay,
  FullscreenLoader,
  CardLoader,
  type LoadingOverlayProps,
  type LoadingOverlayVariant,
} from './LoadingOverlay';

// =============================================================================
// PROGRESS BAR
// =============================================================================

export {
  ProgressBar,
  type ProgressBarProps,
  type ProgressBarSize,
  type ProgressBarColor,
} from './ProgressBar';

// =============================================================================
// PROGRESS CIRCLE
// =============================================================================

export {
  ProgressCircle,
  BudgetProgress,
  type ProgressCircleProps,
  type ProgressCircleSize,
  type ProgressCircleColor,
  type BudgetProgressProps,
} from './ProgressCircle';

// =============================================================================
// EMPTY STATE
// =============================================================================

export {
  EmptyState,
  NoExpensesState,
  NoSubscriptionsState,
  NoSearchResultsState,
  type EmptyStateProps,
  type EmptyStateSize,
  type EmptyStateAction,
} from './EmptyState';

// =============================================================================
// ERROR STATE
// =============================================================================

export {
  ErrorState,
  NetworkError,
  ServerError,
  NotFoundError,
  PermissionError,
  type ErrorStateProps,
  type ErrorStateType,
  type ErrorStateSize,
} from './ErrorState';

// =============================================================================
// SNACKBAR
// =============================================================================

export {
  Snackbar,
  UndoSnackbar,
  type SnackbarProps,
  type UndoSnackbarProps,
} from './Snackbar';

// =============================================================================
// DEFAULT EXPORTS (for convenience)
// =============================================================================

export { default as ToastComponent } from './Toast';
export { default as ToastProviderComponent } from './ToastProvider';
export { default as ModalComponent } from './Modal';
export { default as BottomSheetComponent } from './BottomSheet';
export { default as DialogComponent } from './Dialog';
export { default as ActionSheetComponent } from './ActionSheet';
export { default as LoadingOverlayComponent } from './LoadingOverlay';
export { default as ProgressBarComponent } from './ProgressBar';
export { default as ProgressCircleComponent } from './ProgressCircle';
export { default as EmptyStateComponent } from './EmptyState';
export { default as ErrorStateComponent } from './ErrorState';
export { default as SnackbarComponent } from './Snackbar';
