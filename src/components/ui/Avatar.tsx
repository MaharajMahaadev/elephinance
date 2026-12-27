/**
 * Avatar Component
 * User/entity representation with image, initials, or icon
 */

import React, { useMemo, useState } from 'react';
import {
  View,
  Image,
  ImageSourcePropType,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { componentSizes, borderRadius as radiusTokens, ThemeColors } from '../../theme/tokens';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type AvatarRounded = 'sm' | 'md' | 'lg' | 'full';

export interface AvatarProps {
  /**
   * Image source (URL or require)
   */
  source?: ImageSourcePropType | string;

  /**
   * Initials to show (fallback when no image)
   */
  initials?: string;

  /**
   * Icon component (fallback when no image or initials)
   */
  icon?: React.ReactNode;

  /**
   * Avatar size
   * @default 'md'
   */
  size?: AvatarSize;

  /**
   * Border radius
   * @default 'full'
   */
  rounded?: AvatarRounded;

  /**
   * Background color (for initials/icon)
   */
  backgroundColor?: string;

  /**
   * Text color (for initials)
   */
  textColor?: string;

  /**
   * Show online indicator badge
   */
  showOnline?: boolean;

  /**
   * Show notification badge with count
   */
  badgeCount?: number;

  /**
   * Custom style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<AvatarSize, { size: number; fontSize: number }> = {
  xs: { size: componentSizes.avatar.xs, fontSize: 10 },
  sm: { size: componentSizes.avatar.sm, fontSize: 12 },
  md: { size: componentSizes.avatar.md, fontSize: 16 },
  lg: { size: componentSizes.avatar.lg, fontSize: 20 },
  xl: { size: componentSizes.avatar.xl, fontSize: 28 },
};

const roundedConfig: Record<AvatarRounded, (size: number) => number> = {
  sm: () => radiusTokens.sm,
  md: () => radiusTokens.md,
  lg: () => radiusTokens.lg,
  full: (size) => size / 2,
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const getInitials = (text: string): string => {
  const words = text.trim().split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return text.slice(0, 2).toUpperCase();
};

const generateBackgroundColor = (text: string, colors: ThemeColors): string => {
  // Generate a consistent color based on the text
  const colorOptions = [
    colors.primary,
    colors.accent,
    colors.info,
    colors.success,
    colors.warning,
  ];

  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colorOptions[Math.abs(hash) % colorOptions.length];
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Avatar: React.FC<AvatarProps> = ({
  source,
  initials,
  icon,
  size = 'md',
  rounded = 'full',
  backgroundColor,
  textColor,
  showOnline,
  badgeCount,
  style,
}) => {
  const colors = useThemeColors();
  const [imageError, setImageError] = useState(false);

  const config = sizeConfig[size];
  const borderRadius = roundedConfig[rounded](config.size);

  const containerStyle: ViewStyle = useMemo(
    () => ({
      width: config.size,
      height: config.size,
      borderRadius,
      overflow: 'hidden',
    }),
    [config.size, borderRadius]
  );

  const bgColor = useMemo(() => {
    if (backgroundColor) return backgroundColor;
    if (initials) return generateBackgroundColor(initials, colors);
    return colors.secondary;
  }, [backgroundColor, initials, colors]);

  const txtColor = textColor || colors.textOnPrimary;

  // Determine what to render
  const imageSource = useMemo(() => {
    if (!source) return null;
    if (typeof source === 'string') {
      return { uri: source };
    }
    return source;
  }, [source]);

  const shouldShowImage = imageSource && !imageError;
  const shouldShowInitials = !shouldShowImage && initials;
  const shouldShowIcon = !shouldShowImage && !shouldShowInitials && icon;
  const shouldShowPlaceholder = !shouldShowImage && !shouldShowInitials && !shouldShowIcon;

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.container, containerStyle, { backgroundColor: bgColor }]}>
        {shouldShowImage && (
          <Image
            source={imageSource}
            style={styles.image}
            onError={() => setImageError(true)}
            resizeMode="cover"
          />
        )}

        {shouldShowInitials && (
          <Text
            style={[
              styles.initials,
              { fontSize: config.fontSize, color: txtColor },
            ]}
            weight="semiBold"
          >
            {getInitials(initials)}
          </Text>
        )}

        {shouldShowIcon && (
          <View style={styles.iconContainer}>
            {icon}
          </View>
        )}

        {shouldShowPlaceholder && (
          <View style={[styles.placeholder, { backgroundColor: colors.secondary }]} />
        )}
      </View>

      {/* Online indicator */}
      {showOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              backgroundColor: colors.success,
              borderColor: colors.background,
              width: config.size * 0.25,
              height: config.size * 0.25,
              borderRadius: config.size * 0.125,
              right: 0,
              bottom: 0,
            },
          ]}
        />
      )}

      {/* Badge count */}
      {badgeCount !== undefined && badgeCount > 0 && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: colors.error,
              minWidth: config.size * 0.4,
              height: config.size * 0.4,
              borderRadius: config.size * 0.2,
              right: -4,
              top: -4,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { fontSize: config.size * 0.25, color: colors.textOnPrimary },
            ]}
            weight="semiBold"
          >
            {badgeCount > 99 ? '99+' : badgeCount}
          </Text>
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    textAlign: 'center',
  } as TextStyle,
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: '100%',
    height: '100%',
  },
  onlineIndicator: {
    position: 'absolute',
    borderWidth: 2,
  },
  badge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    textAlign: 'center',
  } as TextStyle,
});

// =============================================================================
// AVATAR GROUP
// =============================================================================

export interface AvatarGroupProps {
  /**
   * Array of avatar props
   */
  avatars: Omit<AvatarProps, 'size' | 'rounded'>[];

  /**
   * Avatar size
   * @default 'sm'
   */
  size?: AvatarSize;

  /**
   * Maximum avatars to show
   * @default 4
   */
  max?: number;

  /**
   * Overlap amount in pixels
   * @default 8
   */
  overlap?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  size = 'sm',
  max = 4,
  overlap = 8,
  style,
}) => {
  const colors = useThemeColors();
  const config = sizeConfig[size];

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <View style={[styles.groupContainer, style]}>
      {visibleAvatars.map((avatarProps, index) => (
        <View
          key={index}
          style={[
            styles.groupAvatar,
            {
              marginLeft: index === 0 ? 0 : -overlap,
              zIndex: visibleAvatars.length - index,
              borderWidth: 2,
              borderColor: colors.background,
              borderRadius: config.size / 2,
            },
          ]}
        >
          <Avatar {...avatarProps} size={size} rounded="full" />
        </View>
      ))}

      {remainingCount > 0 && (
        <View
          style={[
            styles.groupAvatar,
            styles.remainingBadge,
            {
              marginLeft: -overlap,
              width: config.size,
              height: config.size,
              borderRadius: config.size / 2,
              backgroundColor: colors.secondary,
              borderWidth: 2,
              borderColor: colors.background,
            },
          ]}
        >
          <Text
            style={{ fontSize: config.fontSize * 0.8 }}
            color="secondary"
            weight="semiBold"
          >
            +{remainingCount}
          </Text>
        </View>
      )}
    </View>
  );
};

// Add group styles
const groupStyles = StyleSheet.create({
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupAvatar: {
    overflow: 'hidden',
  },
  remainingBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

Object.assign(styles, groupStyles);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Avatar;
