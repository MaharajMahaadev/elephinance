/**
 * NotificationSettingsScreen
 * Notification preferences management
 */

import React, { useCallback, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconBell,
  IconFileText,
  IconAlertTriangle,
  IconInfoCircle,
  IconClock,
  IconCalendar,
  IconRefresh,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';

// =============================================================================
// TYPES
// =============================================================================

interface ToggleRowProps {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  value: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

interface TimePickerRowProps {
  icon: IconComponent;
  title: string;
  value: string;
  onPress: () => void;
  disabled?: boolean;
}

// =============================================================================
// TOGGLE ROW
// =============================================================================

const ToggleRow: React.FC<ToggleRowProps> = ({
  icon: IconComp,
  title,
  subtitle,
  value,
  onToggle,
  disabled = false,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={disabled ? undefined : onToggle}
      style={[styles.row, disabled && { opacity: 0.5 }]}
    >
      <View style={styles.rowLeft}>
        <View style={styles.rowIconContainer}>
          <IconComp size={20} color={colors.primary} strokeWidth={1.5} />
        </View>
        <View style={styles.rowText}>
          <Text variant="body" weight="medium">
            {title}
          </Text>
          {subtitle && (
            <Text variant="caption" color="muted">
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      <View
        style={[
          styles.toggle,
          { backgroundColor: value ? colors.primary : colors.border },
        ]}
      >
        <View
          style={[
            styles.toggleKnob,
            { transform: [{ translateX: value ? 18 : 2 }] },
          ]}
        />
      </View>
    </Pressable>
  );
};

// =============================================================================
// TIME PICKER ROW
// =============================================================================

const TimePickerRow: React.FC<TimePickerRowProps> = ({
  icon: IconComp,
  title,
  value,
  onPress,
  disabled = false,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={[styles.row, disabled && { opacity: 0.5 }]}
    >
      <View style={styles.rowLeft}>
        <View style={styles.rowIconContainer}>
          <IconComp size={20} color={colors.primary} strokeWidth={1.5} />
        </View>
        <Text variant="body" weight="medium">
          {title}
        </Text>
      </View>
      <View style={styles.timeValue}>
        <Text variant="body" color="muted">
          {value}
        </Text>
        <Text style={{ color: colors.textMuted }}>→</Text>
      </View>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const NotificationSettingsScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const toast = useToast();

  // Settings store
  const {
    notificationsEnabled,
    reminderTime,
    setNotificationsEnabled,
    setReminderTime,
  } = useSettingsStore();

  // Local state for additional notification options
  const [dailyReminder, setDailyReminder] = useState(true);
  const [billReminders, setBillReminders] = useState(true);
  const [subscriptionReminders, setSubscriptionReminders] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);

  // Handlers
  const handleToggleNotifications = useCallback(() => {
    setNotificationsEnabled(!notificationsEnabled);
    toast.info(notificationsEnabled ? 'Notifications disabled' : 'Notifications enabled');
  }, [notificationsEnabled, setNotificationsEnabled, toast]);

  const handleReminderTimePress = useCallback(() => {
    // Would open time picker
    toast.info('Time picker coming soon');
  }, [toast]);

  return (
    <ScreenContainer>
      <Header title="Notifications" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Master Toggle */}
        <Card style={styles.card}>
          <ToggleRow
            icon={IconBell}
            title="Push Notifications"
            subtitle="Enable all notifications"
            value={notificationsEnabled}
            onToggle={handleToggleNotifications}
          />
        </Card>

        {/* Reminder Settings */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            REMINDERS
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconCalendar}
              title="Daily Reminder"
              subtitle="Remind to log expenses"
              value={dailyReminder}
              onToggle={() => setDailyReminder(!dailyReminder)}
              disabled={!notificationsEnabled}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TimePickerRow
              icon={IconClock}
              title="Reminder Time"
              value={reminderTime}
              onPress={handleReminderTimePress}
              disabled={!notificationsEnabled || !dailyReminder}
            />
          </Card>
        </View>

        {/* Bill & Subscription Reminders */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            BILLS & SUBSCRIPTIONS
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconFileText}
              title="Bill Reminders"
              subtitle="Remind before bills are due"
              value={billReminders}
              onToggle={() => setBillReminders(!billReminders)}
              disabled={!notificationsEnabled}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <ToggleRow
              icon={IconRefresh}
              title="Subscription Reminders"
              subtitle="Remind before subscriptions renew"
              value={subscriptionReminders}
              onToggle={() => setSubscriptionReminders(!subscriptionReminders)}
              disabled={!notificationsEnabled}
            />
          </Card>
        </View>

        {/* Budget Alerts */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            BUDGET ALERTS
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconAlertTriangle}
              title="Budget Alerts"
              subtitle="Alert when approaching budget limits"
              value={budgetAlerts}
              onToggle={() => setBudgetAlerts(!budgetAlerts)}
              disabled={!notificationsEnabled}
            />
          </Card>
        </View>

        {/* Info Card */}
        <Card style={[styles.infoCard, { backgroundColor: colors.primaryLight }]}>
          <View style={styles.infoRow}>
            <IconInfoCircle size={16} color={colors.primary} strokeWidth={1.5} />
            <Text variant="caption" style={styles.infoText}>
              Tip: Keep notifications enabled to stay on top of your finances and never miss a bill or subscription renewal.
            </Text>
          </View>
        </Card>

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
  section: {
    marginTop: spacing[4],
  },
  sectionTitle: {
    paddingHorizontal: spacing[1],
    marginBottom: spacing[2],
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowIcon: {
    fontSize: 20,
    marginRight: spacing[3],
  },
  rowText: {
    flex: 1,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 28,
  },
  timeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  infoCard: {
    marginTop: spacing[4],
    padding: spacing[4],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    marginLeft: spacing[2],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default NotificationSettingsScreen;
