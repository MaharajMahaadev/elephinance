/**
 * AccountTabBar Component
 * Tab navigation between Banks and Credit Cards sections
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import { IconBuildingBank, IconCreditCard } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import type { AccountType } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export type AccountTabType = 'banks' | 'credit_cards';

export interface AccountTabBarProps {
  /** Currently active tab */
  activeTab: AccountTabType;
  /** Callback when tab changes */
  onTabChange: (tab: AccountTabType) => void;
  /** Number of bank accounts */
  bankCount?: number;
  /** Number of credit card accounts */
  creditCardCount?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

/** Account types that belong to "Banks" tab */
export const BANK_ACCOUNT_TYPES: readonly AccountType[] = [
  'savings',
  'current',
  'cash',
  'wallet',
] as const;

/** Account types that belong to "Credit Cards" tab */
export const CREDIT_CARD_ACCOUNT_TYPES: readonly AccountType[] = [
  'credit_card',
] as const;

/**
 * Helper to determine which tab an account type belongs to
 */
export const getTabForAccountType = (type: AccountType): AccountTabType => {
  if (CREDIT_CARD_ACCOUNT_TYPES.includes(type)) {
    return 'credit_cards';
  }
  return 'banks';
};

// =============================================================================
// COMPONENT
// =============================================================================

export const AccountTabBar: React.FC<AccountTabBarProps> = ({
  activeTab,
  onTabChange,
  bankCount = 0,
  creditCardCount = 0,
}) => {
  const colors = useThemeColors();
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabWidthRef = useRef(0);

  // Animate indicator when tab changes
  useEffect(() => {
    const toValue = activeTab === 'banks' ? 0 : 1;
    Animated.spring(slideAnim, {
      toValue,
      useNativeDriver: true,
      friction: 8,
      tension: 60,
    }).start();
  }, [activeTab, slideAnim]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    tabWidthRef.current = width / 2;
  };

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, tabWidthRef.current || 0],
  });

  return (
    <View
      style={[styles.container, { backgroundColor: colors.backgroundSecondary }]}
      onLayout={handleLayout}
    >
      {/* Animated indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: colors.card,
            width: '50%',
            transform: [{ translateX }],
            shadowColor: colors.shadow,
          },
        ]}
      />

      {/* Banks Tab */}
      <Pressable
        style={styles.tab}
        onPress={() => onTabChange('banks')}
        accessibilityRole="tab"
        accessibilityState={{ selected: activeTab === 'banks' }}
        accessibilityLabel={`Banks tab, ${bankCount} accounts`}
      >
        <IconBuildingBank
          size={20}
          color={activeTab === 'banks' ? colors.primary : colors.textMuted}
          strokeWidth={activeTab === 'banks' ? 2 : 1.5}
        />
        <Text
          variant="body"
          weight={activeTab === 'banks' ? 'semiBold' : 'regular'}
          style={{
            color: activeTab === 'banks' ? colors.primary : colors.textMuted,
            marginLeft: spacing[2],
          }}
        >
          Banks
        </Text>
        {bankCount > 0 && (
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: activeTab === 'banks'
                  ? colors.primaryMuted
                  : colors.secondary,
              },
            ]}
          >
            <Text
              variant="caption"
              weight="medium"
              style={{
                color: activeTab === 'banks' ? colors.primary : colors.textMuted,
                fontSize: 10,
              }}
            >
              {bankCount}
            </Text>
          </View>
        )}
      </Pressable>

      {/* Credit Cards Tab */}
      <Pressable
        style={styles.tab}
        onPress={() => onTabChange('credit_cards')}
        accessibilityRole="tab"
        accessibilityState={{ selected: activeTab === 'credit_cards' }}
        accessibilityLabel={`Credit Cards tab, ${creditCardCount} accounts`}
      >
        <IconCreditCard
          size={20}
          color={activeTab === 'credit_cards' ? colors.primary : colors.textMuted}
          strokeWidth={activeTab === 'credit_cards' ? 2 : 1.5}
        />
        <Text
          variant="body"
          weight={activeTab === 'credit_cards' ? 'semiBold' : 'regular'}
          style={{
            color: activeTab === 'credit_cards' ? colors.primary : colors.textMuted,
            marginLeft: spacing[2],
          }}
        >
          Credit Cards
        </Text>
        {creditCardCount > 0 && (
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: activeTab === 'credit_cards'
                  ? colors.primaryMuted
                  : colors.secondary,
              },
            ]}
          >
            <Text
              variant="caption"
              weight="medium"
              style={{
                color: activeTab === 'credit_cards' ? colors.primary : colors.textMuted,
                fontSize: 10,
              }}
            >
              {creditCardCount}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: spacing[4],
    marginVertical: spacing[3],
    padding: spacing[1],
    borderRadius: borderRadius.xl,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: spacing[1],
    left: spacing[1],
    bottom: spacing[1],
    borderRadius: borderRadius.lg,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.lg,
    zIndex: 1,
  },
  countBadge: {
    marginLeft: spacing[2],
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    minWidth: 20,
    alignItems: 'center',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AccountTabBar;
