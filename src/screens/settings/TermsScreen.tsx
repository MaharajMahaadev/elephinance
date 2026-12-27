/**
 * TermsScreen
 * Terms of Service display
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

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: `By downloading, installing, or using Elephinance ("the App"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the App.

These terms may be updated from time to time, and continued use of the App constitutes acceptance of any changes.`,
  },
  {
    title: '2. Description of Service',
    content: `Elephinance is a personal finance management application that allows you to:

• Track expenses and income
• Manage subscriptions and recurring payments
• Monitor account balances
• Generate financial reports and analytics

The App is designed for personal use and does not provide financial, investment, or tax advice.`,
  },
  {
    title: '3. User Responsibilities',
    content: `As a user of Elephinance, you agree to:

• Provide accurate information when using the App
• Maintain the security of your device and any app locks
• Not use the App for any illegal purposes
• Not attempt to reverse engineer or modify the App
• Take responsibility for all data you enter into the App

You are solely responsible for any decisions made based on information in the App.`,
  },
  {
    title: '4. Data and Privacy',
    content: `Your use of the App is also governed by our Privacy Policy. By using the App, you consent to the collection and use of information as described in the Privacy Policy.

We recommend backing up your data regularly using the export feature.`,
  },
  {
    title: '5. Intellectual Property',
    content: `The App, including its design, features, and content, is owned by Elephinance and is protected by copyright and other intellectual property laws.

You may not:
• Copy or redistribute the App
• Create derivative works based on the App
• Use the Elephinance name or logo without permission`,
  },
  {
    title: '6. Disclaimers',
    content: `THE APP IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND.

• We do not guarantee the accuracy of calculations
• The App is not a substitute for professional financial advice
• We are not responsible for any financial decisions you make
• We do not guarantee uninterrupted or error-free service

Always verify important financial information independently.`,
  },
  {
    title: '7. Limitation of Liability',
    content: `To the maximum extent permitted by law, Elephinance and its creators shall not be liable for:

• Any indirect, incidental, or consequential damages
• Loss of data or financial losses
• Any damages arising from use or inability to use the App

Our total liability shall not exceed the amount you paid for the App.`,
  },
  {
    title: '8. Termination',
    content: `You may stop using the App at any time by uninstalling it from your device.

We reserve the right to terminate or suspend access to the App for violations of these terms or for any other reason at our discretion.`,
  },
  {
    title: '9. Governing Law',
    content: `These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions.

Any disputes arising from these terms shall be resolved in the courts of India.`,
  },
];

// =============================================================================
// COMPONENT
// =============================================================================

export const TermsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <ScreenContainer>
      <Header title="Terms of Service" onBack={() => navigation.goBack()} />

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
            Welcome to Elephinance! These Terms of Service govern your use of our mobile application and services. Please read them carefully.
          </Text>
        </Card>

        {/* Sections */}
        {TERMS_SECTIONS.map((section, index) => (
          <Card key={index} style={styles.sectionCard}>
            <Text variant="body" weight="semiBold" style={styles.sectionTitle}>
              {section.title}
            </Text>
            <Text variant="body" color="secondary" style={styles.sectionContent}>
              {section.content}
            </Text>
          </Card>
        ))}

        {/* Footer */}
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

export default TermsScreen;
