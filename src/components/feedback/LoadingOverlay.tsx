/**
 * LoadingOverlay Component
 * Full-screen loading indicator with optional message
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ViewStyle,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type LoadingOverlayVariant = 'fullscreen' | 'card' | 'transparent';

export interface LoadingOverlayProps {
  /**
   * Show loading overlay
   */
  visible: boolean;

  /**
   * Loading message
   */
  message?: string;

  /**
   * Secondary message / hint
   */
  hint?: string;

  /**
   * Overlay variant
   * @default 'fullscreen'
   */
  variant?: LoadingOverlayVariant;

  /**
   * Show progress indicator
   * @default true
   */
  showSpinner?: boolean;

  /**
   * Progress value (0-100) for determinate loading
   */
  progress?: number;

  /**
   * Custom spinner component
   */
  spinner?: React.ReactNode;

  /**
   * Allow dismiss on backdrop press
   * @default false
   */
  dismissible?: boolean;

  /**
   * Dismiss handler
   */
  onDismiss?: () => void;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SPINNER COMPONENT
// =============================================================================

const DefaultSpinner: React.FC<{ color: string; size?: 'small' | 'large' }> = ({
  color,
  size = 'large',
}) => {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [rotation]);

  const rotateInterpolation = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <ActivityIndicator size={size} color={color} />
  );
};

// =============================================================================
// PROGRESS RING
// =============================================================================

const ProgressRing: React.FC<{ progress: number; color: string; size?: number }> = ({
  progress,
  color,
  size = 48,
}) => {
  const colors = useThemeColors();
  const circumference = 2 * Math.PI * (size / 2 - 4);
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background ring */}
      <View
        style={[
          styles.progressRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 4,
            borderColor: colors.border,
          },
        ]}
      />
      {/* Progress text */}
      <Text variant="caption" weight="semiBold" style={styles.progressText}>
        {Math.round(progress)}%
      </Text>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message,
  hint,
  variant = 'fullscreen',
  showSpinner = true,
  progress,
  spinner,
  dismissible = false,
  onDismiss,
  style,
}) => {
  const colors = useThemeColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fadeAnim]);

  const getBackdropStyle = (): ViewStyle => {
    switch (variant) {
      case 'transparent':
        return {
          backgroundColor: 'transparent',
        };
      case 'card':
        return {
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
        };
      default:
        return {
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
        };
    }
  };

  const renderContent = () => (
    <View style={styles.contentContainer}>
      {variant === 'card' && (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {renderSpinner()}
          {renderText()}
        </View>
      )}
      {variant !== 'card' && (
        <>
          {renderSpinner()}
          {renderText()}
        </>
      )}
    </View>
  );

  const renderSpinner = () => {
    if (!showSpinner) return null;

    if (spinner) return spinner;

    if (progress !== undefined) {
      return <ProgressRing progress={progress} color={colors.primary} />;
    }

    return (
      <DefaultSpinner
        color={variant === 'card' ? colors.primary : colors.textOnPrimary}
      />
    );
  };

  const renderText = () => (
    <>
      {message && (
        <Text
          variant="body"
          weight="medium"
          color={variant === 'card' ? 'primary' : 'inverse'}
          align="center"
          style={styles.message}
        >
          {message}
        </Text>
      )}
      {hint && (
        <Text
          variant="caption"
          color={variant === 'card' ? 'muted' : 'inverse'}
          align="center"
          style={styles.hint}
        >
          {hint}
        </Text>
      )}
    </>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={dismissible ? onDismiss : undefined}
      statusBarTranslucent
    >
      <Animated.View
        style={[
          styles.backdrop,
          getBackdropStyle(),
          { opacity: fadeAnim },
          style,
        ]}
      >
        {dismissible ? (
          <View style={styles.content} onTouchEnd={onDismiss}>
            {renderContent()}
          </View>
        ) : (
          <View style={styles.content}>{renderContent()}</View>
        )}
      </Animated.View>
    </Modal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    paddingVertical: spacing[6],
    paddingHorizontal: spacing[8],
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  message: {
    marginTop: spacing[4],
  },
  hint: {
    marginTop: spacing[1],
  },
  progressRing: {
    position: 'absolute',
  },
  progressText: {
    position: 'absolute',
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const FullscreenLoader: React.FC<Omit<LoadingOverlayProps, 'variant'>> = (props) => (
  <LoadingOverlay variant="fullscreen" {...props} />
);

export const CardLoader: React.FC<Omit<LoadingOverlayProps, 'variant'>> = (props) => (
  <LoadingOverlay variant="card" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default LoadingOverlay;
