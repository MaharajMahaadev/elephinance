/**
 * ScreenContainer Component
 * Base wrapper for all screens with safe area handling
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { useThemeColors } from '../../theme';

// =============================================================================
// TYPES
// =============================================================================

export interface ScreenContainerProps {
  /**
   * Children content
   */
  children: React.ReactNode;

  /**
   * Enable scroll
   * @default false
   */
  scroll?: boolean;

  /**
   * Enable keyboard avoiding behavior
   * @default true
   */
  keyboardAware?: boolean;

  /**
   * Safe area edges
   * @default ['top']
   */
  edges?: Edge[];

  /**
   * Background color override
   */
  backgroundColor?: string;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Content container style (for ScrollView)
   */
  contentContainerStyle?: ViewStyle;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scroll = false,
  keyboardAware = true,
  edges = ['top'],
  backgroundColor,
  style,
  contentContainerStyle,
}) => {
  const colors = useThemeColors();
  const bgColor = backgroundColor || colors.background;

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, style]}>{children}</View>
  );

  const wrappedContent = keyboardAware ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: bgColor }]}
      edges={edges}
    >
      {wrappedContent}
    </SafeAreaView>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ScreenContainer;
