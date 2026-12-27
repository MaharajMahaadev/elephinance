/**
 * AboutScreen
 * App information, version, and credits
 */

import React, { useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  IconFileText,
  IconClipboardList,
  IconPackage,
  IconStar,
  IconHeart,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useToast } from '../../components/feedback/ToastProvider';
import type { SettingsStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

interface LinkRowProps {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  onPress: () => void;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const APP_VERSION = '1.0.0';
const BUILD_NUMBER = '1';

// =============================================================================
// LINK ROW
// =============================================================================

const LinkRow: React.FC<LinkRowProps> = ({ icon: IconComp, title, subtitle, onPress }) => {
  const colors = useThemeColors();

  return (
    <Pressable onPress={onPress} style={styles.linkRow}>
      <View style={styles.linkLeft}>
        <View style={styles.linkIconContainer}>
          <IconComp size={20} color={colors.primary} strokeWidth={1.5} />
        </View>
        <View style={styles.linkText}>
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
      <Text style={{ color: colors.textMuted }}>→</Text>
    </Pressable>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const AboutScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp>();
  const toast = useToast();

  // Handlers
  const handlePrivacyPolicy = useCallback(() => {
    navigation.navigate('PrivacyPolicy');
  }, [navigation]);

  const handleTermsOfService = useCallback(() => {
    navigation.navigate('TermsOfService');
  }, [navigation]);

  const handleOpenSourceLicenses = useCallback(() => {
    toast.info('Open source licenses coming soon');
  }, [toast]);

  const handleRateApp = useCallback(async () => {
    // Would open app store
    toast.info('Thank you for your support!');
  }, [toast]);

  return (
    <ScreenContainer>
      <Header title="About" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Logo and Info */}
        <View style={styles.logoSection}>
          <View style={[styles.logoContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>E</Text>
          </View>
          <Text variant="h2" weight="bold" style={styles.appName}>
            Elephinance
          </Text>
          <Text variant="body" color="muted">
            Your friendly finance companion
          </Text>
          <Text variant="caption" color="muted" style={styles.version}>
            Version {APP_VERSION} ({BUILD_NUMBER})
          </Text>
        </View>

        {/* App Description */}
        <Card style={styles.descriptionCard}>
          <Text variant="body" color="secondary" align="center">
            Elephinance helps you track expenses, manage subscriptions, and take control of your finances with the memory of an elephant.
          </Text>
        </Card>

        {/* Links Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            LEGAL
          </Text>
          <Card style={styles.card}>
            <LinkRow
              icon={IconFileText}
              title="Privacy Policy"
              onPress={handlePrivacyPolicy}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <LinkRow
              icon={IconClipboardList}
              title="Terms of Service"
              onPress={handleTermsOfService}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <LinkRow
              icon={IconPackage}
              title="Open Source Licenses"
              onPress={handleOpenSourceLicenses}
            />
          </Card>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text variant="caption" weight="semiBold" color="muted" style={styles.sectionTitle}>
            SUPPORT
          </Text>
          <Card style={styles.card}>
            <LinkRow
              icon={IconStar}
              title="Rate the App"
              subtitle="Love Elephinance? Let us know!"
              onPress={handleRateApp}
            />
          </Card>
        </View>

        {/* Credits */}
        <View style={styles.credits}>
          <View style={styles.madeWithRow}>
            <Text variant="caption" color="muted">Made with </Text>
            <IconHeart size={14} color={colors.primary} strokeWidth={1.5} />
            <Text variant="caption" color="muted"> in India</Text>
          </View>
          <Text variant="caption" color="muted" align="center" style={styles.copyright}>
            © 2026 Elephinance. All rights reserved.
          </Text>
        </View>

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
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  logoText: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  appName: {
    marginBottom: spacing[1],
  },
  version: {
    marginTop: spacing[2],
  },
  descriptionCard: {
    marginBottom: spacing[4],
    paddingVertical: spacing[5],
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
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  linkIconContainer: {
    marginRight: spacing[3],
  },
  linkText: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: spacing[4] + 28,
  },
  credits: {
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
  madeWithRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copyright: {
    marginTop: spacing[1],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default AboutScreen;
