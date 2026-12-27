/**
 * Skeleton Component
 * Loading placeholder with shimmer animation
 */

import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  Easing,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';

// =============================================================================
// TYPES
// =============================================================================

export type SkeletonVariant = 'text' | 'circle' | 'rect' | 'rounded';

export interface SkeletonProps {
  /**
   * Skeleton variant
   * @default 'rect'
   */
  variant?: SkeletonVariant;

  /**
   * Width (number or string like '100%')
   */
  width?: number | string;

  /**
   * Height (number for rect, diameter for circle)
   */
  height?: number;

  /**
   * Border radius (for rect variant)
   */
  radius?: number;

  /**
   * Enable shimmer animation
   * @default true
   */
  animated?: boolean;

  /**
   * Number of text lines (for text variant)
   * @default 1
   */
  lines?: number;

  /**
   * Spacing between lines (for text variant)
   * @default 8
   */
  lineSpacing?: number;

  /**
   * Last line width percentage (for text variant)
   * @default 60
   */
  lastLineWidth?: number;

  /**
   * Custom style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SHIMMER ANIMATION
// =============================================================================

const useShimmerAnimation = (animated: boolean) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;

    const animation = Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [animated, animatedValue]);

  return animatedValue;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rect',
  width,
  height,
  radius,
  animated = true,
  lines = 1,
  lineSpacing = spacing[2],
  lastLineWidth = 60,
  style,
}) => {
  const colors = useThemeColors();
  const shimmerValue = useShimmerAnimation(animated);

  const baseColor = colors.skeleton;
  const highlightColor = colors.skeletonHighlight;

  const shimmerStyle = useMemo(() => {
    if (!animated) return {};

    return {
      opacity: shimmerValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0.6, 1],
      }),
    };
  }, [animated, shimmerValue]);

  // Text variant with multiple lines
  if (variant === 'text' && lines > 1) {
    return (
      <View style={style}>
        {Array.from({ length: lines }).map((_, index) => {
          const isLastLine = index === lines - 1;
          const lineWidth = isLastLine ? `${lastLineWidth}%` : '100%';

          return (
            <Animated.View
              key={index}
              style={[
                styles.base,
                styles.text,
                {
                  backgroundColor: baseColor,
                  width: lineWidth,
                  height: height || 14,
                  borderRadius: borderRadius.xs,
                  marginBottom: isLastLine ? 0 : lineSpacing,
                },
                shimmerStyle,
              ]}
            />
          );
        })}
      </View>
    );
  }

  // Single skeleton
  const skeletonStyle = useMemo<ViewStyle>(() => {
    const baseStyle: ViewStyle = {
      backgroundColor: baseColor,
    };

    switch (variant) {
      case 'text':
        return {
          ...baseStyle,
          width: width || '100%',
          height: height || 14,
          borderRadius: borderRadius.xs,
        };

      case 'circle':
        const size = height || width || 40;
        return {
          ...baseStyle,
          width: size,
          height: size,
          borderRadius: (typeof size === 'number' ? size : 40) / 2,
        };

      case 'rounded':
        return {
          ...baseStyle,
          width: width || '100%',
          height: height || 40,
          borderRadius: radius ?? borderRadius.lg,
        };

      case 'rect':
      default:
        return {
          ...baseStyle,
          width: width || '100%',
          height: height || 40,
          borderRadius: radius ?? borderRadius.sm,
        };
    }
  }, [variant, width, height, radius, baseColor]);

  return (
    <Animated.View
      style={[
        styles.base,
        skeletonStyle,
        shimmerStyle,
        style,
      ]}
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  text: {
    // Text-specific styles applied inline
  },
});

// =============================================================================
// SKELETON PRESETS
// =============================================================================

// Avatar skeleton
export const AvatarSkeleton: React.FC<{ size?: number; style?: ViewStyle }> = ({
  size = 40,
  style,
}) => (
  <Skeleton variant="circle" height={size} style={style} />
);

// Text block skeleton
export const TextSkeleton: React.FC<{
  lines?: number;
  lineHeight?: number;
  style?: ViewStyle;
}> = ({
  lines = 3,
  lineHeight = 14,
  style,
}) => (
  <Skeleton variant="text" lines={lines} height={lineHeight} style={style} />
);

// Card skeleton
export const CardSkeleton: React.FC<{
  height?: number;
  style?: ViewStyle;
}> = ({
  height = 100,
  style,
}) => (
  <Skeleton variant="rounded" height={height} radius={borderRadius.lg} style={style} />
);

// Button skeleton
export const ButtonSkeleton: React.FC<{
  width?: number | string;
  style?: ViewStyle;
}> = ({
  width = '100%',
  style,
}) => (
  <Skeleton variant="rounded" width={width} height={44} radius={borderRadius.lg} style={style} />
);

// List item skeleton
export const ListItemSkeleton: React.FC<{
  hasAvatar?: boolean;
  hasSubtitle?: boolean;
  style?: ViewStyle;
}> = ({
  hasAvatar = true,
  hasSubtitle = true,
  style,
}) => {
  const colors = useThemeColors();

  return (
    <View style={[listItemStyles.container, style]}>
      {hasAvatar && (
        <AvatarSkeleton size={40} style={listItemStyles.avatar} />
      )}
      <View style={listItemStyles.content}>
        <Skeleton variant="text" width="70%" height={16} />
        {hasSubtitle && (
          <Skeleton
            variant="text"
            width="50%"
            height={12}
            style={listItemStyles.subtitle}
          />
        )}
      </View>
      <Skeleton variant="rect" width={60} height={16} />
    </View>
  );
};

const listItemStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  avatar: {
    marginRight: spacing[3],
  },
  content: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing[1],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Skeleton;
