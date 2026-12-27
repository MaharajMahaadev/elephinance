/**
 * SettingsScreen
 * Main settings hub with navigation to all settings sections
 */

import React, { useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  IconPalette,
  IconCurrencyDollar,
  IconCalendar,
  IconBell,
  IconLock,
  IconFolder,
  IconBuildingBank,
  IconUpload,
  IconDownload,
  IconCloud,
  IconInfoCircle,
  IconFileText,
  IconClipboardList,
  IconTrash,
  IconChevronRight,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useIncomeStore } from '../../store/slices/income/useIncomeStore';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useBillStore } from '../../store/slices/bills/useBillStore';
import { useToast } from '../../components/feedback/ToastProvider';
import type { SettingsStackParamList } from '../../navigation/types';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

interface SettingsItemProps {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showChevron?: boolean;
  rightContent?: React.ReactNode;
  danger?: boolean;
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

// =============================================================================
// SETTINGS ITEM
// =============================================================================

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon: IconComponent,
  title,
  subtitle,
  onPress,
  showChevron = true,
  rightContent,
  danger = false,
}) => {
  const colors = useThemeColors();
  const iconColor = danger ? colors.error : colors.textMuted;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsItem,
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={styles.settingsItemLeft}>
        <View style={styles.settingsItemIconContainer}>
          <IconComponent size={20} color={iconColor} strokeWidth={1.5} />
        </View>
        <View style={styles.settingsItemText}>
          <Text
            variant="body"
            weight="medium"
            style={danger ? { color: colors.error } : undefined}
          >
            {title}
          </Text>
          {subtitle && (
            <Text variant="caption" color="muted">
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightContent ? (
        rightContent
      ) : showChevron ? (
        <IconChevronRight size={18} color={colors.textMuted} strokeWidth={1.5} />
      ) : null}
    </Pressable>
  );
};

// =============================================================================
// SETTINGS SECTION
// =============================================================================

const SettingsSection: React.FC<SettingsSectionProps> = ({ title, children }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.section}>
      <Text
        variant="caption"
        weight="semiBold"
        color="muted"
        style={styles.sectionTitle}
      >
        {title.toUpperCase()}
      </Text>
      <Card style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
        {children}
      </Card>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const SettingsScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const toast = useToast();

  // Stores
  const { theme, currency, currencySymbol, lastSyncAt, cloudSyncEnabled } = useSettingsStore();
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
    ? `Last synced: ${new Date(lastSyncAt).toLocaleDateString()}`
    : 'Never synced';

  // Navigation handlers
  const handleNavigate = useCallback(
    (screen: keyof SettingsStackParamList) => {
      navigation.navigate(screen as any);
    },
    [navigation]
  );

  // Delete all data handler
  const handleDeleteAllData = useCallback(() => {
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
  }, [resetExpenses, resetIncome, resetSubscriptions, resetBills, resetAccounts, resetSettings, toast]);

  return (
    <ScreenContainer>
      <Header title="Settings" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <Pressable
          onPress={() => handleNavigate('Profile')}
          style={({ pressed }) => [
            styles.profileCard,
            { backgroundColor: colors.surface },
            pressed && { opacity: 0.7 },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>U</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text variant="body" weight="semiBold">
              User Name
            </Text>
            <Text variant="caption" color="muted">
              Tap to edit profile
            </Text>
          </View>
          <IconChevronRight size={18} color={colors.textMuted} strokeWidth={1.5} />
        </Pressable>

        {/* Preferences */}
        <SettingsSection title="Preferences">
          <SettingsItem
            icon={IconPalette}
            title="Appearance"
            subtitle={themeLabel}
            onPress={() => handleNavigate('Appearance')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconCurrencyDollar}
            title="Currency"
            subtitle={`${currency} (${currencySymbol})`}
            onPress={() => handleNavigate('Appearance')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconCalendar}
            title="Date & Time"
            onPress={() => handleNavigate('Appearance')}
          />
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="Notifications">
          <SettingsItem
            icon={IconBell}
            title="Notification Settings"
            subtitle="Reminders, alerts & sounds"
            onPress={() => handleNavigate('Notifications')}
          />
        </SettingsSection>

        {/* Security */}
        <SettingsSection title="Security">
          <SettingsItem
            icon={IconLock}
            title="Security Settings"
            subtitle="Biometrics, auto-lock"
            onPress={() => handleNavigate('Security')}
          />
        </SettingsSection>

        {/* Data Management */}
        <SettingsSection title="Data">
          <SettingsItem
            icon={IconFolder}
            title="Categories"
            subtitle="Manage expense categories"
            onPress={() => handleNavigate('Categories')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconBuildingBank}
            title="Accounts"
            subtitle="Manage financial accounts"
            onPress={() => handleNavigate('DataManagement')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconUpload}
            title="Export Data"
            subtitle="Export to CSV or JSON"
            onPress={() => handleNavigate('DataManagement')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconDownload}
            title="Import Data"
            subtitle="Import from backup"
            onPress={() => handleNavigate('DataManagement')}
          />
        </SettingsSection>

        {/* Cloud Sync */}
        <SettingsSection title="Cloud Sync">
          <SettingsItem
            icon={IconCloud}
            title="Cloud Sync"
            subtitle={cloudSyncEnabled ? lastSyncLabel : 'Disabled'}
            onPress={() => handleNavigate('DataManagement')}
          />
        </SettingsSection>

        {/* About */}
        <SettingsSection title="About">
          <SettingsItem
            icon={IconInfoCircle}
            title="About Elephinance"
            subtitle="Version 1.0.0"
            onPress={() => handleNavigate('About')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconFileText}
            title="Privacy Policy"
            onPress={() => handleNavigate('PrivacyPolicy')}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsItem
            icon={IconClipboardList}
            title="Terms of Service"
            onPress={() => handleNavigate('TermsOfService')}
          />
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection title="Danger Zone">
          <SettingsItem
            icon={IconTrash}
            title="Delete All Data"
            subtitle="Permanently delete everything"
            onPress={handleDeleteAllData}
            showChevron={false}
            danger
          />
        </SettingsSection>

        {/* Bottom spacing */}
        <View style={{ height: spacing[8] }} />
      </ScrollView>
    </ScreenContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[4],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
    marginLeft: spacing[3],
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    paddingHorizontal: spacing[1],
    marginBottom: spacing[2],
  },
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsItemIconContainer: {
    width: 28,
    marginRight: spacing[3],
    alignItems: 'center',
  },
  settingsItemText: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 28, // Icon width + margin
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default SettingsScreen;
