/**
 * EmptyState Component
 * Placeholder for empty content states
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  IconMailOff,
  IconReceipt,
  IconCalendarOff,
  IconSearch,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button, ButtonVariant } from '../ui/Button';

// =============================================================================
// TYPES
// =============================================================================

export type EmptyStateSize = 'sm' | 'md' | 'lg';

export interface EmptyStateAction {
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
}

export interface EmptyStateProps {
  /**
   * Title text
   */
  title: string;

  /**
   * Description text
   */
  description?: string;

  /**
   * Illustration or icon
   */
  illustration?: React.ReactNode;

  /**
   * Primary action button
   */
  action?: EmptyStateAction;

  /**
   * Secondary action button
   */
  secondaryAction?: EmptyStateAction;

  /**
   * Component size
   * @default 'md'
   */
  size?: EmptyStateSize;

  /**
   * Compact mode (less padding)
   * @default false
   */
  compact?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<EmptyStateSize, {
  illustrationSize: number;
  titleVariant: 'h3' | 'h4' | 'bodyMedium';
  descVariant: 'body' | 'bodySmall' | 'caption';
  buttonSize: 'sm' | 'md' | 'lg';
  padding: number;
}> = {
  sm: {
    illustrationSize: 64,
    titleVariant: 'bodyMedium',
    descVariant: 'caption',
    buttonSize: 'sm',
    padding: spacing[4],
  },
  md: {
    illustrationSize: 96,
    titleVariant: 'h4',
    descVariant: 'bodySmall',
    buttonSize: 'md',
    padding: spacing[6],
  },
  lg: {
    illustrationSize: 128,
    titleVariant: 'h3',
    descVariant: 'body',
    buttonSize: 'lg',
    padding: spacing[8],
  },
};

// =============================================================================
// DEFAULT ILLUSTRATIONS
// =============================================================================

const DefaultIllustration: React.FC<{ size: number; type?: string }> = ({ size, type }) => {
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.defaultIllustration,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.backgroundSecondary,
        },
      ]}
    >
      <IconMailOff size={size * 0.4} color={colors.textMuted} strokeWidth={1.5} />
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  illustration,
  action,
  secondaryAction,
  size = 'md',
  compact = false,
  style,
}) => {
  const config = sizeConfig[size];

  return (
    <View
      style={[
        styles.container,
        { padding: compact ? config.padding / 2 : config.padding },
        style,
      ]}
    >
      {/* Illustration */}
      <View style={styles.illustrationContainer}>
        {illustration || (
          <DefaultIllustration size={config.illustrationSize} />
        )}
      </View>

      {/* Title */}
      <Text
        variant={config.titleVariant}
        weight="semiBold"
        align="center"
        style={styles.title}
      >
        {title}
      </Text>

      {/* Description */}
      {description && (
        <Text
          variant={config.descVariant}
          color="muted"
          align="center"
          style={styles.description}
        >
          {description}
        </Text>
      )}

      {/* Actions */}
      {(action || secondaryAction) && (
        <View style={styles.actions}>
          {action && (
            <Button
              variant={action.variant || 'primary'}
              size={config.buttonSize}
              onPress={action.onPress}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant || 'ghost'}
              size={config.buttonSize}
              onPress={secondaryAction.onPress}
              style={action ? styles.secondaryButton : undefined}
            >
              {secondaryAction.label}
            </Button>
          )}
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationContainer: {
    marginBottom: spacing[4],
  },
  defaultIllustration: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginBottom: spacing[2],
  },
  description: {
    marginBottom: spacing[4],
    maxWidth: 280,
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing[2],
  },
  secondaryButton: {
    marginTop: spacing[1],
  },
});

// =============================================================================
// PRESET EMPTY STATES
// =============================================================================

// No Expenses
export const NoExpensesState: React.FC<{
  onAddExpense?: () => void;
  style?: ViewStyle;
}> = ({ onAddExpense, style }) => {
  const colors = useThemeColors();
  return (
    <EmptyState
      title="No expenses yet"
      description="Start tracking your spending by adding your first expense"
      illustration={
        <View style={[styles.defaultIllustration, { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.backgroundSecondary }]}>
          <IconReceipt size={40} color={colors.textMuted} strokeWidth={1.5} />
        </View>
      }
      action={
        onAddExpense
          ? { label: 'Add Expense', onPress: onAddExpense }
          : undefined
      }
      style={style}
    />
  );
};

// No Subscriptions
export const NoSubscriptionsState: React.FC<{
  onAddSubscription?: () => void;
  style?: ViewStyle;
}> = ({ onAddSubscription, style }) => {
  const colors = useThemeColors();
  return (
    <EmptyState
      title="No subscriptions"
      description="Add your recurring subscriptions to track monthly spending"
      illustration={
        <View style={[styles.defaultIllustration, { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.backgroundSecondary }]}>
          <IconCalendarOff size={40} color={colors.textMuted} strokeWidth={1.5} />
        </View>
      }
      action={
        onAddSubscription
          ? { label: 'Add Subscription', onPress: onAddSubscription }
          : undefined
      }
      style={style}
    />
  );
};

// No Search Results
export const NoSearchResultsState: React.FC<{
  query?: string;
  onClearSearch?: () => void;
  style?: ViewStyle;
}> = ({ query, onClearSearch, style }) => {
  const colors = useThemeColors();
  return (
    <EmptyState
      title="No results found"
      description={
        query
          ? `We couldn't find anything matching "${query}"`
          : "Try adjusting your search or filters"
      }
      illustration={
        <View style={[styles.defaultIllustration, { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.backgroundSecondary }]}>
          <IconSearch size={40} color={colors.textMuted} strokeWidth={1.5} />
        </View>
      }
      action={
        onClearSearch
          ? { label: 'Clear Search', onPress: onClearSearch, variant: 'outline' }
          : undefined
      }
      size="sm"
      style={style}
    />
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default EmptyState;
