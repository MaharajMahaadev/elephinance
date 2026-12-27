/**
 * PrivacyPolicyScreen
 * Privacy policy display
 */

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';

// =============================================================================
// CONTENT
// =============================================================================

const PRIVACY_SECTIONS = [
  {
    title: 'Information We Collect',
    content: `Elephinance collects the following information:

• Financial data you enter (expenses, income, subscriptions, accounts)
• App preferences and settings
• Device information for crash reporting

All financial data is stored locally on your device by default. If you enable cloud sync, your data is encrypted and stored securely on our servers.`,
  },
  {
    title: 'How We Use Your Information',
    content: `Your information is used to:

• Provide expense tracking and financial management features
• Generate reports and analytics about your spending
• Sync your data across devices (if enabled)
• Improve app performance and fix bugs

We never sell your personal information to third parties.`,
  },
  {
    title: 'Data Storage & Security',
    content: `Your data security is our priority:

• All data is stored locally on your device by default
• Cloud sync uses end-to-end encryption
• We use industry-standard security practices
• You can export or delete your data at any time

We do not have access to your unencrypted financial data.`,
  },
  {
    title: 'Third-Party Services',
    content: `Elephinance may use the following third-party services:

• Analytics services for app improvement (anonymized)
• Cloud storage providers for sync features
• Crash reporting services

These services have their own privacy policies and we recommend reviewing them.`,
  },
  {
    title: 'Your Rights',
    content: `You have the right to:

• Access all data stored about you
• Export your data in standard formats
• Delete your data permanently
• Opt out of analytics collection
• Disable cloud sync at any time`,
  },
  {
    title: 'Changes to This Policy',
    content: `We may update this privacy policy from time to time. We will notify you of any changes by:

• Updating the "Last updated" date
• Sending an in-app notification for significant changes

Continued use of the app after changes constitutes acceptance of the updated policy.`,
  },
];

// =============================================================================
// COMPONENT
// =============================================================================

export const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <ScreenContainer>
      <Header title="Privacy Policy" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Last Updated */}
        <Text variant="caption" color="muted" style={styles.lastUpdated}>
          Last updated: February 21, 2026
        </Text>

        {/* Introduction */}
        <Card style={styles.introCard}>
          <Text variant="body">
            At Elephinance, we take your privacy seriously. This policy explains how we collect, use, and protect your information when you use our app.
          </Text>
        </Card>

        {/* Sections */}
        {PRIVACY_SECTIONS.map((section, index) => (
          <Card key={index} style={styles.sectionCard}>
            <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
              {section.title}
            </Text>
            <Text variant="body" color="secondary" style={styles.sectionContent}>
              {section.content}
            </Text>
          </Card>
        ))}

        {/* Bottom spacing */}
        <Text variant="caption" color="muted" align="center" style={styles.footer}>
          © 2026 Elephinance. All rights reserved.
        </Text>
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
    paddingBottom: spacing[8],
  },
  lastUpdated: {
    marginBottom: spacing[3],
  },
  introCard: {
    marginBottom: spacing[4],
  },
  sectionCard: {
    marginBottom: spacing[3],
  },
  sectionTitle: {
    marginBottom: spacing[2],
  },
  sectionContent: {
    lineHeight: 22,
  },
  footer: {
    marginTop: spacing[4],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default PrivacyPolicyScreen;
