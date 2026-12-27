/**
 * Mascot Component
 * Friendly elephant character for Elephinance
 */

import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type MascotState = 'happy' | 'thinking' | 'sad' | 'excited' | 'sleeping' | 'waving';
export type MascotSize = 'sm' | 'md' | 'lg' | 'xl';

export interface MascotProps {
  /** Emotional state of the mascot */
  state?: MascotState;
  /** Size preset */
  size?: MascotSize;
  /** Optional speech bubble message */
  message?: string;
  /** Whether to animate the mascot */
  animated?: boolean;
  /** Custom style */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIG
// =============================================================================

const SIZES: Record<MascotSize, { emoji: number; bubble: number; maxWidth: number }> = {
  sm: { emoji: 48, bubble: 12, maxWidth: 150 },
  md: { emoji: 72, bubble: 14, maxWidth: 200 },
  lg: { emoji: 100, bubble: 16, maxWidth: 250 },
  xl: { emoji: 140, bubble: 18, maxWidth: 300 },
};

// =============================================================================
// STATE EMOJIS
// =============================================================================

const STATE_EMOJIS: Record<MascotState, string> = {
  happy: '🐘',
  thinking: '🤔',
  sad: '😢',
  excited: '🎉',
  sleeping: '😴',
  waving: '👋',
};

// Fun elephant variations (can use these for more variety)
const ELEPHANT_MOODS: Record<MascotState, { emoji: string; fallback: string }> = {
  happy: { emoji: '🐘', fallback: '😊' },
  thinking: { emoji: '🐘', fallback: '🤔' },
  sad: { emoji: '🐘', fallback: '😢' },
  excited: { emoji: '🐘', fallback: '🎊' },
  sleeping: { emoji: '🐘', fallback: '💤' },
  waving: { emoji: '🐘', fallback: '👋' },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Mascot: React.FC<MascotProps> = ({
  state = 'happy',
  size = 'md',
  message,
  animated = true,
  style,
}) => {
  const colors = useThemeColors();
  const sizeConfig = SIZES[size];
  const mood = ELEPHANT_MOODS[state];

  // Message bubble positioning
  const bubbleStyle = useMemo(
    () => ({
      maxWidth: sizeConfig.maxWidth,
      backgroundColor: colors.card,
      borderColor: colors.border,
    }),
    [sizeConfig.maxWidth, colors]
  );

  return (
    <View style={[styles.container, style]}>
      {/* Speech Bubble */}
      {message && (
        <View style={[styles.speechBubble, bubbleStyle]}>
          <Text
            variant={size === 'sm' ? 'caption' : 'bodySmall'}
            align="center"
            style={{ lineHeight: sizeConfig.bubble * 1.4 }}
          >
            {message}
          </Text>
          <View
            style={[
              styles.bubbleArrow,
              {
                borderTopColor: colors.card,
              },
            ]}
          />
        </View>
      )}

      {/* Mascot */}
      <View style={styles.mascotContainer}>
        <Text style={{ fontSize: sizeConfig.emoji }}>
          {mood.emoji}
        </Text>
        {/* State indicator for non-happy states */}
        {state !== 'happy' && (
          <View style={styles.stateIndicator}>
            <Text style={{ fontSize: sizeConfig.emoji * 0.3 }}>
              {mood.fallback}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

// =============================================================================
// PRESET MASCOTS
// =============================================================================

export interface MascotWithMessageProps {
  message: string;
  size?: MascotSize;
  style?: ViewStyle;
}

/** Happy mascot for success states */
export const HappyMascot: React.FC<Omit<MascotProps, 'state'>> = (props) => (
  <Mascot {...props} state="happy" />
);

/** Thinking mascot for loading states */
export const ThinkingMascot: React.FC<Omit<MascotProps, 'state'>> = (props) => (
  <Mascot {...props} state="thinking" />
);

/** Sad mascot for error/empty states */
export const SadMascot: React.FC<Omit<MascotProps, 'state'>> = (props) => (
  <Mascot {...props} state="sad" />
);

/** Excited mascot for achievements */
export const ExcitedMascot: React.FC<Omit<MascotProps, 'state'>> = (props) => (
  <Mascot {...props} state="excited" />
);

// =============================================================================
// MASCOT MESSAGES
// =============================================================================

export const MASCOT_MESSAGES = {
  // Empty states
  noExpenses: "No expenses yet!\nLet's start tracking!",
  noIncome: "Add your income\nto see the full picture",
  noSubscriptions: "No subscriptions tracked.\nAdd your first one!",
  noTransactions: "Your journey starts here!\nAdd your first transaction",

  // Loading
  loading: "Hold on...\nI'm fetching your data!",
  syncing: "Syncing your data...",

  // Success
  expenseAdded: "Got it! Expense recorded 📝",
  goalReached: "Amazing! You reached your goal! 🎯",
  underBudget: "Great job staying under budget! 💪",

  // Warnings
  overBudget: "Heads up! You're over budget 💸",
  billDue: "You have a bill due soon! 📅",

  // Encouragement
  keepGoing: "Keep tracking!\nYou're doing great! 🌟",
  almostThere: "Almost at your goal!\nKeep it up! 🏃",

  // Greetings
  morning: "Good morning! ☀️\nReady to manage your finances?",
  afternoon: "Good afternoon! 🌤️\nHow's your spending today?",
  evening: "Good evening! 🌙\nLet's review your day!",
};

/**
 * Get time-based greeting message
 */
export function getGreetingMessage(): string {
  const hour = new Date().getHours();
  if (hour < 12) return MASCOT_MESSAGES.morning;
  if (hour < 17) return MASCOT_MESSAGES.afternoon;
  return MASCOT_MESSAGES.evening;
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  mascotContainer: {
    position: 'relative',
  },
  stateIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
  },
  speechBubble: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: spacing[2],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleArrow: {
    position: 'absolute',
    bottom: -8,
    left: '50%',
    marginLeft: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Mascot;
