/**
 * ToastProvider Component
 * Global toast management with queue support
 */

import React, { createContext, useContext, useCallback, useState, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Toast, ToastType, ToastPosition } from './Toast';

// =============================================================================
// TYPES
// =============================================================================

export interface ToastOptions {
  /**
   * Toast message
   */
  message: string;

  /**
   * Toast type
   * @default 'default'
   */
  type?: ToastType;

  /**
   * Duration in milliseconds
   * @default 3000
   */
  duration?: number;

  /**
   * Position on screen
   * @default 'bottom'
   */
  position?: ToastPosition;

  /**
   * Action button text
   */
  action?: string;

  /**
   * Action button handler
   */
  onAction?: () => void;

  /**
   * Custom icon
   */
  icon?: React.ReactNode;
}

interface ToastItem extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  /**
   * Show a toast
   */
  show: (options: ToastOptions | string) => void;

  /**
   * Show a success toast
   */
  success: (message: string, options?: Partial<ToastOptions>) => void;

  /**
   * Show an error toast
   */
  error: (message: string, options?: Partial<ToastOptions>) => void;

  /**
   * Show a warning toast
   */
  warning: (message: string, options?: Partial<ToastOptions>) => void;

  /**
   * Show an info toast
   */
  info: (message: string, options?: Partial<ToastOptions>) => void;

  /**
   * Dismiss current toast
   */
  dismiss: () => void;

  /**
   * Dismiss all toasts
   */
  dismissAll: () => void;
}

// =============================================================================
// CONTEXT
// =============================================================================

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// =============================================================================
// PROVIDER COMPONENT
// =============================================================================

export interface ToastProviderProps {
  /**
   * Children
   */
  children: React.ReactNode;

  /**
   * Maximum number of toasts in queue
   * @default 5
   */
  maxQueue?: number;

  /**
   * Default position
   * @default 'bottom'
   */
  defaultPosition?: ToastPosition;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxQueue = 5,
  defaultPosition = 'bottom',
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [currentToast, setCurrentToast] = useState<ToastItem | null>(null);
  const idCounter = useRef(0);

  const generateId = useCallback(() => {
    idCounter.current += 1;
    return `toast-${idCounter.current}-${Date.now()}`;
  }, []);

  const processQueue = useCallback(() => {
    setToasts((prevToasts) => {
      if (prevToasts.length === 0) {
        setCurrentToast(null);
        return [];
      }

      const [nextToast, ...remaining] = prevToasts;
      setCurrentToast(nextToast);
      return remaining;
    });
  }, []);

  const show = useCallback(
    (options: ToastOptions | string) => {
      const toastOptions: ToastOptions =
        typeof options === 'string' ? { message: options } : options;

      const newToast: ToastItem = {
        id: generateId(),
        type: 'default',
        duration: 3000,
        position: defaultPosition,
        ...toastOptions,
      };

      if (!currentToast) {
        setCurrentToast(newToast);
      } else {
        setToasts((prev) => {
          const updated = [...prev, newToast];
          return updated.slice(-maxQueue);
        });
      }
    },
    [currentToast, generateId, defaultPosition, maxQueue]
  );

  const success = useCallback(
    (message: string, options?: Partial<ToastOptions>) => {
      show({ message, type: 'success', ...options });
    },
    [show]
  );

  const error = useCallback(
    (message: string, options?: Partial<ToastOptions>) => {
      show({ message, type: 'error', ...options });
    },
    [show]
  );

  const warning = useCallback(
    (message: string, options?: Partial<ToastOptions>) => {
      show({ message, type: 'warning', ...options });
    },
    [show]
  );

  const info = useCallback(
    (message: string, options?: Partial<ToastOptions>) => {
      show({ message, type: 'info', ...options });
    },
    [show]
  );

  const dismiss = useCallback(() => {
    setCurrentToast(null);
    // Small delay before showing next toast
    setTimeout(processQueue, 300);
  }, [processQueue]);

  const dismissAll = useCallback(() => {
    setToasts([]);
    setCurrentToast(null);
  }, []);

  const contextValue: ToastContextValue = {
    show,
    success,
    error,
    warning,
    info,
    dismiss,
    dismissAll,
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <View style={styles.toastContainer} pointerEvents="box-none">
        {currentToast && (
          <Toast
            key={currentToast.id}
            message={currentToast.message}
            type={currentToast.type}
            duration={currentToast.duration}
            position={currentToast.position}
            visible={true}
            onDismiss={dismiss}
            action={currentToast.action}
            onAction={currentToast.onAction}
            icon={currentToast.icon}
          />
        )}
      </View>
    </ToastContext.Provider>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  toastContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ToastProvider;
