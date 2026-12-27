/**
 * SecuritySettingsScreen
 * Security settings including biometrics, auto-lock, etc.
 */

import React, { useCallback, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconFingerprint,
  IconKey,
  IconClock,
  IconAlarm,
  IconEye,
  IconCamera,
  IconShieldLock,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import {
  useSettingsStore,
  AUTO_LOCK_TIMEOUTS,
} from '../../store/slices/settings/useSettingsStore';
import { useToast } from '../../components/feedback/ToastProvider';

// =============================================================================
// TYPES
// =============================================================================

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

interface ToggleRowProps {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  value: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

interface SelectRowProps {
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
// SELECT ROW
// =============================================================================

const SelectRow: React.FC<SelectRowProps> = ({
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
      <View style={styles.selectValue}>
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

export const SecuritySettingsScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const toast = useToast();

  // Settings store
  const {
    biometricEnabled,
    biometricType,
    autoLockEnabled,
    autoLockTimeout,
    setBiometricEnabled,
    setAutoLock,
  } = useSettingsStore();

  // Local state
  const [hideBalance, setHideBalance] = useState(false);
  const [screenshotProtection, setScreenshotProtection] = useState(false);

  // Get timeout label
  const getTimeoutLabel = (timeout: number): string => {
    const option = AUTO_LOCK_TIMEOUTS.find((t) => t.value === timeout);
    return option?.label ?? 'Unknown';
  };

  // Handlers
  const handleToggleBiometric = useCallback(() => {
    if (!biometricEnabled) {
      // Would typically check biometric availability first
      Alert.alert(
        'Enable Biometric Lock',
        'Use fingerprint or face recognition to unlock the app?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: () => {
              setBiometricEnabled(true, 'fingerprint');
              toast.success('Biometric lock enabled');
            },
          },
        ]
      );
    } else {
      setBiometricEnabled(false);
      toast.info('Biometric lock disabled');
    }
  }, [biometricEnabled, setBiometricEnabled, toast]);

  const handleToggleAutoLock = useCallback(() => {
    setAutoLock(!autoLockEnabled, autoLockTimeout);
  }, [autoLockEnabled, autoLockTimeout, setAutoLock]);

  const handleSelectTimeout = useCallback(() => {
    Alert.alert(
      'Auto-Lock Timeout',
      'Lock the app after:',
      AUTO_LOCK_TIMEOUTS.map((option) => ({
        text: option.label,
        onPress: () => setAutoLock(autoLockEnabled, option.value),
      }))
    );
  }, [autoLockEnabled, setAutoLock]);

  const handleSetupPin = useCallback(() => {
    toast.info('PIN setup coming soon');
  }, [toast]);

  const handleChangePin = useCallback(() => {
    toast.info('Change PIN coming soon');
  }, [toast]);

  return (
    <ScreenContainer>
      <Header title="Security" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Biometric Lock */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            APP LOCK
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconFingerprint}
              title="Biometric Lock"
              subtitle={biometricEnabled ? `Using ${biometricType ?? 'biometrics'}` : 'Use fingerprint or face to unlock'}
              value={biometricEnabled}
              onToggle={handleToggleBiometric}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SelectRow
              icon={IconKey}
              title="PIN Lock"
              value="Not set"
              onPress={handleSetupPin}
            />
          </Card>
        </View>

        {/* Auto-Lock */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            AUTO-LOCK
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconClock}
              title="Auto-Lock"
              subtitle="Lock when app is inactive"
              value={autoLockEnabled}
              onToggle={handleToggleAutoLock}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SelectRow
              icon={IconAlarm}
              title="Lock After"
              value={getTimeoutLabel(autoLockTimeout)}
              onPress={handleSelectTimeout}
              disabled={!autoLockEnabled}
            />
          </Card>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            PRIVACY
          </Text>
          <Card style={styles.card}>
            <ToggleRow
              icon={IconEye}
              title="Hide Balance"
              subtitle="Mask balances on home screen"
              value={hideBalance}
              onToggle={() => setHideBalance(!hideBalance)}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <ToggleRow
              icon={IconCamera}
              title="Screenshot Protection"
              subtitle="Prevent screenshots in the app"
              value={screenshotProtection}
              onToggle={() => setScreenshotProtection(!screenshotProtection)}
            />
          </Card>
        </View>

        {/* Security Info */}
        <Card style={[styles.infoCard, { backgroundColor: colors.backgroundSecondary }]}>
          <View style={styles.infoRow}>
            <IconShieldLock size={16} color={colors.textMuted} strokeWidth={1.5} />
            <Text variant="caption" color="muted" style={styles.infoText}>
              Your data is stored securely on your device. Enable biometric or PIN lock for additional security.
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
  rowIconContainer: {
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
  selectValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 28,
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

export default SecuritySettingsScreen;
