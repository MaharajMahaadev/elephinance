/**
 * Toast Component
 * Brief notification messages with auto-dismiss
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
} from 'react-native';
import {
  IconCheck,
  IconX,
  IconAlertTriangle,
  IconInfoCircle,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, ThemeColors } from '../../theme/tokens';
import { Text } from '../ui/Text';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'default';

export type ToastPosition = 'top' | 'bottom';

export interface ToastProps {
  /**
   * Toast message
   */
  message: string;

  /**
   * Toast type/variant
   * @default 'default'
   */
  type?: ToastType;

  /**
   * Duration in milliseconds (0 = no auto-dismiss)
   * @default 3000
   */
  duration?: number;

  /**
   * Position on screen
   * @default 'bottom'
   */
  position?: ToastPosition;

  /**
   * Show toast
   */
  visible: boolean;

  /**
   * Dismiss handler
   */
  onDismiss: () => void;

  /**
   * Action button text
   */
  action?: string;

  /**
   * Action button handler
   */
  onAction?: () => void;

  /**
   * Left icon element
   */
  icon?: React.ReactNode;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// ICON COMPONENTS
// =============================================================================

const getDefaultIcon = (type: ToastType): IconComponent | null => {
  switch (type) {
    case 'success':
      return IconCheck;
    case 'error':
      return IconX;
    case 'warning':
      return IconAlertTriangle;
    case 'info':
      return IconInfoCircle;
    default:
      return null;
  }
};

// =============================================================================
// COLOR MAPPING
// =============================================================================

interface ToastColors {
  background: string;
  text: string;
  icon: string;
}

const getToastColors = (type: ToastType, colors: ThemeColors): ToastColors => {
  switch (type) {
    case 'success':
      return {
        background: colors.success,
        text: colors.textOnPrimary,
        icon: colors.textOnPrimary,
      };
    case 'error':
      return {
        background: colors.error,
        text: colors.textOnPrimary,
        icon: colors.textOnPrimary,
      };
    case 'warning':
      return {
        background: colors.warning,
        text: '#000',
        icon: '#000',
      };
    case 'info':
      return {
        background: colors.info,
        text: colors.textOnPrimary,
        icon: colors.textOnPrimary,
      };
    default:
      return {
        background: colors.card,
        text: colors.text,
        icon: colors.textSecondary,
      };
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'default',
  duration = 3000,
  position = 'bottom',
  visible,
  onDismiss,
  action,
  onAction,
  icon,
  style,
}) => {
  const colors = useThemeColors();
  const toastColors = getToastColors(type, colors);
  const translateY = useRef(new Animated.Value(position === 'top' ? -100 : 100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          friction: 8,
          tension: 60,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto dismiss
      if (duration > 0) {
        const timer = setTimeout(() => {
          onDismiss();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: position === 'top' ? -100 : 100,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, duration, position, translateY, opacity, onDismiss]);

  if (!visible) return null;

  const DefaultIcon = getDefaultIcon(type);
  const hasIcon = icon || DefaultIcon;

  return (
    <Animated.View
      style={[
        styles.container,
        position === 'top' ? styles.positionTop : styles.positionBottom,
        {
          backgroundColor: toastColors.background,
          transform: [{ translateY }],
          opacity,
        },
        style,
      ]}
    >
      <Pressable
        onPress={onDismiss}
        style={styles.content}
      >
        {/* Icon */}
        {hasIcon && (
          <View style={styles.iconContainer}>
            {icon ? (
              icon
            ) : DefaultIcon ? (
              <DefaultIcon size={18} color={toastColors.icon} strokeWidth={2} />
            ) : null}
          </View>
        )}

        {/* Message */}
        <Text
          variant="body"
          style={[styles.message, { color: toastColors.text }]}
          numberOfLines={2}
        >
          {message}
        </Text>

        {/* Action Button */}
        {action && onAction && (
          <Pressable
            onPress={() => {
              onAction();
              onDismiss();
            }}
            style={styles.actionButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              variant="bodyMedium"
              weight="semiBold"
              style={{ color: toastColors.text }}
            >
              {action}
            </Text>
          </Pressable>
        )}
      </Pressable>
    </Animated.View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing[4],
    right: spacing[4],
    borderRadius: borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 9999,
  },
  positionTop: {
    top: spacing[12],
  },
  positionBottom: {
    bottom: spacing[24],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  iconContainer: {
    marginRight: spacing[3],
  },
  message: {
    flex: 1,
  },
  actionButton: {
    marginLeft: spacing[3],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Toast;
