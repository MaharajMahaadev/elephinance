/**
 * PreferencesScreen
 * App preferences including theme, currency, date/time formats
 */

import React, { useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  IconCheck,
  IconSun,
  IconMoon,
  IconDeviceMobile,
} from '@tabler/icons-react-native';
import { useThemeColors, useThemeActions } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import {
  useSettingsStore,
  AVAILABLE_DATE_FORMATS,
  AVAILABLE_TIME_FORMATS,
  WEEK_START_OPTIONS,
} from '../../store/slices/settings/useSettingsStore';
import { CURRENCY_CONFIGS } from '../../types';
import type { Theme, Currency, DateFormat, TimeFormat, WeekStartDay, NumberFormat } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

interface OptionRowProps {
  label: string;
  value: string;
  selected: boolean;
  onPress: () => void;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

// =============================================================================
// OPTION ROW
// =============================================================================

const OptionRow: React.FC<OptionRowProps> = ({ label, value, selected, onPress }) => {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.optionRow,
        selected && { backgroundColor: colors.primaryLight },
      ]}
    >
      <View style={styles.optionContent}>
        <Text variant="body" weight={selected ? 'semiBold' : 'regular'}>
          {label}
        </Text>
        {value && (
          <Text variant="caption" color="muted">
            {value}
          </Text>
        )}
      </View>
      {selected && (
        <IconCheck size={18} color={colors.primary} strokeWidth={2} />
      )}
    </Pressable>
  );
};

// =============================================================================
// SECTION
// =============================================================================

const Section: React.FC<SectionProps> = ({ title, children }) => {
  const colors = useThemeColors();

  return (
    <View style={styles.section}>
      <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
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

export const PreferencesScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const { setThemeMode } = useThemeActions();

  // Settings store
  const {
    theme,
    currency,
    dateFormat,
    timeFormat,
    weekStartsOn,
    numberFormat,
    setTheme,
    setCurrency,
    setDateFormat,
    setTimeFormat,
    setWeekStartsOn,
    setNumberFormat,
  } = useSettingsStore();

  // Handle theme change - update both store (persistence) and context (UI)
  const handleThemeChange = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
    setThemeMode(newTheme);
  }, [setTheme, setThemeMode]);

  // Icon component type
  type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

  // Theme options
  const themeOptions: { value: Theme; label: string; icon: IconComponent }[] = [
    { value: 'light', label: 'Light', icon: IconSun },
    { value: 'dark', label: 'Dark', icon: IconMoon },
    { value: 'system', label: 'System Default', icon: IconDeviceMobile },
  ];

  // Currency options
  const currencyOptions = Object.entries(CURRENCY_CONFIGS).map(([code, config]) => ({
    value: code as Currency,
    label: config.name,
    symbol: config.symbol,
  }));

  // Number format options
  const numberFormatOptions: { value: NumberFormat; label: string; example: string }[] = [
    { value: 'indian', label: 'Indian', example: '1,00,000' },
    { value: 'international', label: 'International', example: '100,000' },
  ];

  return (
    <ScreenContainer>
      <Header title="Preferences" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme */}
        <Section title="Theme">
          {themeOptions.map((option) => {
            const IconComp = option.icon;
            return (
              <React.Fragment key={option.value}>
                <Pressable
                  onPress={() => handleThemeChange(option.value)}
                  style={[
                    styles.optionRow,
                    theme === option.value && { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <View style={styles.themeOptionContent}>
                    <IconComp size={20} color={theme === option.value ? colors.primary : colors.textSecondary} strokeWidth={1.5} />
                    <Text variant="body" weight={theme === option.value ? 'semiBold' : 'regular'} style={styles.themeLabel}>
                      {option.label}
                    </Text>
                  </View>
                  {theme === option.value && (
                    <IconCheck size={18} color={colors.primary} strokeWidth={2} />
                  )}
                </Pressable>
                {option.value !== 'system' && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </React.Fragment>
            );
          })}
        </Section>

        {/* Currency */}
        <Section title="Currency">
          {currencyOptions.map((option, index) => (
            <React.Fragment key={option.value}>
              <OptionRow
                label={option.label}
                value={option.symbol}
                selected={currency === option.value}
                onPress={() => setCurrency(option.value)}
              />
              {index < currencyOptions.length - 1 && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </Section>

        {/* Number Format */}
        <Section title="Number Format">
          {numberFormatOptions.map((option, index) => (
            <React.Fragment key={option.value}>
              <OptionRow
                label={option.label}
                value={option.example}
                selected={numberFormat === option.value}
                onPress={() => setNumberFormat(option.value)}
              />
              {index < numberFormatOptions.length - 1 && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </Section>

        {/* Date Format */}
        <Section title="Date Format">
          {AVAILABLE_DATE_FORMATS.map((option, index) => (
            <React.Fragment key={option.format}>
              <OptionRow
                label={option.format}
                value={option.example}
                selected={dateFormat === option.format}
                onPress={() => setDateFormat(option.format)}
              />
              {index < AVAILABLE_DATE_FORMATS.length - 1 && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </Section>

        {/* Time Format */}
        <Section title="Time Format">
          {AVAILABLE_TIME_FORMATS.map((option, index) => (
            <React.Fragment key={option.format}>
              <OptionRow
                label={option.format === '12h' ? '12-hour' : '24-hour'}
                value={option.example}
                selected={timeFormat === option.format}
                onPress={() => setTimeFormat(option.format)}
              />
              {index < AVAILABLE_TIME_FORMATS.length - 1 && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </Section>

        {/* Week Starts On */}
        <Section title="Week Starts On">
          {WEEK_START_OPTIONS.map((option, index) => (
            <React.Fragment key={option.day}>
              <OptionRow
                label={option.name}
                value=""
                selected={weekStartsOn === option.day}
                onPress={() => setWeekStartsOn(option.day)}
              />
              {index < WEEK_START_OPTIONS.length - 1 && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </Section>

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
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  optionContent: {
    flex: 1,
  },
  themeOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  themeLabel: {
    marginLeft: spacing[3],
  },
  divider: {
    height: 1,
    marginLeft: spacing[4],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PreferencesScreen;
