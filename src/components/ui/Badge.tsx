/**
 * Badge Component
 * Matching Railway/shadcn pattern exactly:
 * - border-{color}/40, bg-{color}/10, text-{color}
 * - rounded-full, px-2, py-0, text-[11px], leading-tight, font-medium
 */

import React from 'react';
import { View, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useThemeColors } from '../../theme';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type BadgeVariant = 'soft' | 'solid' | 'outline';

export type BadgeColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'purple'
  | 'pink'
  | 'cyan'
  | 'income'
  | 'expense';

export type BadgeSize = 'xs' | 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  count?: number;
  maxCount?: number;
  dot?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

// =============================================================================
// SIZE CONFIG - Matching: px-2, py-0, text-[0.6875rem], leading-tight
// =============================================================================

const SIZE_CONFIG: Record<BadgeSize, {
  paddingH: number;
  paddingV: number;
  fontSize: number;
  lineHeight: number;
  dotSize: number;
}> = {
  xs: {
    paddingH: 6,
    paddingV: 1,
    fontSize: 10,
    lineHeight: 12,
    dotSize: 5,
  },
  sm: {
    paddingH: 8,      // px-2 = 8px
    paddingV: 2,      // py-0 but need tiny bit for RN
    fontSize: 11,     // text-[0.6875rem] = 11px
    lineHeight: 14,   // leading-tight ≈ 1.25
    dotSize: 6,
  },
  md: {
    paddingH: 10,
    paddingV: 3,
    fontSize: 12,
    lineHeight: 16,
    dotSize: 8,
  },
};

// =============================================================================
// COLORS - HSL values from Benchmark globals.css
// =============================================================================

const COLORS: Record<BadgeColor, string> = {
  default: '#6B7280',     // gray-500
  primary: '#00B2FF',     // your primary
  secondary: '#71717A',   // zinc-500
  success: '#22C55E',     // hsl(142 76% 36%) ≈ green
  warning: '#F59E0B',     // hsl(38 92% 50%) ≈ amber
  error: '#EF4444',       // hsl(0 84% 60%) ≈ red
  info: '#3B82F6',        // hsl(209 100% 53%) ≈ blue
  purple: '#A855F7',
  pink: '#EC4899',
  cyan: '#06B6D4',
  income: '#22C55E',
  expense: '#EF4444',
};

// =============================================================================
// HELPERS
// =============================================================================

const hexToRgba = (hex: string, alpha: number): string => {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Badge: React.FC<BadgeProps> = ({
  variant = 'soft',
  color = 'default',
  size = 'sm',
  count,
  maxCount = 99,
  dot = false,
  style,
  children,
}) => {
  const themeColors = useThemeColors();
  const config = SIZE_CONFIG[size];
  const baseColor = COLORS[color] || COLORS.default;

  // Soft variant: bg-{color}/10, border-{color}/40, text-{color}
  const bgColor = variant === 'soft' ? hexToRgba(baseColor, 0.1) :
                  variant === 'solid' ? baseColor : 'transparent';

  const borderColor = variant === 'soft' ? hexToRgba(baseColor, 0.4) :
                      variant === 'outline' ? hexToRgba(baseColor, 0.4) : 'transparent';

  const textColor = variant === 'solid' ? '#FFFFFF' : baseColor;

  // Dot badge
  if (dot) {
    return (
      <View
        style={[
          {
            width: config.dotSize,
            height: config.dotSize,
            borderRadius: config.dotSize / 2,
            backgroundColor: baseColor,
          },
          style,
        ]}
      />
    );
  }

  // Count badge
  if (count !== undefined) {
    const displayCount = count > maxCount ? `${maxCount}+` : String(count);

    return (
      <View
        style={[
          styles.badge,
          {
            paddingHorizontal: config.paddingH,
            paddingVertical: config.paddingV,
            backgroundColor: bgColor,
            borderColor: borderColor,
            borderWidth: 1,
          },
          style,
        ]}
      >
        <Text
          style={[
            styles.text,
            {
              fontSize: config.fontSize,
              lineHeight: config.lineHeight,
              color: textColor,
            },
          ]}
        >
          {displayCount}
        </Text>
      </View>
    );
  }

  // Text badge
  return (
    <View
      style={[
        styles.badge,
        {
          paddingHorizontal: config.paddingH,
          paddingVertical: config.paddingV,
          backgroundColor: bgColor,
          borderColor: borderColor,
          borderWidth: 1,
        },
        style,
      ]}
    >
      {typeof children === 'string' ? (
        <Text
          style={[
            styles.text,
            {
              fontSize: config.fontSize,
              lineHeight: config.lineHeight,
              color: textColor,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999, // rounded-full
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '500', // font-medium
    textAlign: 'center',
  } as TextStyle,
});

// =============================================================================
// CONVENIENCE EXPORTS
// =============================================================================

export const StatusBadge: React.FC<Omit<BadgeProps, 'dot' | 'count'>> = (props) => (
  <Badge {...props} />
);

export const CountBadge: React.FC<Omit<BadgeProps, 'children' | 'dot'> & { count: number }> = (props) => (
  <Badge {...props} />
);

export const DotBadge: React.FC<Omit<BadgeProps, 'children' | 'count'>> = (props) => (
  <Badge dot {...props} />
);

export default Badge;
