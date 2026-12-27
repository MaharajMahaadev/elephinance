/**
 * Snackbar Component
 * Bottom notification with undo support
 */

import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
  PanResponder,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface SnackbarProps {
  /**
   * Snackbar message
   */
  message: string;

  /**
   * Show snackbar
   */
  visible: boolean;

  /**
   * Dismiss handler
   */
  onDismiss: () => void;

  /**
   * Duration in milliseconds (0 = no auto-dismiss)
   * @default 4000
   */
  duration?: number;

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
   * Enable swipe to dismiss
   * @default true
   */
  swipeToDismiss?: boolean;

  /**
   * Number of lines for message
   * @default 2
   */
  numberOfLines?: number;

  /**
   * Bottom offset (for bottom navigation)
   * @default 24
   */
  bottomOffset?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const Snackbar: React.FC<SnackbarProps> = ({
  message,
  visible,
  onDismiss,
  duration = 4000,
  action,
  onAction,
  icon,
  swipeToDismiss = true,
  numberOfLines = 2,
  bottomOffset = spacing[24],
  style,
}) => {
  const colors = useThemeColors();
  const translateY = useRef(new Animated.Value(100)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  // Show/hide animation
  useEffect(() => {
    if (visible) {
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
          handleDismiss();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 100,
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
  }, [visible, duration, translateY, opacity]);

  const handleDismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateX.setValue(0);
      onDismiss();
    });
  }, [translateY, translateX, opacity, onDismiss]);

  const handleSwipeDismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 400,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateX.setValue(0);
      onDismiss();
    });
  }, [translateX, opacity, onDismiss]);

  const handleAction = useCallback(() => {
    onAction?.();
    handleDismiss();
  }, [onAction, handleDismiss]);

  // Swipe to dismiss
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => swipeToDismiss,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return swipeToDismiss && Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow swiping right
        if (gestureState.dx > 0) {
          translateX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100 || gestureState.vx > 0.5) {
          handleSwipeDismiss();
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  if (!visible) return null;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          bottom: bottomOffset,
          transform: [{ translateY }, { translateX }],
          opacity,
        },
        style,
      ]}
    >
      {/* Icon */}
      {icon && <View style={styles.iconContainer}>{icon}</View>}

      {/* Message */}
      <Text
        variant="body"
        color="primary"
        numberOfLines={numberOfLines}
        style={styles.message}
      >
        {message}
      </Text>

      {/* Action Button */}
      {action && (
        <Pressable
          onPress={handleAction}
          style={styles.actionButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            variant="bodyMedium"
            weight="semiBold"
            color="accent"
          >
            {action}
          </Text>
        </Pressable>
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 9998,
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
// SNACKBAR WITH UNDO
// =============================================================================

export interface UndoSnackbarProps extends Omit<SnackbarProps, 'action' | 'onAction'> {
  /**
   * Item that was affected
   */
  itemName?: string;

  /**
   * Action type for message
   * @default 'deleted'
   */
  actionType?: 'deleted' | 'archived' | 'moved' | 'updated';

  /**
   * Undo handler
   */
  onUndo: () => void;
}

export const UndoSnackbar: React.FC<UndoSnackbarProps> = ({
  itemName,
  actionType = 'deleted',
  onUndo,
  message: customMessage,
  ...props
}) => {
  const message = customMessage || (
    itemName
      ? `${itemName} ${actionType}`
      : `Item ${actionType}`
  );

  return (
    <Snackbar
      message={message}
      action="Undo"
      onAction={onUndo}
      duration={5000}
      {...props}
    />
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Snackbar;
