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
    title: 'What the App Stores',
    content: `Elephinance stores what you enter and choose in the app:

• Expenses, income, subscriptions and accounts
• App preferences and settings

We don't collect any of it.`,
  },
  {
    title: 'Where Your Data Is Kept',
    content: `Your data stays in the app's private storage on your device:

• Accounts, cloud sync and backup are not available yet
• The app does not encrypt the data itself, so protect your device with a screen lock
• Uninstalling the app or losing your device means losing the data`,
  },
  {
    title: 'How Your Data Is Used',
    content: `Your data is used only on your device, to show your transactions, subscriptions, totals and charts. It is never sold or shared.`,
  },
  {
    title: 'Third-Party Services',
    content: `Elephinance uses no analytics, advertising or crash reporting services.

If you open a subscription's website from the app, it opens in your browser and that site's own privacy policy applies.`,
  },
  {
    title: 'Your Choices',
    content: `You can edit or delete individual entries at any time, or remove everything with Delete All Data in the menu.`,
  },
  {
    title: 'Changes to This Policy',
    content: `We may update this privacy policy from time to time. We will notify you of any changes by:

• Updating the "Last updated" date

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
          Last updated: December 27, 2026
        </Text>

        {/* Introduction */}
        <Card style={styles.introCard}>
          <Text variant="body">
            At Elephinance, we take your privacy seriously. This policy explains what the app stores and where it is kept.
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
