/**
 * PaymentMethodPicker Component
 * Payment method selection chips/buttons
 */

import React, { useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import {
  IconDeviceMobile,
  IconCash,
  IconCreditCard,
  IconBuildingBank,
  IconWallet,
  IconBolt,
  IconFileText,
  IconRefresh,
  IconBox,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import type { PaymentMethod } from '../../types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export interface PaymentMethodOption {
  /** Payment method value */
  value: PaymentMethod;
  /** Display label */
  label: string;
  /** Icon component */
  icon: IconComponent;
}

export interface PaymentMethodPickerProps {
  /** Selected payment method */
  selected?: PaymentMethod | null;
  /** Selection callback */
  onSelect: (method: PaymentMethod) => void;
  /** Available methods (defaults to common ones) */
  methods?: PaymentMethodOption[];
  /** Layout orientation */
  orientation?: 'horizontal' | 'vertical' | 'grid';
  /** Grid columns (for grid orientation) */
  columns?: number;
  /** Compact mode */
  compact?: boolean;
  /** Container style */
  style?: ViewStyle;
  /** Label above picker */
  label?: string;
  /** Disabled state */
  disabled?: boolean;
}

// =============================================================================
// DEFAULT PAYMENT METHODS
// =============================================================================

export const DEFAULT_PAYMENT_METHODS: PaymentMethodOption[] = [
  { value: 'upi', label: 'UPI', icon: IconDeviceMobile },
  { value: 'cash', label: 'Cash', icon: IconCash },
  { value: 'credit_card', label: 'Credit', icon: IconCreditCard },
  { value: 'debit_card', label: 'Debit', icon: IconCreditCard },
  { value: 'bank_transfer', label: 'Bank', icon: IconBuildingBank },
  { value: 'wallet', label: 'Wallet', icon: IconWallet },
];

export const ALL_PAYMENT_METHODS: PaymentMethodOption[] = [
  { value: 'upi', label: 'UPI', icon: IconDeviceMobile },
  { value: 'cash', label: 'Cash', icon: IconCash },
  { value: 'card', label: 'Card', icon: IconCreditCard },
  { value: 'credit_card', label: 'Credit Card', icon: IconCreditCard },
  { value: 'debit_card', label: 'Debit Card', icon: IconCreditCard },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: IconBuildingBank },
  { value: 'neft', label: 'NEFT', icon: IconBuildingBank },
  { value: 'rtgs', label: 'RTGS', icon: IconBuildingBank },
  { value: 'imps', label: 'IMPS', icon: IconBolt },
  { value: 'wallet', label: 'Wallet', icon: IconWallet },
  { value: 'cheque', label: 'Cheque', icon: IconFileText },
  { value: 'auto_debit', label: 'Auto Debit', icon: IconRefresh },
  { value: 'other', label: 'Other', icon: IconBox },
];

// =============================================================================
// PAYMENT METHOD CHIP
// =============================================================================

interface PaymentMethodChipProps {
  method: PaymentMethodOption;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
  disabled?: boolean;
}

const PaymentMethodChip: React.FC<PaymentMethodChipProps> = ({
  method,
  selected,
  onPress,
  compact = false,
  disabled = false,
}) => {
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const IconComponent = method.icon;

  const handlePressIn = useCallback(() => {
    if (!disabled) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 8,
      }).start();
    }
  }, [scaleAnim, disabled]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }, [scaleAnim]);

  const iconColor = selected ? colors.primary : colors.textMuted;
  const textColor = selected ? colors.primary : colors.text;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
    >
      <Animated.View
        style={[
          styles.chip,
          compact && styles.chipCompact,
          {
            backgroundColor: colors.backgroundSecondary,
            transform: [{ scale: scaleAnim }],
          },
          disabled && styles.disabled,
        ]}
      >
        <IconComponent size={compact ? 14 : 16} color={iconColor} strokeWidth={selected ? 2 : 1.5} />
        <Text
          variant={compact ? 'caption' : 'bodySmall'}
          weight={selected ? 'semiBold' : 'medium'}
          style={{ color: textColor }}
          numberOfLines={1}
        >
          {method.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const PaymentMethodPicker: React.FC<PaymentMethodPickerProps> = ({
  selected,
  onSelect,
  methods = DEFAULT_PAYMENT_METHODS,
  orientation = 'horizontal',
  columns = 3,
  compact = false,
  style,
  label,
  disabled = false,
}) => {
  const colors = useThemeColors();

  const handleSelect = useCallback(
    (method: PaymentMethod) => {
      if (!disabled) {
        onSelect(method);
      }
    },
    [disabled, onSelect]
  );

  const renderChips = () =>
    methods.map((method) => (
      <PaymentMethodChip
        key={method.value}
        method={method}
        selected={selected === method.value}
        onPress={() => handleSelect(method.value)}
        compact={compact}
        disabled={disabled}
      />
    ));

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text
          variant="bodySmall"
          weight="medium"
          color="muted"
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {orientation === 'horizontal' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {renderChips()}
        </ScrollView>
      ) : orientation === 'grid' ? (
        <View style={[styles.grid, { gap: spacing[2] }]}>
          {methods.map((method) => (
            <View
              key={method.value}
              style={{ width: `${100 / columns - 2}%` }}
            >
              <PaymentMethodChip
                method={method}
                selected={selected === method.value}
                onPress={() => handleSelect(method.value)}
                compact={compact}
                disabled={disabled}
              />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.vertical}>
          {renderChips()}
        </View>
      )}
    </View>
  );
};

// =============================================================================
// BUTTON GROUP VARIANT
// =============================================================================

export interface PaymentMethodButtonGroupProps {
  selected?: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
  methods?: PaymentMethodOption[];
  style?: ViewStyle;
  disabled?: boolean;
}

export const PaymentMethodButtonGroup: React.FC<PaymentMethodButtonGroupProps> = ({
  selected,
  onSelect,
  methods = DEFAULT_PAYMENT_METHODS.slice(0, 4), // First 4 by default
  style,
  disabled = false,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.buttonGroup, { borderColor: colors.border }, style]}>
      {methods.map((method, index) => {
        const isSelected = selected === method.value;
        const isFirst = index === 0;
        const isLast = index === methods.length - 1;

        return (
          <Pressable
            key={method.value}
            onPress={() => onSelect(method.value)}
            disabled={disabled}
            style={({ pressed }) => [
              styles.buttonGroupItem,
              {
                backgroundColor: isSelected ? colors.primary : colors.surface,
                borderLeftWidth: isFirst ? 0 : 1,
                borderLeftColor: colors.border,
                borderTopLeftRadius: isFirst ? borderRadius.md : 0,
                borderBottomLeftRadius: isFirst ? borderRadius.md : 0,
                borderTopRightRadius: isLast ? borderRadius.md : 0,
                borderBottomRightRadius: isLast ? borderRadius.md : 0,
              },
              pressed && { opacity: 0.7 },
              disabled && styles.disabled,
            ]}
          >
            <method.icon
              size={18}
              color={isSelected ? '#FFFFFF' : colors.textMuted}
              strokeWidth={1.5}
            />
            <Text
              variant="caption"
              weight={isSelected ? 'semiBold' : 'medium'}
              style={{ color: isSelected ? '#FFFFFF' : colors.text }}
            >
              {method.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing[2],
  },
  label: {
    marginBottom: spacing[2],
    marginLeft: spacing[1],
  },
  scrollContent: {
    paddingHorizontal: spacing[1],
    gap: spacing[2],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2.5],
    borderRadius: borderRadius.full,
    gap: spacing[1.5],
  },
  chipCompact: {
    paddingHorizontal: spacing[2.5],
    paddingVertical: spacing[2],
  },
  disabled: {
    opacity: 0.5,
  },
  // Grid layout
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  // Vertical layout
  vertical: {
    gap: spacing[2],
  },
  // Button group
  buttonGroup: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  buttonGroupItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing[2.5],
    paddingHorizontal: spacing[2],
    gap: spacing[1],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PaymentMethodPicker;
