/**
 * Theme Hooks for Elephinance.
 * Comprehensive theme management with system theme detection.
 */

import { useCallback, useMemo, useEffect, useState } from 'react';
import { Appearance, ColorSchemeName, useColorScheme } from 'react-native';
import type { Theme, ThemeColors } from '../types';
import { useSettingsStore } from '../store/slices/settings';
import { useFeatureEnabled } from './useFeatureEnabled';

// ============================================================================
// Theme Colors
// ============================================================================

/**
 * Light theme colors.
 */
export const LIGHT_THEME_COLORS: ThemeColors = {
  primary: '#6366F1', // Indigo
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  secondary: '#8B5CF6', // Purple
  accent: '#06B6D4', // Cyan
  background: '#FFFFFF',
  surface: '#F8FAFC',
  surfaceVariant: '#F1F5F9',
  error: '#EF4444',
  errorContainer: '#FEE2E2',
  warning: '#F59E0B',
  warningContainer: '#FEF3C7',
  success: '#10B981',
  successContainer: '#D1FAE5',
  info: '#3B82F6',
  infoContainer: '#DBEAFE',
  text: '#1E293B',
  textSecondary: '#64748B',
  textDisabled: '#94A3B8',
  textInverse: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  divider: '#E2E8F0',
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  ripple: 'rgba(99, 102, 241, 0.12)',
};

/**
 * Dark theme colors.
 */
export const DARK_THEME_COLORS: ThemeColors = {
  primary: '#818CF8', // Indigo (lighter for dark bg)
  primaryLight: '#A5B4FC',
  primaryDark: '#6366F1',
  secondary: '#A78BFA', // Purple (lighter)
  accent: '#22D3EE', // Cyan (lighter)
  background: '#0F172A',
  surface: '#1E293B',
  surfaceVariant: '#334155',
  error: '#F87171',
  errorContainer: '#7F1D1D',
  warning: '#FBBF24',
  warningContainer: '#78350F',
  success: '#34D399',
  successContainer: '#064E3B',
  info: '#60A5FA',
  infoContainer: '#1E3A8A',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textDisabled: '#64748B',
  textInverse: '#1E293B',
  border: '#334155',
  borderLight: '#475569',
  divider: '#334155',
  shadow: 'rgba(0, 0, 0, 0.3)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  ripple: 'rgba(129, 140, 248, 0.12)',
};

// ============================================================================
// System Theme Detection
// ============================================================================

/**
 * Get the current system color scheme.
 * @returns 'light' | 'dark'
 */
export function getSystemColorScheme(): 'light' | 'dark' {
  const colorScheme = Appearance.getColorScheme();
  return colorScheme === 'dark' ? 'dark' : 'light';
}

/**
 * Hook to track system color scheme changes.
 * @returns Current system color scheme
 */
export function useSystemColorScheme(): 'light' | 'dark' {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? 'dark' : 'light';
}

// ============================================================================
// Theme Hooks
// ============================================================================

/**
 * Main theme hook that provides complete theme functionality.
 *
 * @returns Theme state and actions
 *
 * @example
 * ```tsx
 * function App() {
 *   const { colors, isDark, setTheme, toggleTheme } = useTheme();
 *
 *   return (
 *     <View style={{ backgroundColor: colors.background }}>
 *       <Text style={{ color: colors.text }}>Hello!</Text>
 *       <Button onPress={toggleTheme}>
 *         {isDark ? 'Switch to Light' : 'Switch to Dark'}
 *       </Button>
 *     </View>
 *   );
 * }
 * ```
 */
export function useTheme() {
  const themeSetting = useSettingsStore((state) => state.theme);
  const setThemeSetting = useSettingsStore((state) => state.setTheme);
  const systemColorScheme = useSystemColorScheme();
  const isDarkModeEnabled = useFeatureEnabled('darkMode');

  // Determine actual theme based on setting and system
  const resolvedTheme = useMemo((): 'light' | 'dark' => {
    // If dark mode feature is disabled, always use light
    if (!isDarkModeEnabled) {
      return 'light';
    }

    if (themeSetting === 'system') {
      return systemColorScheme;
    }
    return themeSetting;
  }, [themeSetting, systemColorScheme, isDarkModeEnabled]);

  // Get colors for current theme
  const colors = useMemo((): ThemeColors => {
    return resolvedTheme === 'dark' ? DARK_THEME_COLORS : LIGHT_THEME_COLORS;
  }, [resolvedTheme]);

  // Theme actions
  const setTheme = useCallback(
    (theme: Theme) => {
      if (!isDarkModeEnabled && theme === 'dark') {
        // Can't set dark mode if feature is disabled
        return;
      }
      setThemeSetting(theme);
    },
    [setThemeSetting, isDarkModeEnabled]
  );

  const toggleTheme = useCallback(() => {
    if (!isDarkModeEnabled) {
      return;
    }

    if (themeSetting === 'system') {
      // When on system, toggle to opposite of current
      setThemeSetting(systemColorScheme === 'dark' ? 'light' : 'dark');
    } else {
      setThemeSetting(themeSetting === 'dark' ? 'light' : 'dark');
    }
  }, [themeSetting, systemColorScheme, setThemeSetting, isDarkModeEnabled]);

  const cycleTheme = useCallback(() => {
    if (!isDarkModeEnabled) {
      return;
    }

    // Cycle through: light -> dark -> system -> light
    const themeOrder: Theme[] = ['light', 'dark', 'system'];
    const currentIndex = themeOrder.indexOf(themeSetting);
    const nextIndex = (currentIndex + 1) % themeOrder.length;
    setThemeSetting(themeOrder[nextIndex]);
  }, [themeSetting, setThemeSetting, isDarkModeEnabled]);

  return useMemo(
    () => ({
      // Current state
      theme: themeSetting,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      isLight: resolvedTheme === 'light',
      isSystem: themeSetting === 'system',
      systemTheme: systemColorScheme,
      colors,
      // Feature flag
      isDarkModeEnabled,
      // Actions
      setTheme,
      toggleTheme,
      cycleTheme,
      setLight: () => setTheme('light'),
      setDark: () => setTheme('dark'),
      setSystem: () => setTheme('system'),
    }),
    [
      themeSetting,
      resolvedTheme,
      systemColorScheme,
      colors,
      isDarkModeEnabled,
      setTheme,
      toggleTheme,
      cycleTheme,
    ]
  );
}

/**
 * Hook to get just the current theme colors.
 * More lightweight than useTheme when you only need colors.
 *
 * @returns Theme colors
 */
export function useThemeColors(): ThemeColors {
  const themeSetting = useSettingsStore((state) => state.theme);
  const systemColorScheme = useSystemColorScheme();
  const isDarkModeEnabled = useFeatureEnabled('darkMode');

  return useMemo(() => {
    if (!isDarkModeEnabled) {
      return LIGHT_THEME_COLORS;
    }

    const isDark =
      themeSetting === 'system'
        ? systemColorScheme === 'dark'
        : themeSetting === 'dark';

    return isDark ? DARK_THEME_COLORS : LIGHT_THEME_COLORS;
  }, [themeSetting, systemColorScheme, isDarkModeEnabled]);
}

/**
 * Hook to check if dark mode is currently active.
 *
 * @returns Boolean indicating if dark mode is active
 */
export function useIsDarkMode(): boolean {
  const themeSetting = useSettingsStore((state) => state.theme);
  const systemColorScheme = useSystemColorScheme();
  const isDarkModeEnabled = useFeatureEnabled('darkMode');

  return useMemo(() => {
    if (!isDarkModeEnabled) {
      return false;
    }

    if (themeSetting === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeSetting === 'dark';
  }, [themeSetting, systemColorScheme, isDarkModeEnabled]);
}

/**
 * Hook to get the current theme setting (not resolved).
 *
 * @returns Current theme setting
 */
export function useThemeSetting(): Theme {
  return useSettingsStore((state) => state.theme);
}

/**
 * Hook to get theme toggle action.
 *
 * @returns Theme toggle function
 */
export function useToggleTheme(): () => void {
  const { toggleTheme } = useTheme();
  return toggleTheme;
}

// ============================================================================
// Color Utilities
// ============================================================================

/**
 * Get a specific color from the current theme.
 *
 * @param colorKey - Key of the color to get
 * @returns Color value
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const primaryColor = useThemeColor('primary');
 *   return <View style={{ backgroundColor: primaryColor }} />;
 * }
 * ```
 */
export function useThemeColor<K extends keyof ThemeColors>(colorKey: K): ThemeColors[K] {
  const colors = useThemeColors();
  return colors[colorKey];
}

/**
 * Hook to get multiple theme colors.
 *
 * @param colorKeys - Array of color keys to get
 * @returns Object with requested colors
 */
export function useThemeColorSet<K extends keyof ThemeColors>(
  colorKeys: K[]
): Pick<ThemeColors, K> {
  const colors = useThemeColors();
  return useMemo(() => {
    const result = {} as Pick<ThemeColors, K>;
    for (const key of colorKeys) {
      result[key] = colors[key];
    }
    return result;
  }, [colors, colorKeys]);
}

// ============================================================================
// Status Bar Hook
// ============================================================================

/**
 * Hook for status bar styling based on theme.
 *
 * @returns Status bar configuration
 */
export function useStatusBarStyle() {
  const isDark = useIsDarkMode();
  const colors = useThemeColors();

  return useMemo(
    () => ({
      barStyle: isDark ? ('light-content' as const) : ('dark-content' as const),
      backgroundColor: colors.background,
      translucent: true,
    }),
    [isDark, colors.background]
  );
}

// ============================================================================
// System Theme Listener
// ============================================================================

/**
 * Hook to listen for system theme changes and trigger callbacks.
 *
 * @param onChange - Callback when system theme changes
 */
export function useSystemThemeListener(
  onChange: (scheme: 'light' | 'dark') => void
): void {
  const [currentScheme, setCurrentScheme] = useState(getSystemColorScheme);

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      const newScheme = colorScheme === 'dark' ? 'dark' : 'light';
      if (newScheme !== currentScheme) {
        setCurrentScheme(newScheme);
        onChange(newScheme);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [currentScheme, onChange]);
}

// ============================================================================
// Theme Context Types (for future context provider)
// ============================================================================

/**
 * Theme context value type.
 */
export interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  isDark: boolean;
  isLight: boolean;
  isSystem: boolean;
  systemTheme: 'light' | 'dark';
  colors: ThemeColors;
  isDarkModeEnabled: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  cycleTheme: () => void;
  setLight: () => void;
  setDark: () => void;
  setSystem: () => void;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get appropriate text color for a given background.
 *
 * @param backgroundColor - Background color
 * @param colors - Theme colors
 * @returns Appropriate text color
 */
export function getContrastTextColor(
  backgroundColor: string,
  colors: ThemeColors
): string {
  // Simple check for common dark backgrounds
  const darkBackgrounds = [
    colors.primary,
    colors.primaryDark,
    colors.secondary,
    colors.error,
    colors.success,
    colors.info,
    colors.background, // For dark mode
  ];

  // For simplicity, return inverse text for dark backgrounds
  // A more accurate implementation would calculate luminance
  if (darkBackgrounds.includes(backgroundColor)) {
    return colors.textInverse;
  }
  return colors.text;
}

/**
 * Apply alpha to a color.
 *
 * @param color - Base color (hex)
 * @param alpha - Alpha value (0-1)
 * @returns RGBA color string
 */
export function withAlpha(color: string, alpha: number): string {
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  // Handle rgb/rgba - just return with new alpha
  if (color.startsWith('rgb')) {
    const match = color.match(/\d+/g);
    if (match && match.length >= 3) {
      return `rgba(${match[0]}, ${match[1]}, ${match[2]}, ${alpha})`;
    }
  }
  return color;
}

/**
 * Create elevation shadow style based on theme.
 *
 * @param elevation - Elevation level (0-5)
 * @param colors - Theme colors
 * @returns Shadow style object
 */
export function createElevationStyle(elevation: number, colors: ThemeColors) {
  const shadowOpacity = 0.1 + elevation * 0.03;
  const shadowRadius = 1 + elevation * 2;
  const shadowOffset = { width: 0, height: elevation };

  return {
    shadowColor: colors.shadow,
    shadowOffset,
    shadowOpacity,
    shadowRadius,
    elevation,
  };
}
