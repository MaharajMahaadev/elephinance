/**
 * Divider Component
 * Visual separator for content sections
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type DividerOrientation = 'horizontal' | 'vertical';

export type DividerThickness = 'hairline' | 'thin' | 'thick';

export interface DividerProps {
  /**
   * Divider orientation
   * @default 'horizontal'
   */
  orientation?: DividerOrientation;

  /**
   * Divider thickness
   * @default 'hairline'
   */
  thickness?: DividerThickness;

  /**
   * Custom color override
   */
  color?: string;

  /**
   * Spacing (margin) around the divider
   * @default 0
   */
  spacing?: number;

  /**
   * Label text (centered on the divider)
   */
  label?: string;

  /**
   * Inset from edges (horizontal only)
   */
  inset?: number | { left?: number; right?: number };

  /**
   * Custom style override
   */
  style?: ViewStyle;
}

// =============================================================================
// THICKNESS CONFIGURATIONS
// =============================================================================

const thicknessConfig: Record<DividerThickness, number> = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  thick: 2,
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  thickness = 'hairline',
  color,
  spacing: spacingValue = 0,
  label,
  inset,
  style,
}) => {
  const colors = useThemeColors();
  const dividerColor = color || colors.divider;
  const dividerThickness = thicknessConfig[thickness];

  const insetStyle = useMemo<ViewStyle>(() => {
    if (!inset) return {};
    if (typeof inset === 'number') {
      return {
        marginLeft: inset,
        marginRight: inset,
      };
    }
    return {
      marginLeft: inset.left || 0,
      marginRight: inset.right || 0,
    };
  }, [inset]);

  const marginStyle = useMemo<ViewStyle>(() => {
    if (orientation === 'horizontal') {
      return {
        marginVertical: spacingValue,
      };
    }
    return {
      marginHorizontal: spacingValue,
    };
  }, [orientation, spacingValue]);

  // Divider with label
  if (label && orientation === 'horizontal') {
    return (
      <View style={[styles.labelContainer, marginStyle, style]}>
        <View
          style={[
            styles.labelLine,
            {
              backgroundColor: dividerColor,
              height: dividerThickness,
            },
          ]}
        />
        <Text
          variant="caption"
          color="muted"
          style={styles.label}
        >
          {label}
        </Text>
        <View
          style={[
            styles.labelLine,
            {
              backgroundColor: dividerColor,
              height: dividerThickness,
            },
          ]}
        />
      </View>
    );
  }

  // Simple divider
  if (orientation === 'horizontal') {
    return (
      <View
        style={[
          styles.horizontal,
          {
            backgroundColor: dividerColor,
            height: dividerThickness,
          },
          insetStyle,
          marginStyle,
          style,
        ]}
      />
    );
  }

  // Vertical divider
  return (
    <View
      style={[
        styles.vertical,
        {
          backgroundColor: dividerColor,
          width: dividerThickness,
        },
        marginStyle,
        style,
      ]}
    />
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  horizontal: {
    width: '100%',
  },
  vertical: {
    alignSelf: 'stretch',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  labelLine: {
    flex: 1,
  },
  label: {
    paddingHorizontal: spacing[3],
  },
});

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

export const HorizontalDivider: React.FC<Omit<DividerProps, 'orientation'>> = (props) => (
  <Divider orientation="horizontal" {...props} />
);

export const VerticalDivider: React.FC<Omit<DividerProps, 'orientation'>> = (props) => (
  <Divider orientation="vertical" {...props} />
);

// List divider with standard insets
export const ListDivider: React.FC<Omit<DividerProps, 'orientation' | 'inset'>> = (props) => (
  <Divider
    orientation="horizontal"
    inset={{ left: spacing[4] }}
    {...props}
  />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Divider;
