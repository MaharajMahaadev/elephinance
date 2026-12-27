/**
 * PopularSubscriptions Component
 * Pre-populated subscription templates for quick add
 */

import React, { useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';
import {
  IconMovie,
  IconBox,
  IconStar,
  IconDeviceTv,
  IconMusic,
  IconCloud,
  IconFolder,
  IconDeviceLaptop,
  IconPizza,
  IconBurger,
  IconMilk,
  IconDeviceGamepad2,
  IconNotes,
  IconBrandGithub,
  IconRobot,
  IconBrain,
  IconBarbell,
  IconYoga,
  IconBook,
  IconNews,
  IconLock,
  IconKey,
  IconSearch,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';
import type { SubscriptionCycle } from '../../types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export interface PopularSubscription {
  /** Subscription name */
  name: string;
  /** Icon component */
  icon: IconComponent;
  /** Typical amount */
  amount: number;
  /** Billing cycle */
  cycle: SubscriptionCycle;
  /** Category ID */
  categoryId: string;
  /** Logo URL (optional) */
  logoUrl?: string;
  /** Website URL */
  websiteUrl?: string;
}

export interface PopularSubscriptionsProps {
  /** Callback when a subscription is selected */
  onSelect: (subscription: PopularSubscription) => void;
  /** Search query for filtering */
  searchQuery?: string;
  /** Show search input */
  showSearch?: boolean;
  /** Search input handler */
  onSearchChange?: (query: string) => void;
  /** Currency symbol */
  currencySymbol?: string;
  /** Maximum items to show (0 = all) */
  maxItems?: number;
  /** Categories to filter by */
  filterCategories?: string[];
}

// =============================================================================
// POPULAR SUBSCRIPTIONS DATA
// =============================================================================

export const POPULAR_SUBSCRIPTIONS: PopularSubscription[] = [
  // Streaming & Entertainment
  { name: 'Netflix', icon: IconMovie, amount: 199, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://netflix.com' },
  { name: 'Amazon Prime', icon: IconBox, amount: 1499, cycle: 'yearly', categoryId: 'entertainment', websiteUrl: 'https://amazon.in/prime' },
  { name: 'Disney+ Hotstar', icon: IconStar, amount: 299, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://hotstar.com' },
  { name: 'YouTube Premium', icon: IconDeviceTv, amount: 129, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://youtube.com/premium' },
  { name: 'JioCinema', icon: IconMovie, amount: 89, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://jiocinema.com' },
  { name: 'SonyLIV', icon: IconDeviceTv, amount: 999, cycle: 'yearly', categoryId: 'entertainment', websiteUrl: 'https://sonyliv.com' },
  { name: 'Zee5', icon: IconDeviceTv, amount: 99, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://zee5.com' },

  // Music
  { name: 'Spotify', icon: IconMusic, amount: 119, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://spotify.com' },
  { name: 'Apple Music', icon: IconMusic, amount: 99, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://apple.com/music' },
  { name: 'Gaana Plus', icon: IconMusic, amount: 99, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://gaana.com' },
  { name: 'JioSaavn', icon: IconMusic, amount: 99, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://jiosaavn.com' },

  // Cloud Storage
  { name: 'Google One', icon: IconCloud, amount: 130, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://one.google.com' },
  { name: 'iCloud+', icon: IconCloud, amount: 75, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://apple.com/icloud' },
  { name: 'Dropbox', icon: IconFolder, amount: 978, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://dropbox.com' },
  { name: 'Microsoft 365', icon: IconDeviceLaptop, amount: 489, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://microsoft.com/microsoft-365' },

  // Food & Delivery
  { name: 'Swiggy One', icon: IconBurger, amount: 149, cycle: 'monthly', categoryId: 'food', websiteUrl: 'https://swiggy.com' },
  { name: 'Zomato Pro', icon: IconPizza, amount: 149, cycle: 'monthly', categoryId: 'food', websiteUrl: 'https://zomato.com' },
  { name: 'BBDaily', icon: IconMilk, amount: 0, cycle: 'monthly', categoryId: 'food', websiteUrl: 'https://bigbasket.com' },

  // Gaming
  { name: 'PlayStation Plus', icon: IconDeviceGamepad2, amount: 499, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://playstation.com' },
  { name: 'Xbox Game Pass', icon: IconDeviceGamepad2, amount: 489, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://xbox.com/gamepass' },
  { name: 'Nintendo Switch Online', icon: IconDeviceGamepad2, amount: 159, cycle: 'monthly', categoryId: 'entertainment', websiteUrl: 'https://nintendo.com' },

  // Productivity
  { name: 'Notion', icon: IconNotes, amount: 0, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://notion.so' },
  { name: 'Evernote', icon: IconNotes, amount: 0, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://evernote.com' },
  { name: 'Todoist', icon: IconNotes, amount: 259, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://todoist.com' },

  // Developer & Tech
  { name: 'GitHub Pro', icon: IconBrandGithub, amount: 330, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://github.com' },
  { name: 'ChatGPT Plus', icon: IconRobot, amount: 1680, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://chat.openai.com' },
  { name: 'Claude Pro', icon: IconBrain, amount: 1680, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://claude.ai' },

  // Health & Fitness
  { name: 'Gym Membership', icon: IconBarbell, amount: 1500, cycle: 'monthly', categoryId: 'health' },
  { name: 'Cult.fit', icon: IconBarbell, amount: 999, cycle: 'monthly', categoryId: 'health', websiteUrl: 'https://cult.fit' },
  { name: 'Headspace', icon: IconYoga, amount: 449, cycle: 'monthly', categoryId: 'health', websiteUrl: 'https://headspace.com' },

  // News & Reading
  { name: 'Kindle Unlimited', icon: IconBook, amount: 169, cycle: 'monthly', categoryId: 'education', websiteUrl: 'https://amazon.in/kindle-unlimited' },
  { name: 'Medium', icon: IconNews, amount: 400, cycle: 'monthly', categoryId: 'education', websiteUrl: 'https://medium.com' },
  { name: 'The Ken', icon: IconNews, amount: 1250, cycle: 'monthly', categoryId: 'education', websiteUrl: 'https://the-ken.com' },

  // VPN & Security
  { name: 'NordVPN', icon: IconLock, amount: 299, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://nordvpn.com' },
  { name: 'ExpressVPN', icon: IconLock, amount: 699, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://expressvpn.com' },
  { name: '1Password', icon: IconKey, amount: 249, cycle: 'monthly', categoryId: 'utilities', websiteUrl: 'https://1password.com' },
];

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format amount
 */
function formatAmount(amount: number, symbol: string): string {
  if (amount === 0) return 'Free';
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

/**
 * Get cycle label
 */
function getCycleLabel(cycle: SubscriptionCycle): string {
  const labels: Record<SubscriptionCycle, string> = {
    weekly: '/wk',
    monthly: '/mo',
    quarterly: '/qtr',
    yearly: '/yr',
  };
  return labels[cycle];
}

// =============================================================================
// SUBSCRIPTION CHIP
// =============================================================================

interface SubscriptionChipProps {
  subscription: PopularSubscription;
  onPress: () => void;
  currencySymbol: string;
}

const SubscriptionChip: React.FC<SubscriptionChipProps> = ({
  subscription,
  onPress,
  currencySymbol,
}) => {
  const colors = useThemeColors();
  const IconComponent = subscription.icon;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: colors.backgroundSecondary },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={styles.chipIconContainer}>
        <IconComponent size={20} color={colors.primary} strokeWidth={1.5} />
      </View>
      <View style={styles.chipContent}>
        <Text variant="bodySmall" weight="medium" numberOfLines={1}>
          {subscription.name}
        </Text>
        <Text variant="caption" color="muted">
          {formatAmount(subscription.amount, currencySymbol)}
          {subscription.amount > 0 && getCycleLabel(subscription.cycle)}
        </Text>
      </View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const PopularSubscriptions: React.FC<PopularSubscriptionsProps> = ({
  onSelect,
  searchQuery = '',
  showSearch = false,
  onSearchChange,
  currencySymbol = '₹',
  maxItems = 0,
  filterCategories,
}) => {
  const colors = useThemeColors();

  // Filter subscriptions
  const filteredSubscriptions = useMemo(() => {
    let filtered = POPULAR_SUBSCRIPTIONS;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((sub) =>
        sub.name.toLowerCase().includes(query)
      );
    }

    // Filter by categories
    if (filterCategories && filterCategories.length > 0) {
      filtered = filtered.filter((sub) =>
        filterCategories.includes(sub.categoryId)
      );
    }

    // Limit items
    if (maxItems > 0) {
      filtered = filtered.slice(0, maxItems);
    }

    return filtered;
  }, [searchQuery, filterCategories, maxItems]);

  // Group by category
  const groupedSubscriptions = useMemo(() => {
    const groups = new Map<string, PopularSubscription[]>();

    for (const sub of filteredSubscriptions) {
      const existing = groups.get(sub.categoryId) || [];
      groups.set(sub.categoryId, [...existing, sub]);
    }

    return groups;
  }, [filteredSubscriptions]);

  const categoryLabels: Record<string, string> = {
    entertainment: 'Entertainment',
    utilities: 'Utilities & Tools',
    food: 'Food & Delivery',
    health: 'Health & Fitness',
    education: 'Education & Reading',
  };

  const handleSelect = useCallback(
    (subscription: PopularSubscription) => {
      onSelect(subscription);
    },
    [onSelect]
  );

  return (
    <View style={styles.container}>
      {/* Search Input */}
      {showSearch && (
        <View style={[styles.searchContainer, { backgroundColor: colors.backgroundSecondary }]}>
          <IconSearch size={18} color={colors.textMuted} strokeWidth={1.5} />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search subscriptions..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      )}

      {/* Results */}
      {filteredSubscriptions.length === 0 ? (
        <View style={styles.noResults}>
          <Text variant="body" color="muted" align="center">
            No subscriptions found.{'\n'}Try a different search term.
          </Text>
        </View>
      ) : maxItems > 0 ? (
        // Flat list for limited items
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {filteredSubscriptions.map((sub) => (
            <SubscriptionChip
              key={sub.name}
              subscription={sub}
              onPress={() => handleSelect(sub)}
              currencySymbol={currencySymbol}
            />
          ))}
        </ScrollView>
      ) : (
        // Grouped list
        <ScrollView showsVerticalScrollIndicator={false}>
          {Array.from(groupedSubscriptions.entries()).map(([categoryId, subs]) => (
            <View key={categoryId} style={styles.section}>
              <Text
                variant="caption"
                weight="semiBold"
                color="muted"
                style={styles.sectionTitle}
              >
                {(categoryLabels[categoryId] || categoryId).toUpperCase()}
              </Text>
              <View style={styles.chipsGrid}>
                {subs.map((sub) => (
                  <SubscriptionChip
                    key={sub.name}
                    subscription={sub}
                    onPress={() => handleSelect(sub)}
                    currencySymbol={currencySymbol}
                  />
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.lg,
  },
  searchIconContainer: {
    marginRight: spacing[2],
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing[3],
    fontSize: fontSize.md,
  },
  horizontalScroll: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    paddingHorizontal: spacing[4],
    marginBottom: spacing[2],
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2.5],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    minWidth: 140,
  },
  chipIconContainer: {
    width: 28,
    alignItems: 'center',
  },
  chipContent: {
    flex: 1,
  },
  noResults: {
    padding: spacing[8],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PopularSubscriptions;
