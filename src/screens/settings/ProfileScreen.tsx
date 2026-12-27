/**
 * ProfileScreen
 * User profile management
 */

import React, { useState, useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IconEdit } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TextInput } from '../../components/form/TextInput';
import { ScreenContainer } from '../../components/layout/ScreenContainer';
import { Header } from '../../components/layout/Header';
import { useToast } from '../../components/feedback/ToastProvider';

// =============================================================================
// COMPONENT
// =============================================================================

export const ProfileScreen: React.FC = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const toast = useToast();

  // Form state (would typically come from a user store)
  const [name, setName] = useState('User Name');
  const [email, setEmail] = useState('user@example.com');
  const [isEditing, setIsEditing] = useState(false);

  // Handlers
  const handleSave = useCallback(() => {
    // Would save to user store
    setIsEditing(false);
    toast.success('Profile updated');
  }, [toast]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    // Reset to original values
    setName('User Name');
    setEmail('user@example.com');
  }, []);

  return (
    <ScreenContainer>
      <Header
        title="Profile"
        onBack={() => navigation.goBack()}
        rightActions={
          !isEditing
            ? [{ icon: IconEdit, onPress: () => setIsEditing(true) }]
            : undefined
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
          {isEditing && (
            <Pressable style={styles.changeAvatarButton}>
              <Text variant="bodySmall" style={{ color: colors.primary }}>
                Change Photo
              </Text>
            </Pressable>
          )}
        </View>

        {/* Profile Form */}
        <Card style={styles.formCard}>
          {isEditing ? (
            <>
              <TextInput
                label="Name"
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
              />
              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </>
          ) : (
            <>
              <View style={styles.infoRow}>
                <Text variant="caption" color="muted">
                  Name
                </Text>
                <Text variant="body" weight="medium">
                  {name}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.infoRow}>
                <Text variant="caption" color="muted">
                  Email
                </Text>
                <Text variant="body" weight="medium">
                  {email}
                </Text>
              </View>
            </>
          )}
        </Card>

        {/* Statistics */}
        <Card style={styles.statsCard}>
          <Text variant="bodySmall" weight="semiBold" color="muted" style={styles.statsTitle}>
            STATISTICS
          </Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                0
              </Text>
              <Text variant="caption" color="muted">
                Expenses
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                0
              </Text>
              <Text variant="caption" color="muted">
                Subscriptions
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="h3" weight="bold" style={{ color: colors.primary }}>
                0
              </Text>
              <Text variant="caption" color="muted">
                Days Active
              </Text>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        {isEditing && (
          <View style={styles.buttonRow}>
            <Button
              variant="secondary"
              onPress={handleCancel}
              style={styles.button}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onPress={handleSave}
              style={styles.button}
            >
              Save Changes
            </Button>
          </View>
        )}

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
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  changeAvatarButton: {
    marginTop: spacing[2],
    padding: spacing[2],
  },
  formCard: {
    marginBottom: spacing[4],
  },
  infoRow: {
    paddingVertical: spacing[3],
  },
  divider: {
    height: 1,
  },
  statsCard: {
    marginBottom: spacing[4],
  },
  statsTitle: {
    marginBottom: spacing[3],
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  button: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ProfileScreen;
