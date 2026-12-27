/**
 * Header Component
 * Screen header with navigation and actions
 */

import React, { useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { IconChevronLeft, IconMenu2 } from '@tabler/icons-react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export interface HeaderAction {
  /**
   * Icon component
   */
  icon: IconComponent;

  /**
   * Press handler
   */
  onPress: () => void;

  /**
   * Accessibility label
   */
  accessibilityLabel?: string;

  /**
   * Disabled state
   */
  disabled?: boolean;
}

export interface HeaderProps {
  /**
   * Header title
   */
  title: string;

  /**
   * Subtitle
   */
  subtitle?: string;

  /**
   * Show back button
   * @default true (if onBack is provided or can go back)
   */
  showBack?: boolean;

  /**
   * Custom back handler
   */
  onBack?: () => void;

  /**
   * Right actions
   */
  rightActions?: HeaderAction[];

  /**
   * Left action (replaces back button)
   */
  leftAction?: HeaderAction;

  /**
   * Show bottom border
   * @default false
   */
  showBorder?: boolean;

  /**
   * Transparent background
   * @default false
   */
  transparent?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Large title variant
   * @default false
   */
  large?: boolean;

  /**
   * Show hamburger menu icon (opens drawer)
   * @default false
   */
  showMenu?: boolean;
}

// =============================================================================
// ACTION BUTTON
// =============================================================================

interface ActionButtonProps {
  action: HeaderAction;
  color: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ action, color }) => {
  const IconComponent = action.icon;

  return (
    <Pressable
      onPress={action.onPress}
      disabled={action.disabled}
      accessibilityLabel={action.accessibilityLabel}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.actionButton,
        pressed && styles.actionButtonPressed,
        action.disabled && styles.actionButtonDisabled,
      ]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <IconComponent size={22} color={color} strokeWidth={1.5} />
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack,
  onBack,
  rightActions = [],
  leftAction,
  showBorder = false,
  transparent = false,
  style,
  large = false,
  showMenu = false,
}) => {
  const colors = useThemeColors();
  const navigation = useNavigation();

  // Determine if we should show back button
  const canGoBack = navigation.canGoBack();
  const shouldShowBack = showBack ?? (onBack !== undefined || canGoBack);

  // Handle back press
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (canGoBack) {
      navigation.goBack();
    }
  }, [onBack, canGoBack, navigation]);

  // Handle menu press (open drawer)
  const handleMenuPress = useCallback(() => {
    navigation.dispatch(DrawerActions.openDrawer());
  }, [navigation]);

  if (large) {
    return (
      <View
        style={[
          styles.containerLarge,
          !transparent && { backgroundColor: colors.background },
          showBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
          style,
        ]}
      >
        {/* Top row with back and actions */}
        <View style={styles.topRow}>
          {/* Left side */}
          <View style={styles.leftSection}>
            {leftAction ? (
              <ActionButton action={leftAction} color={colors.text} />
            ) : showMenu ? (
              <Pressable
                onPress={handleMenuPress}
                accessibilityLabel="Open menu"
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.actionButtonPressed,
                ]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <IconMenu2 size={24} color={colors.text} strokeWidth={1.5} />
              </Pressable>
            ) : shouldShowBack ? (
              <Pressable
                onPress={handleBack}
                accessibilityLabel="Go back"
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.actionButtonPressed,
                ]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <IconChevronLeft size={24} color={colors.text} strokeWidth={1.5} />
              </Pressable>
            ) : (
              <View style={styles.placeholder} />
            )}
          </View>

          {/* Right side */}
          <View style={styles.rightSection}>
            {rightActions.map((action, index) => (
              <ActionButton key={index} action={action} color={colors.text} />
            ))}
          </View>
        </View>

        {/* Large title */}
        <View style={styles.largeTitleContainer}>
          <Text variant="h2" weight="bold">
            {title}
          </Text>
          {subtitle && (
            <Text variant="body" color="muted">
              {subtitle}
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        !transparent && { backgroundColor: colors.background },
        showBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
        style,
      ]}
    >
      {/* Left side */}
      <View style={styles.leftSection}>
        {leftAction ? (
          <ActionButton action={leftAction} color={colors.text} />
        ) : showMenu ? (
          <Pressable
            onPress={handleMenuPress}
            accessibilityLabel="Open menu"
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.actionButtonPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <IconMenu2 size={24} color={colors.text} strokeWidth={1.5} />
          </Pressable>
        ) : shouldShowBack ? (
          <Pressable
            onPress={handleBack}
            accessibilityLabel="Go back"
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.actionButtonPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <IconChevronLeft size={24} color={colors.text} strokeWidth={1.5} />
          </Pressable>
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>

      {/* Center - Title */}
      <View style={styles.centerSection}>
        <Text variant="body" weight="semiBold" numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="caption" color="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right side */}
      <View style={styles.rightSection}>
        {rightActions.map((action, index) => (
          <ActionButton key={index} action={action} color={colors.text} />
        ))}
        {rightActions.length === 0 && <View style={styles.placeholder} />}
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: spacing[2],
  },
  containerLarge: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    marginHorizontal: -spacing[2],
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44,
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[2],
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 44,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
  },
  actionButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
  },
  actionButtonPressed: {
    opacity: 0.7,
  },
  actionButtonDisabled: {
    opacity: 0.4,
  },
  placeholder: {
    width: 44,
  },
  largeTitleContainer: {
    paddingTop: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Header;
