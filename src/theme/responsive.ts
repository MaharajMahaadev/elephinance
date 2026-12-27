/**
 * Responsive Utilities - Handle different Android screen sizes
 * Elephinance Design System
 */

import { Dimensions, PixelRatio, Platform, ScaledSize } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { breakpoints } from './tokens';

// =============================================================================
// SCREEN DIMENSIONS
// =============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (design reference - standard phone)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// =============================================================================
// SCREEN SIZE CATEGORIES
// =============================================================================

export type ScreenSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export const getScreenSize = (width: number = SCREEN_WIDTH): ScreenSize => {
  if (width < breakpoints.xs) return 'xs';
  if (width < breakpoints.sm) return 'xs';
  if (width < breakpoints.md) return 'sm';
  if (width < breakpoints.lg) return 'md';
  if (width < breakpoints.xl) return 'lg';
  if (width < breakpoints['2xl']) return 'xl';
  return '2xl';
};

export const isSmallScreen = (width: number = SCREEN_WIDTH): boolean => {
  return width < breakpoints.sm;
};

export const isLargeScreen = (width: number = SCREEN_WIDTH): boolean => {
  return width >= breakpoints.lg;
};

export const isTablet = (width: number = SCREEN_WIDTH): boolean => {
  return width >= breakpoints.xl;
};

// =============================================================================
// DIMENSION HOOKS
// =============================================================================

interface ScreenDimensions {
  width: number;
  height: number;
  scale: number;
  fontScale: number;
  isLandscape: boolean;
  isPortrait: boolean;
  screenSize: ScreenSize;
  isSmall: boolean;
  isLarge: boolean;
  isTablet: boolean;
}

/**
 * Hook to get current screen dimensions with reactive updates
 */
export const useScreenDimensions = (): ScreenDimensions => {
  const [dimensions, setDimensions] = useState<ScaledSize>(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription.remove();
  }, []);

  return useMemo(() => ({
    width: dimensions.width,
    height: dimensions.height,
    scale: dimensions.scale,
    fontScale: dimensions.fontScale,
    isLandscape: dimensions.width > dimensions.height,
    isPortrait: dimensions.height > dimensions.width,
    screenSize: getScreenSize(dimensions.width),
    isSmall: isSmallScreen(dimensions.width),
    isLarge: isLargeScreen(dimensions.width),
    isTablet: isTablet(dimensions.width),
  }), [dimensions]);
};

/**
 * Hook to get just the screen size category
 */
export const useScreenSize = (): ScreenSize => {
  const { screenSize } = useScreenDimensions();
  return screenSize;
};

// =============================================================================
// RESPONSIVE VALUE SELECTION
// =============================================================================

type ResponsiveValue<T> = {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
  '2xl'?: T;
  base: T;
};

/**
 * Select a value based on current screen size
 */
export const getResponsiveValue = <T>(
  values: ResponsiveValue<T>,
  screenWidth: number = SCREEN_WIDTH
): T => {
  const size = getScreenSize(screenWidth);
  const orderedSizes: ScreenSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = orderedSizes.indexOf(size);

  // Find the closest defined value (current or smaller)
  for (let i = currentIndex; i >= 0; i--) {
    const sizeKey = orderedSizes[i];
    if (values[sizeKey] !== undefined) {
      return values[sizeKey] as T;
    }
  }

  return values.base;
};

/**
 * Hook to get a responsive value that updates on screen size change
 */
export const useResponsiveValue = <T>(values: ResponsiveValue<T>): T => {
  const { width } = useScreenDimensions();
  return useMemo(() => getResponsiveValue(values, width), [values, width]);
};

/**
 * Simplified responsive value hook with just sm/md/lg breakpoints
 */
export const useResponsive = <T>(sm: T, md: T, lg: T): T => {
  const { screenSize } = useScreenDimensions();

  return useMemo(() => {
    switch (screenSize) {
      case 'xs':
      case 'sm':
        return sm;
      case 'md':
        return md;
      default:
        return lg;
    }
  }, [screenSize, sm, md, lg]);
};

// =============================================================================
// SCALING UTILITIES
// =============================================================================

/**
 * Scale a size proportionally to screen width
 * Based on a 375px design reference
 */
export const scaleWidth = (size: number): number => {
  return Math.round((SCREEN_WIDTH / BASE_WIDTH) * size);
};

/**
 * Scale a size proportionally to screen height
 * Based on an 812px design reference
 */
export const scaleHeight = (size: number): number => {
  return Math.round((SCREEN_HEIGHT / BASE_HEIGHT) * size);
};

/**
 * Scale a size using the smaller of width or height scale
 * Useful for elements that should scale proportionally
 */
export const scale = (size: number): number => {
  const widthScale = SCREEN_WIDTH / BASE_WIDTH;
  const heightScale = SCREEN_HEIGHT / BASE_HEIGHT;
  return Math.round(Math.min(widthScale, heightScale) * size);
};

/**
 * Moderate scale - a balanced scaling that doesn't grow too fast
 * Good for fonts and spacing
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return Math.round(size + (scaleWidth(size) - size) * factor);
};

/**
 * Hook to get scaled size with reactive updates
 */
export const useScaledSize = (baseSize: number, moderate: boolean = true): number => {
  const { width } = useScreenDimensions();

  return useMemo(() => {
    if (moderate) {
      return Math.round(baseSize + ((width / BASE_WIDTH) * baseSize - baseSize) * 0.5);
    }
    return Math.round((width / BASE_WIDTH) * baseSize);
  }, [baseSize, moderate, width]);
};

// =============================================================================
// PERCENTAGE UTILITIES
// =============================================================================

/**
 * Get width as percentage of screen width
 */
export const wp = (percentage: number): number => {
  return Math.round((percentage / 100) * SCREEN_WIDTH);
};

/**
 * Get height as percentage of screen height
 */
export const hp = (percentage: number): number => {
  return Math.round((percentage / 100) * SCREEN_HEIGHT);
};

/**
 * Hook to get width percentage with reactive updates
 */
export const useWidthPercentage = (percentage: number): number => {
  const { width } = useScreenDimensions();
  return useMemo(() => Math.round((percentage / 100) * width), [percentage, width]);
};

/**
 * Hook to get height percentage with reactive updates
 */
export const useHeightPercentage = (percentage: number): number => {
  const { height } = useScreenDimensions();
  return useMemo(() => Math.round((percentage / 100) * height), [percentage, height]);
};

// =============================================================================
// PIXEL DENSITY NORMALIZATION
// =============================================================================

const pixelRatio = PixelRatio.get();
const fontScale = PixelRatio.getFontScale();

/**
 * Normalize a size across different pixel densities
 */
export const normalize = (size: number): number => {
  if (pixelRatio >= 3) {
    return size; // High density (xxhdpi, xxxhdpi)
  } else if (pixelRatio >= 2) {
    return Math.round(size * 0.95); // Medium-high density (xhdpi)
  } else if (pixelRatio >= 1.5) {
    return Math.round(size * 0.9); // Medium density (hdpi)
  }
  return Math.round(size * 0.85); // Low density (mdpi)
};

/**
 * Normalize font size accounting for user's font scale preference
 */
export const normalizeFont = (size: number, allowScaling: boolean = true): number => {
  const newSize = normalize(size);
  if (allowScaling) {
    return Math.round(newSize * fontScale);
  }
  return newSize;
};

/**
 * Hook for normalized size
 */
export const useNormalizedSize = (size: number): number => {
  return useMemo(() => normalize(size), [size]);
};

// =============================================================================
// SAFE AREA UTILITIES
// =============================================================================

// Default safe area insets (will be overridden by SafeAreaProvider)
const DEFAULT_INSETS = {
  top: Platform.OS === 'android' ? 24 : 44,
  bottom: Platform.OS === 'android' ? 0 : 34,
  left: 0,
  right: 0,
};

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/**
 * Get static safe area insets (use useSafeAreaInsets from react-native-safe-area-context in components)
 */
export const getDefaultSafeAreaInsets = (): SafeAreaInsets => {
  return DEFAULT_INSETS;
};

// =============================================================================
// KEYBOARD UTILITIES
// =============================================================================

/**
 * Hook to track keyboard visibility and height
 */
export const useKeyboard = () => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    // Import Keyboard at runtime to avoid issues
    const { Keyboard } = require('react-native');

    const showListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e: { endCoordinates: { height: number } }) => {
        setKeyboardHeight(e.endCoordinates.height);
        setIsKeyboardVisible(true);
      }
    );

    const hideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  const dismissKeyboard = useCallback(() => {
    const { Keyboard } = require('react-native');
    Keyboard.dismiss();
  }, []);

  return {
    keyboardHeight,
    isKeyboardVisible,
    dismissKeyboard,
  };
};

// =============================================================================
// LAYOUT HELPERS
// =============================================================================

/**
 * Calculate optimal number of columns for a grid based on screen width
 */
export const getOptimalColumns = (
  minItemWidth: number,
  maxColumns: number = 4,
  gap: number = 16
): number => {
  const availableWidth = SCREEN_WIDTH - (gap * 2); // Account for horizontal padding
  const possibleColumns = Math.floor((availableWidth + gap) / (minItemWidth + gap));
  return Math.min(Math.max(possibleColumns, 1), maxColumns);
};

/**
 * Hook to get optimal grid columns
 */
export const useOptimalColumns = (
  minItemWidth: number,
  maxColumns: number = 4,
  gap: number = 16
): number => {
  const { width } = useScreenDimensions();

  return useMemo(() => {
    const availableWidth = width - (gap * 2);
    const possibleColumns = Math.floor((availableWidth + gap) / (minItemWidth + gap));
    return Math.min(Math.max(possibleColumns, 1), maxColumns);
  }, [width, minItemWidth, maxColumns, gap]);
};

/**
 * Calculate item width for a grid with equal-sized items
 */
export const getGridItemWidth = (
  columns: number,
  gap: number = 16,
  horizontalPadding: number = 16
): number => {
  const totalGapWidth = gap * (columns - 1);
  const totalPadding = horizontalPadding * 2;
  return Math.floor((SCREEN_WIDTH - totalPadding - totalGapWidth) / columns);
};

/**
 * Hook to get grid item width
 */
export const useGridItemWidth = (
  columns: number,
  gap: number = 16,
  horizontalPadding: number = 16
): number => {
  const { width } = useScreenDimensions();

  return useMemo(() => {
    const totalGapWidth = gap * (columns - 1);
    const totalPadding = horizontalPadding * 2;
    return Math.floor((width - totalPadding - totalGapWidth) / columns);
  }, [width, columns, gap, horizontalPadding]);
};

// =============================================================================
// ORIENTATION UTILITIES
// =============================================================================

export type Orientation = 'portrait' | 'landscape';

/**
 * Get current orientation
 */
export const getOrientation = (): Orientation => {
  return SCREEN_WIDTH < SCREEN_HEIGHT ? 'portrait' : 'landscape';
};

/**
 * Hook to track orientation changes
 */
export const useOrientation = (): Orientation => {
  const { isLandscape } = useScreenDimensions();
  return isLandscape ? 'landscape' : 'portrait';
};

// =============================================================================
// DEVICE CHECKS
// =============================================================================

/**
 * Check if device has a notch (approximate)
 */
export const hasNotch = (): boolean => {
  if (Platform.OS === 'android') {
    // Most modern Android devices have some form of notch/punch hole
    return SCREEN_HEIGHT / SCREEN_WIDTH > 2;
  }
  // iOS devices with notch have aspect ratio > 2
  return SCREEN_HEIGHT / SCREEN_WIDTH > 2;
};

/**
 * Check device pixel density category
 */
export const getPixelDensityCategory = (): 'low' | 'medium' | 'high' | 'xhigh' | 'xxhigh' => {
  if (pixelRatio >= 3.5) return 'xxhigh';
  if (pixelRatio >= 3) return 'xhigh';
  if (pixelRatio >= 2) return 'high';
  if (pixelRatio >= 1.5) return 'medium';
  return 'low';
};

// =============================================================================
// EXPORTS
// =============================================================================

export const responsive = {
  // Dimensions
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  BASE_WIDTH,
  BASE_HEIGHT,
  pixelRatio,
  fontScale,

  // Screen size
  getScreenSize,
  isSmallScreen,
  isLargeScreen,
  isTablet,

  // Scaling
  scale,
  scaleWidth,
  scaleHeight,
  moderateScale,
  normalize,
  normalizeFont,

  // Percentages
  wp,
  hp,

  // Layout
  getOptimalColumns,
  getGridItemWidth,

  // Orientation
  getOrientation,
  hasNotch,
  getPixelDensityCategory,

  // Safe area
  getDefaultSafeAreaInsets,
} as const;
