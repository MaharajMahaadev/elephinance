/**
 * Dialog Component
 * Confirmation and alert dialogs
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button, ButtonVariant } from '../ui/Button';

// =============================================================================
// TYPES
// =============================================================================

export type DialogType = 'alert' | 'confirm' | 'destructive' | 'custom';

export interface DialogAction {
  /**
   * Action label
   */
  label: string;

  /**
   * Action handler
   */
  onPress: () => void;

  /**
   * Button variant
   * @default 'primary'
   */
  variant?: ButtonVariant;

  /**
   * Disabled state
   */
  disabled?: boolean;
}

export interface DialogProps {
  /**
   * Show dialog
   */
  visible: boolean;

  /**
   * Close handler
   */
  onClose: () => void;

  /**
   * Dialog type
   * @default 'alert'
   */
  type?: DialogType;

  /**
   * Dialog title
   */
  title: string;

  /**
   * Dialog message
   */
  message?: string;

  /**
   * Primary action (right button)
   */
  primaryAction?: DialogAction;

  /**
   * Secondary action (left button)
   */
  secondaryAction?: DialogAction;

  /**
   * Custom actions array (overrides primary/secondary)
   */
  actions?: DialogAction[];

  /**
   * Close on backdrop press
   * @default false
   */
  closeOnBackdrop?: boolean;

  /**
   * Icon element
   */
  icon?: React.ReactNode;

  /**
   * Custom content (replaces message)
   */
  children?: React.ReactNode;

  /**
   * Content container style
   */
  contentStyle?: ViewStyle;
}

// =============================================================================
// PRESET CONFIGURATIONS
// =============================================================================

const getPresetActions = (
  type: DialogType,
  onClose: () => void,
  primaryAction?: DialogAction,
  secondaryAction?: DialogAction
): DialogAction[] => {
  switch (type) {
    case 'alert':
      return [
        primaryAction || {
          label: 'OK',
          onPress: onClose,
          variant: 'primary',
        },
      ];

    case 'confirm':
      return [
        secondaryAction || {
          label: 'Cancel',
          onPress: onClose,
          variant: 'ghost',
        },
        primaryAction || {
          label: 'Confirm',
          onPress: onClose,
          variant: 'primary',
        },
      ];

    case 'destructive':
      return [
        secondaryAction || {
          label: 'Cancel',
          onPress: onClose,
          variant: 'ghost',
        },
        primaryAction || {
          label: 'Delete',
          onPress: onClose,
          variant: 'destructive',
        },
      ];

    default:
      return [];
  }
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Dialog: React.FC<DialogProps> = ({
  visible,
  onClose,
  type = 'alert',
  title,
  message,
  primaryAction,
  secondaryAction,
  actions: customActions,
  closeOnBackdrop = false,
  icon,
  children,
  contentStyle,
}) => {
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const actions =
    customActions ||
    getPresetActions(type, onClose, primaryAction, secondaryAction);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 8,
          tension: 60,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={styles.backdrop}
        onPress={closeOnBackdrop ? onClose : undefined}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.backdropBackground,
            { opacity: opacityAnim },
          ]}
        />

        <Pressable onPress={(e) => e.stopPropagation()}>
          <Animated.View
            style={[
              styles.dialog,
              {
                backgroundColor: colors.card,
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
              },
              contentStyle,
            ]}
          >
            {/* Icon */}
            {icon && <View style={styles.iconContainer}>{icon}</View>}

            {/* Title */}
            <Text
              variant="h4"
              weight="semiBold"
              align="center"
              style={styles.title}
            >
              {title}
            </Text>

            {/* Message or Custom Content */}
            {children || (
              message && (
                <Text
                  variant="body"
                  color="secondary"
                  align="center"
                  style={styles.message}
                >
                  {message}
                </Text>
              )
            )}

            {/* Actions */}
            {actions.length > 0 && (
              <View
                style={[
                  styles.actions,
                  actions.length === 1 && styles.actionsSingle,
                ]}
              >
                {actions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.variant || 'primary'}
                    onPress={() => {
                      action.onPress();
                    }}
                    disabled={action.disabled}
                    style={[
                      styles.actionButton,
                      actions.length > 1 && { flex: 1 },
                    ]}
                  >
                    {action.label}
                  </Button>
                ))}
              </View>
            )}
          </Animated.View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  backdropBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  dialog: {
    width: '100%',
    maxWidth: 320,
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  title: {
    marginBottom: spacing[2],
  },
  message: {
    marginBottom: spacing[4],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
  actionsSingle: {
    justifyContent: 'center',
  },
  actionButton: {
    minWidth: 80,
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const AlertDialog: React.FC<Omit<DialogProps, 'type'>> = (props) => (
  <Dialog type="alert" {...props} />
);

export const ConfirmDialog: React.FC<Omit<DialogProps, 'type'>> = (props) => (
  <Dialog type="confirm" {...props} />
);

export const DestructiveDialog: React.FC<Omit<DialogProps, 'type'>> = (props) => (
  <Dialog type="destructive" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Dialog;
