/**
 * Sidebar Component
 * Custom drawer content with settings menu items
 * Uses global UI components for consistent styling
 */

import React, { useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  IconPalette,
  IconBuildingBank,
  IconFolder,
  IconBell,
  IconLock,
  IconUpload,
  IconDownload,
  IconCloud,
  IconInfoCircle,
  IconFileText,
  IconClipboardList,
  IconTrash,
  IconChevronRight,
  IconX,
  IconUser,
  IconSettings,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { ListItem } from '../ui/ListItem';
import { Divider } from '../ui/Divider';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useIncomeStore } from '../../store/slices/income/useIncomeStore';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useBillStore } from '../../store/slices/bills/useBillStore';
import { useToast } from '../feedback/ToastProvider';
import type { RootStackParamList } from '../../navigation/types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface MenuItemConfig {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  screen?: keyof RootStackParamList;
  onPress?: () => void;
  danger?: boolean;
}

interface MenuSectionConfig {
  title: string;
  items: MenuItemConfig[];
}

// =============================================================================
// COMPONENT
// =============================================================================

export const Sidebar: React.FC<DrawerContentComponentProps> = ({ navigation: drawerNav }) => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const toast = useToast();

  // Stores
  const { theme, currency, lastSyncAt, cloudSyncEnabled } = useSettingsStore();
  const { reset: resetAccounts } = useAccountStore();
  const { reset: resetExpenses } = useExpenseStore();
  const { reset: resetIncome } = useIncomeStore();
  const { reset: resetSubscriptions } = useSubscriptionStore();
  const { reset: resetBills } = useBillStore();
  const { resetSettings } = useSettingsStore();

  // Theme label
  const themeLabel = theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light';

  // Last sync label
  const lastSyncLabel = lastSyncAt
    ? `Last: ${new Date(lastSyncAt).toLocaleDateString()}`
    : 'Never synced';

  // Navigate and close drawer
  const handleNavigate = useCallback(
    (screen: keyof RootStackParamList) => {
      drawerNav.closeDrawer();
      navigation.navigate(screen as any);
    },
    [drawerNav, navigation]
  );

  // Close drawer
  const handleClose = useCallback(() => {
    drawerNav.closeDrawer();
  }, [drawerNav]);

  // Delete all data handler
  const handleDeleteAllData = useCallback(() => {
    drawerNav.closeDrawer();
    Alert.alert(
      'Delete All Data',
      'This will permanently delete all your expenses, income, subscriptions, bills, accounts, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'All your financial data will be permanently deleted.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Delete All',
                  style: 'destructive',
                  onPress: () => {
                    resetExpenses();
                    resetIncome();
                    resetSubscriptions();
                    resetBills();
                    resetAccounts();
                    resetSettings();
                    toast.success('All data deleted');
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }, [drawerNav, resetExpenses, resetIncome, resetSubscriptions, resetBills, resetAccounts, resetSettings, toast]);

  // Menu configuration
  const menuSections: MenuSectionConfig[] = [
    {
      title: 'Preferences',
      items: [
        {
          icon: IconPalette,
          title: 'Appearance',
          subtitle: `${themeLabel} theme \u2022 ${currency}`,
          screen: 'Appearance' as any,
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          icon: IconBuildingBank,
          title: 'Accounts',
          subtitle: 'Manage your bank accounts',
          screen: 'Accounts',
        },
        {
          icon: IconFolder,
          title: 'Categories',
          subtitle: 'Organize your expenses',
          screen: 'Categories',
        },
      ],
    },
    {
      title: 'Settings',
      items: [
        {
          icon: IconBell,
          title: 'Notifications',
          subtitle: 'Alerts & reminders',
          screen: 'Notifications' as any,
        },
        {
          icon: IconLock,
          title: 'Security',
          subtitle: 'PIN & biometrics',
          screen: 'Security' as any,
        },
      ],
    },
    {
      title: 'Backup & Sync',
      items: [
        {
          icon: IconUpload,
          title: 'Export Data',
          subtitle: 'Download your data',
          screen: 'DataManagement' as any,
        },
        {
          icon: IconDownload,
          title: 'Import Data',
          subtitle: 'Restore from backup',
          screen: 'DataManagement' as any,
        },
        {
          icon: IconCloud,
          title: 'Cloud Sync',
          subtitle: cloudSyncEnabled ? lastSyncLabel : 'Disabled',
          screen: 'DataManagement' as any,
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: IconInfoCircle,
          title: 'About Elephinance',
          subtitle: 'Version 1.0.0',
          screen: 'About' as any,
        },
        {
          icon: IconFileText,
          title: 'Privacy Policy',
          screen: 'PrivacyPolicy' as any,
        },
        {
          icon: IconClipboardList,
          title: 'Terms of Service',
          screen: 'TermsOfService' as any,
        },
      ],
    },
  ];

  // Render menu item using ListItem
  const renderMenuItem = (item: MenuItemConfig, index: number, isLast: boolean) => {
    const Icon = item.icon;
    const iconColor = item.danger ? colors.error : colors.primary;

    return (
      <ListItem
        key={`${item.title}-${index}`}
        leading={
          <View style={[styles.iconContainer, { backgroundColor: item.danger ? colors.errorMuted : colors.primaryMuted }]}>
            <Icon size={18} color={iconColor} strokeWidth={1.5} />
          </View>
        }
        title={item.title}
        subtitle={item.subtitle}
        trailing={
          !item.danger && (
            <IconChevronRight size={16} color={colors.textMuted} strokeWidth={1.5} />
          )
        }
        onPress={() => {
          if (item.onPress) {
            item.onPress();
          } else if (item.screen) {
            handleNavigate(item.screen);
          }
        }}
        size="sm"
        showSeparator={!isLast}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <Pressable
          onPress={() => handleNavigate('Profile' as any)}
          android_ripple={{ color: colors.primaryMuted }}
          style={({ pressed }) => [
            styles.profileRow,
            pressed && { opacity: 0.7 },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <IconUser size={22} color="#FFFFFF" strokeWidth={1.5} />
          </View>
          <View style={styles.profileInfo}>
            <Text variant="body" weight="semiBold" numberOfLines={1}>
              Guest User
            </Text>
            <Text variant="caption" color="muted" numberOfLines={1}>
              Tap to set up profile
            </Text>
          </View>
          <IconChevronRight size={18} color={colors.textMuted} strokeWidth={1.5} />
        </Pressable>

        <Pressable
          onPress={handleClose}
          android_ripple={{ color: colors.primaryMuted, borderless: true }}
          style={[styles.closeButton, { backgroundColor: colors.backgroundSecondary }]}
        >
          <IconX size={20} color={colors.textMuted} strokeWidth={1.5} />
        </Pressable>
      </View>

      {/* Menu Items */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {menuSections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <Text
              variant="caption"
              weight="semiBold"
              color="muted"
              style={styles.sectionTitle}
            >
              {section.title.toUpperCase()}
            </Text>
            <View style={[styles.sectionContent, { backgroundColor: colors.card }]}>
              {section.items.map((item, itemIndex) =>
                renderMenuItem(item, itemIndex, itemIndex === section.items.length - 1)
              )}
            </View>
          </View>
        ))}

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text
            variant="caption"
            weight="semiBold"
            color="muted"
            style={styles.sectionTitle}
          >
            DANGER ZONE
          </Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.card }]}>
            <ListItem
              leading={
                <View style={[styles.iconContainer, { backgroundColor: colors.errorMuted }]}>
                  <IconTrash size={18} color={colors.error} strokeWidth={1.5} />
                </View>
              }
              title="Delete All Data"
              subtitle="This cannot be undone"
              onPress={handleDeleteAllData}
              size="sm"
            />
          </View>
        </View>

        {/* App branding */}
        <View style={styles.branding}>
          <Text variant="caption" color="muted" style={styles.brandingText}>
            Elephinance
          </Text>
          <Text variant="caption" color="muted" style={styles.brandingSubtext}>
            Your personal finance companion
          </Text>
        </View>

        {/* Bottom spacing */}
        <View style={{ height: insets.bottom + spacing[4] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.08)',
    marginBottom: spacing[2],
  },
  profileRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1],
    marginRight: spacing[2],
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 40,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[3],
    paddingTop: spacing[1],
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    marginBottom: spacing[1.5],
    marginLeft: spacing[1],
    letterSpacing: 0.5,
  },
  sectionContent: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  branding: {
    alignItems: 'center',
    paddingVertical: spacing[4],
  },
  brandingText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  brandingSubtext: {
    marginTop: spacing[0.5],
    fontSize: 11,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Sidebar;
