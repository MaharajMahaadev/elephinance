/**
 * Spacer Component
 * Flexible spacing utility component
 */

import React, { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';
import { spacing as spacingTokens } from '../../theme/tokens';

// =============================================================================
// TYPES
// =============================================================================

export type SpacerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export type SpacerDirection = 'horizontal' | 'vertical';

export interface SpacerProps {
  /**
   * Spacer size (preset or number)
   * @default 'md'
   */
  size?: SpacerSize | number;

  /**
   * Spacer direction
   * @default 'vertical'
   */
  direction?: SpacerDirection;

  /**
   * Take remaining space (flex: 1)
   * @default false
   */
  flex?: boolean;

  /**
   * Custom style override
   */
  style?: ViewStyle;
}

// =============================================================================
// SIZE CONFIGURATIONS
// =============================================================================

const sizeConfig: Record<SpacerSize, number> = {
  xs: spacingTokens[1],   // 4px
  sm: spacingTokens[2],   // 8px
  md: spacingTokens[4],   // 16px
  lg: spacingTokens[6],   // 24px
  xl: spacingTokens[8],   // 32px
  '2xl': spacingTokens[12], // 48px
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Spacer: React.FC<SpacerProps> = ({
  size = 'md',
  direction = 'vertical',
  flex = false,
  style,
}) => {
  const spacerStyle = useMemo<ViewStyle>(() => {
    if (flex) {
      return { flex: 1 };
    }

    const spacerSize = typeof size === 'number' ? size : sizeConfig[size];

    if (direction === 'horizontal') {
      return { width: spacerSize };
    }

    return { height: spacerSize };
  }, [size, direction, flex]);

  return <View style={[spacerStyle, style]} />;
};

// =============================================================================
// CONVENIENCE COMPONENTS
// =============================================================================

// Horizontal spacers
export const HorizontalSpacer: React.FC<Omit<SpacerProps, 'direction'>> = (props) => (
  <Spacer direction="horizontal" {...props} />
);

// Vertical spacers
export const VerticalSpacer: React.FC<Omit<SpacerProps, 'direction'>> = (props) => (
  <Spacer direction="vertical" {...props} />
);

// Flex spacer (takes remaining space)
export const FlexSpacer: React.FC<Omit<SpacerProps, 'flex' | 'size'>> = (props) => (
  <Spacer flex {...props} />
);

// Fixed size convenience components
export const SpacerXS: React.FC<Omit<SpacerProps, 'size'>> = (props) => (
  <Spacer size="xs" {...props} />
);

export const SpacerSM: React.FC<Omit<SpacerProps, 'size'>> = (props) => (
  <Spacer size="sm" {...props} />
);

export const SpacerMD: React.FC<Omit<SpacerProps, 'size'>> = (props) => (
  <Spacer size="md" {...props} />
);

export const SpacerLG: React.FC<Omit<SpacerProps, 'size'>> = (props) => (
  <Spacer size="lg" {...props} />
);

export const SpacerXL: React.FC<Omit<SpacerProps, 'size'>> = (props) => (
  <Spacer size="xl" {...props} />
);

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Spacer;
