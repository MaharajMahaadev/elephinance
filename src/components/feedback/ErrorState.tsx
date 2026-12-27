/**
 * ErrorState Component
 * Error display with retry functionality
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  IconAlertCircle,
  IconWifi,
  IconSearch,
  IconLock,
  IconServer,
  IconClock,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';
import { Button, ButtonVariant } from '../ui/Button';

// Icon component type
type IconComponent = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

// =============================================================================
// TYPES
// =============================================================================

export type ErrorStateType = 'generic' | 'network' | 'notFound' | 'permission' | 'server' | 'timeout';

export type ErrorStateSize = 'sm' | 'md' | 'lg';

export interface ErrorStateProps {
  /**
   * Error type (determines icon and default message)
   * @default 'generic'
   */
  type?: ErrorStateType;

  /**
   * Custom title
   */
  title?: string;

  /**
   * Custom message
   */
  message?: string;

  /**
   * Error code or details (shown in smaller text)
   */
  errorCode?: string;

  /**
   * Retry handler
   */
  onRetry?: () => void;

  /**
   * Retry button label
   * @default 'Try Again'
   */
  retryLabel?: string;

  /**
   * Secondary action
   */
  secondaryAction?: {
    label: string;
    onPress: () => void;
    variant?: ButtonVariant;
  };

  /**
   * Custom illustration
   */
  illustration?: React.ReactNode;

  /**
   * Component size
   * @default 'md'
   */
  size?: ErrorStateSize;

  /**
   * Compact mode
   * @default false
   */
  compact?: boolean;

  /**
   * Inline mode (horizontal layout)
   * @default false
   */
  inline?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// ERROR CONFIGURATIONS
// =============================================================================

interface ErrorConfig {
  icon: IconComponent;
  title: string;
  message: string;
}

const errorConfigs: Record<ErrorStateType, ErrorConfig> = {
  generic: {
    icon: IconAlertCircle,
    title: 'Something went wrong',
    message: 'An unexpected error occurred. Please try again.',
  },
  network: {
    icon: IconWifi,
    title: 'No internet connection',
    message: 'Please check your network settings and try again.',
  },
  notFound: {
    icon: IconSearch,
    title: 'Not found',
    message: "The content you're looking for doesn't exist or has been removed.",
  },
  permission: {
    icon: IconLock,
    title: 'Access denied',
    message: "You don't have permission to view this content.",
  },
  server: {
    icon: IconServer,
    title: 'Server error',
    message: 'Our servers are having trouble. Please try again later.',
  },
  timeout: {
    icon: IconClock,
    title: 'Request timed out',
    message: 'The request took too long. Please try again.',
  },
};

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<ErrorStateSize, {
  illustrationSize: number;
  titleVariant: 'h3' | 'h4' | 'bodyMedium';
  messageVariant: 'body' | 'bodySmall' | 'caption';
  buttonSize: 'sm' | 'md' | 'lg';
  padding: number;
}> = {
  sm: {
    illustrationSize: 48,
    titleVariant: 'bodyMedium',
    messageVariant: 'caption',
    buttonSize: 'sm',
    padding: spacing[4],
  },
  md: {
    illustrationSize: 72,
    titleVariant: 'h4',
    messageVariant: 'bodySmall',
    buttonSize: 'md',
    padding: spacing[6],
  },
  lg: {
    illustrationSize: 96,
    titleVariant: 'h3',
    messageVariant: 'body',
    buttonSize: 'lg',
    padding: spacing[8],
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ErrorState: React.FC<ErrorStateProps> = ({
  type = 'generic',
  title: customTitle,
  message: customMessage,
  errorCode,
  onRetry,
  retryLabel = 'Try Again',
  secondaryAction,
  illustration,
  size = 'md',
  compact = false,
  inline = false,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];
  const errorConfig = errorConfigs[type];

  const title = customTitle || errorConfig.title;
  const message = customMessage || errorConfig.message;

  const ErrorIcon = errorConfig.icon;

  if (inline) {
    return (
      <View style={[styles.inlineContainer, { padding: spacing[3] }, style]}>
        <View style={[styles.inlineIcon, { backgroundColor: colors.errorMuted }]}>
          {illustration || <ErrorIcon size={18} color={colors.error} strokeWidth={1.5} />}
        </View>
        <View style={styles.inlineContent}>
          <Text variant="bodySmall" weight="medium">
            {title}
          </Text>
          <Text variant="caption" color="muted" numberOfLines={1}>
            {message}
          </Text>
        </View>
        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onPress={onRetry}
          >
            {retryLabel}
          </Button>
        )}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { padding: compact ? config.padding / 2 : config.padding },
        style,
      ]}
    >
      {/* Illustration */}
      <View
        style={[
          styles.illustration,
          {
            width: config.illustrationSize,
            height: config.illustrationSize,
            borderRadius: config.illustrationSize / 2,
            backgroundColor: colors.errorMuted,
          },
        ]}
      >
        {illustration || (
          <ErrorIcon
            size={config.illustrationSize * 0.45}
            color={colors.error}
            strokeWidth={1.5}
          />
        )}
      </View>

      {/* Title */}
      <Text
        variant={config.titleVariant}
        weight="semiBold"
        align="center"
        style={styles.title}
      >
        {title}
      </Text>

      {/* Message */}
      <Text
        variant={config.messageVariant}
        color="muted"
        align="center"
        style={styles.message}
      >
        {message}
      </Text>

      {/* Error Code */}
      {errorCode && (
        <View style={[styles.errorCodeContainer, { backgroundColor: colors.secondary }]}>
          <Text variant="caption" color="muted" style={styles.errorCode}>
            Error: {errorCode}
          </Text>
        </View>
      )}

      {/* Actions */}
      {(onRetry || secondaryAction) && (
        <View style={styles.actions}>
          {onRetry && (
            <Button
              variant="primary"
              size={config.buttonSize}
              onPress={onRetry}
            >
              {retryLabel}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant || 'ghost'}
              size={config.buttonSize}
              onPress={secondaryAction.onPress}
              style={styles.secondaryButton}
            >
              {secondaryAction.label}
            </Button>
          )}
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  title: {
    marginBottom: spacing[2],
  },
  message: {
    marginBottom: spacing[3],
    maxWidth: 280,
  },
  errorCodeContainer: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.md,
    marginBottom: spacing[4],
  },
  errorCode: {
    fontFamily: 'monospace',
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing[2],
    marginTop: spacing[2],
  },
  secondaryButton: {
    marginTop: spacing[1],
  },
  // Inline styles
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
  },
  inlineIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  inlineContent: {
    flex: 1,
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const NetworkError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="network" {...props} />
);

export const ServerError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="server" {...props} />
);

export const NotFoundError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="notFound" {...props} />
);

export const PermissionError: React.FC<Omit<ErrorStateProps, 'type'>> = (props) => (
  <ErrorState type="permission" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ErrorState;
