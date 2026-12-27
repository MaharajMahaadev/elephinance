/**
 * DataManagementScreen
 * Export, import, and backup data management
 */

import React, { useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconFileSpreadsheet,
  IconFileText,
  IconDownload,
  IconDeviceFloppy,
  IconCloud,
  IconBulb,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useExpenseStore } from '../../store/slices/expenses/useExpenseStore';
import { useSubscriptionStore } from '../../store/slices/subscriptions/useSubscriptionStore';
import { useAccountStore } from '../../store/slices/accounts/useAccountStore';
import { useSettingsStore } from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';

// =============================================================================
// TYPES
// =============================================================================

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

interface ActionRowProps {
  icon: IconComponent;
  title: string;
  subtitle: string;
  onPress: () => void;
  disabled?: boolean;
}

// =============================================================================
// ACTION ROW
// =============================================================================

const ActionRow: React.FC<ActionRowProps> = ({
  icon: IconComp,
  title,
  subtitle,
  onPress,
  disabled = false,
}) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={[styles.actionRow, disabled && { opacity: 0.5 }]}
    >
      <View style={styles.actionLeft}>
        <View style={styles.actionIconContainer}>
          <IconComp size={20} color={colors.primary} strokeWidth={1.5} />
        </View>
        <View style={styles.actionText}>
          <Text variant="body" weight="medium">
            {title}
          </Text>
          <Text variant="caption" color="muted">
            {subtitle}
          </Text>
        </View>
      </View>
      <Text style={{ color: colors.textMuted }}>→</Text>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const DataManagementScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const toast = useToast();

  // Stores
  const { getAllExpenses } = useExpenseStore();
  const { getAllSubscriptions } = useSubscriptionStore();
  const { getAllAccounts } = useAccountStore();
  const { cloudSyncEnabled, lastSyncAt, setCloudSyncEnabled } = useSettingsStore();

  // Stats
  const expenseCount = getAllExpenses().length;
  const subscriptionCount = getAllSubscriptions().length;
  const accountCount = getAllAccounts().length;

  // Handlers
  const handlePlanned = useCallback(
    (feature: string) => {
      toast.info(`${feature} is planned`);
    },
    [toast]
  );

  const handleToggleCloudSync = useCallback(() => {
    if (cloudSyncEnabled) {
      setCloudSyncEnabled(false);
    }
    handlePlanned('Cloud sync');
  }, [cloudSyncEnabled, setCloudSyncEnabled, handlePlanned]);

  const lastSyncLabel = lastSyncAt
    ? new Date(lastSyncAt).toLocaleString()
    : 'Never';

  return (
    <ScreenContainer>
      <Header title="Data Management" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Data Summary */}
        <Card style={styles.summaryCard}>
          <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.cardTitle}>
            YOUR DATA
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                {expenseCount}
              </Text>
              <Text variant="caption" color="muted">
                Expenses
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                {subscriptionCount}
              </Text>
              <Text variant="caption" color="muted">
                Subscriptions
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                {accountCount}
              </Text>
              <Text variant="caption" color="muted">
                Accounts
              </Text>
            </View>
          </View>
        </Card>

        {/* Export Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            EXPORT
          </Text>
          <Card style={styles.card}>
            <ActionRow
              icon={IconFileSpreadsheet}
              title="Export as CSV"
              subtitle="Excel-compatible spreadsheet"
              onPress={() => handlePlanned('CSV export')}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <ActionRow
              icon={IconFileText}
              title="Export as JSON"
              subtitle="Full data backup"
              onPress={() => handlePlanned('JSON export')}
            />
          </Card>
        </View>

        {/* Import Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            IMPORT
          </Text>
          <Card style={styles.card}>
            <ActionRow
              icon={IconDownload}
              title="Import from Backup"
              subtitle="Restore from JSON backup"
              onPress={() => handlePlanned('Import')}
            />
          </Card>
        </View>

        {/* Backup Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            BACKUP
          </Text>
          <Card style={styles.card}>
            <ActionRow
              icon={IconDeviceFloppy}
              title="Create Backup"
              subtitle="Save a local backup"
              onPress={() => handlePlanned('Backup')}
            />
          </Card>
        </View>

        {/* Cloud Sync Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            CLOUD SYNC
          </Text>
          <Card style={styles.card}>
            <Pressable onPress={handleToggleCloudSync} style={styles.syncRow}>
              <View style={styles.actionLeft}>
                <View style={styles.actionIconContainer}>
                  <IconCloud size={20} color={colors.primary} strokeWidth={1.5} />
                </View>
                <View style={styles.actionText}>
                  <Text variant="body" weight="medium">
                    Cloud Sync
                  </Text>
                  <Text variant="caption" color="muted">
                    {cloudSyncEnabled ? `Last synced: ${lastSyncLabel}` : 'Disabled'}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.toggle,
                  { backgroundColor: cloudSyncEnabled ? colors.primary : colors.border },
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    { transform: [{ translateX: cloudSyncEnabled ? 18 : 2 }] },
                  ]}
                />
              </View>
            </Pressable>
          </Card>
        </View>

        {/* Info Card */}
        <Card style={[styles.infoCard, { backgroundColor: colors.backgroundSecondary }]}>
          <View style={styles.infoRow}>
            <IconBulb size={16} color={colors.textMuted} strokeWidth={1.5} />
            <Text variant="caption" color="muted" style={styles.infoText}>
              Your data is stored only on this device. Export, backup and sync are planned.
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
  summaryCard: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    marginBottom: spacing[3],
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    paddingHorizontal: spacing[1],
    marginBottom: spacing[2],
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionIconContainer: {
    marginRight: spacing[3],
  },
  actionText: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 28,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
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
  infoCard: {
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

export default DataManagementScreen;
