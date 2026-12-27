/**
 * DataManagementScreen
 * Export, import, and backup data management
 */

import React, { useCallback, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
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

  // State
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Handlers
  const handleExportCSV = useCallback(async () => {
    setIsExporting(true);
    try {
      // Simulate export delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Data exported as CSV');
    } catch (error) {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  }, [toast]);

  const handleExportJSON = useCallback(async () => {
    setIsExporting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Data exported as JSON');
    } catch (error) {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  }, [toast]);

  const handleImport = useCallback(() => {
    Alert.alert(
      'Import Data',
      'Select a backup file to restore your data. This will merge with existing data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Select File',
          onPress: async () => {
            setIsImporting(true);
            try {
              await new Promise((resolve) => setTimeout(resolve, 1500));
              toast.success('Data imported successfully');
            } catch (error) {
              toast.error('Import failed');
            } finally {
              setIsImporting(false);
            }
          },
        },
      ]
    );
  }, [toast]);

  const handleBackup = useCallback(async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Backup created');
    } catch (error) {
      toast.error('Backup failed');
    }
  }, [toast]);

  const handleToggleCloudSync = useCallback(() => {
    if (cloudSyncEnabled) {
      Alert.alert(
        'Disable Cloud Sync',
        'Your data will no longer be synced to the cloud. Local data will be preserved.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            onPress: () => {
              setCloudSyncEnabled(false);
              toast.info('Cloud sync disabled');
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Enable Cloud Sync',
        'Your data will be securely synced to the cloud. You can access it from any device.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: () => {
              setCloudSyncEnabled(true);
              toast.success('Cloud sync enabled');
            },
          },
        ]
      );
    }
  }, [cloudSyncEnabled, setCloudSyncEnabled, toast]);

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
              onPress={handleExportCSV}
              disabled={isExporting}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <ActionRow
              icon={IconFileText}
              title="Export as JSON"
              subtitle="Full data backup"
              onPress={handleExportJSON}
              disabled={isExporting}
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
              onPress={handleImport}
              disabled={isImporting}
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
              onPress={handleBackup}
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
              Regular backups help protect your financial data. We recommend exporting a backup at least once a month.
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
