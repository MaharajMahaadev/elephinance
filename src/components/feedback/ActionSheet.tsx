/**
 * ActionSheet Component
 * iOS-style action sheet with options
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
  ScrollView,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type ActionSheetOptionType = 'default' | 'destructive' | 'cancel';

export interface ActionSheetOption {
  /**
   * Option label
   */
  label: string;

  /**
   * Option handler
   */
  onPress: () => void;

  /**
   * Option type
   * @default 'default'
   */
  type?: ActionSheetOptionType;

  /**
   * Left icon
   */
  icon?: React.ReactNode;

  /**
   * Disabled state
   */
  disabled?: boolean;

  /**
   * Description text
   */
  description?: string;
}

export interface ActionSheetProps {
  /**
   * Show action sheet
   */
  visible: boolean;

  /**
   * Close handler
   */
  onClose: () => void;

  /**
   * Sheet title
   */
  title?: string;

  /**
   * Sheet message
   */
  message?: string;

  /**
   * Array of options
   */
  options: ActionSheetOption[];

  /**
   * Cancel button label
   * @default 'Cancel'
   */
  cancelLabel?: string;

  /**
   * Show cancel button
   * @default true
   */
  showCancel?: boolean;

  /**
   * Close on backdrop press
   * @default true
   */
  closeOnBackdrop?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const ActionSheet: React.FC<ActionSheetProps> = ({
  visible,
  onClose,
  title,
  message,
  options,
  cancelLabel = 'Cancel',
  showCancel = true,
  closeOnBackdrop = true,
  style,
}) => {
  const colors = useThemeColors();
  const translateY = useRef(new Animated.Value(300)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          friction: 8,
          tension: 60,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 300,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translateY, backdropOpacity]);

  const handleOptionPress = (option: ActionSheetOption) => {
    if (!option.disabled) {
      option.onPress();
      onClose();
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const getOptionTextColor = (type: ActionSheetOptionType = 'default', disabled?: boolean) => {
    if (disabled) return colors.textMuted;
    switch (type) {
      case 'destructive':
        return colors.error;
      case 'cancel':
        return colors.primary;
      default:
        return colors.text;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable
        style={styles.backdrop}
        onPress={closeOnBackdrop ? onClose : undefined}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.backdropBackground,
            { opacity: backdropOpacity },
          ]}
        />
      </Pressable>

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{ translateY }],
          },
          style,
        ]}
      >
        {/* Options Group */}
        <View style={[styles.optionsGroup, { backgroundColor: colors.card }]}>
          {/* Header */}
          {(title || message) && (
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              {title && (
                <Text
                  variant="caption"
                  color="muted"
                  align="center"
                  weight="semiBold"
                >
                  {title}
                </Text>
              )}
              {message && (
                <Text
                  variant="caption"
                  color="muted"
                  align="center"
                  style={title ? styles.message : undefined}
                >
                  {message}
                </Text>
              )}
            </View>
          )}

          {/* Options */}
          <ScrollView style={styles.optionsList} bounces={false}>
            {options.map((option, index) => (
              <Pressable
                key={index}
                onPress={() => handleOptionPress(option)}
                disabled={option.disabled}
                style={({ pressed }) => [
                  styles.option,
                  index > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                  },
                  pressed && { backgroundColor: colors.secondary },
                  option.disabled && styles.optionDisabled,
                ]}
              >
                {option.icon && (
                  <View style={styles.optionIcon}>{option.icon}</View>
                )}
                <View style={styles.optionTextContainer}>
                  <Text
                    variant="body"
                    align={option.icon ? 'left' : 'center'}
                    style={{ color: getOptionTextColor(option.type, option.disabled) }}
                  >
                    {option.label}
                  </Text>
                  {option.description && (
                    <Text
                      variant="caption"
                      color="muted"
                      align={option.icon ? 'left' : 'center'}
                      style={styles.optionDescription}
                    >
                      {option.description}
                    </Text>
                  )}
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Cancel Button */}
        {showCancel && (
          <Pressable
            onPress={handleCancel}
            style={({ pressed }) => [
              styles.cancelButton,
              { backgroundColor: colors.card },
              pressed && { backgroundColor: colors.secondary },
            ]}
          >
            <Text
              variant="bodyMedium"
              weight="semiBold"
              color="accent"
              align="center"
            >
              {cancelLabel}
            </Text>
          </Pressable>
        )}
      </Animated.View>
    </Modal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    position: 'absolute',
    left: spacing[2],
    right: spacing[2],
    bottom: spacing[6],
  },
  optionsGroup: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  header: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  message: {
    marginTop: spacing[1],
  },
  optionsList: {
    maxHeight: 300,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionIcon: {
    marginRight: spacing[3],
  },
  optionTextContainer: {
    flex: 1,
  },
  optionDescription: {
    marginTop: spacing[0.5],
  },
  cancelButton: {
    marginTop: spacing[2],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.xl,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ActionSheet;
