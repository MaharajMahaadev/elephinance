/**
 * Theme Context & Provider
 * Elephinance Design System
 */

import React, {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  useColorScheme,
  StatusBar,
  Platform,
  Appearance,
  ColorSchemeName,
} from 'react-native';
import {
  lightThemeColors,
  darkThemeColors,
  ThemeColors,
  tokens,
} from './tokens';

// =============================================================================
// TYPES
// =============================================================================

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Theme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  tokens: typeof tokens;
}

export interface ThemeContextValue {
  theme: Theme;
  themeMode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

// =============================================================================
// CONTEXT
// =============================================================================

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get the effective color scheme based on theme mode and system preference
 */
const getEffectiveColorScheme = (
  mode: ThemeMode,
  systemScheme: ColorSchemeName
): 'light' | 'dark' => {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
};

/**
 * Get colors for the given scheme
 */
const getColorsForScheme = (scheme: 'light' | 'dark'): ThemeColors => {
  return scheme === 'dark' ? darkThemeColors : lightThemeColors;
};

// =============================================================================
// PROVIDER
// =============================================================================

interface ThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
  onThemeChange?: (mode: ThemeMode, isDark: boolean) => void;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialMode = 'system',
  onThemeChange,
}) => {
  // Get system color scheme
  const systemColorScheme = useColorScheme();

  // Track theme mode with local state
  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialMode);

  // Calculate effective scheme
  const effectiveScheme = useMemo(
    () => getEffectiveColorScheme(themeMode, systemColorScheme),
    [themeMode, systemColorScheme]
  );

  const isDark = effectiveScheme === 'dark';
  const colors = useMemo(() => getColorsForScheme(effectiveScheme), [effectiveScheme]);

  // Create theme object
  const theme: Theme = useMemo(
    () => ({
      mode: themeMode,
      isDark,
      colors,
      tokens,
    }),
    [themeMode, isDark, colors]
  );

  // Set theme mode
  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
  }, []);

  // Toggle between light and dark (not system)
  const toggleTheme = useCallback(() => {
    setThemeModeState((current) => {
      if (current === 'system') {
        // If system, toggle to opposite of current system preference
        return systemColorScheme === 'dark' ? 'light' : 'dark';
      }
      return current === 'light' ? 'dark' : 'light';
    });
  }, [systemColorScheme]);

  // Notify on theme change
  useEffect(() => {
    onThemeChange?.(themeMode, isDark);
  }, [themeMode, isDark, onThemeChange]);

  // Update status bar
  useEffect(() => {
    StatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content', true);

    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(colors.statusBar, true);
      // Make status bar translucent for edge-to-edge
      StatusBar.setTranslucent(true);
    }
  }, [isDark, colors.statusBar]);

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(() => {
      // Force re-render when system theme changes (only matters in system mode)
      // useColorScheme hook handles this automatically
    });

    return () => subscription.remove();
  }, []);

  // Context value
  const contextValue: ThemeContextValue = useMemo(
    () => ({
      theme,
      themeMode,
      isDark,
      colors,
      setThemeMode,
      toggleTheme,
    }),
    [theme, themeMode, isDark, colors, setThemeMode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// =============================================================================
// HOOKS
// =============================================================================

/**
 * Get the full theme context
 */
export const useThemeContext = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};

/**
 * Get the full theme object
 */
export const useAppTheme = (): Theme => {
  const { theme } = useThemeContext();
  return theme;
};

/**
 * Get just the colors
 */
export const useThemeColors = (): ThemeColors => {
  const { colors } = useThemeContext();
  return colors;
};

/**
 * Check if dark mode is active
 */
export const useIsDarkMode = (): boolean => {
  const { isDark } = useThemeContext();
  return isDark;
};

/**
 * Get the current theme mode setting
 */
export const useThemeMode = (): ThemeMode => {
  const { themeMode } = useThemeContext();
  return themeMode;
};

/**
 * Get theme setters
 */
export const useThemeActions = () => {
  const { setThemeMode, toggleTheme } = useThemeContext();
  return { setThemeMode, toggleTheme };
};

/**
 * Get a specific color from the theme
 */
export const useThemeColor = <K extends keyof ThemeColors,>(
  colorKey: K
): ThemeColors[K] => {
  const { colors } = useThemeContext();
  return colors[colorKey];
};

/**
 * Get multiple colors from the theme
 */
export const useThemeColorSet = <K extends keyof ThemeColors,>(
  colorKeys: K[]
): Pick<ThemeColors, K> => {
  const { colors } = useThemeContext();
  return useMemo(() => {
    const result = {} as Pick<ThemeColors, K>;
    for (const key of colorKeys) {
      result[key] = colors[key];
    }
    return result;
  }, [colors, colorKeys]);
};

/**
 * Get a value based on current theme
 */
export const useThemedValue = <T,>(lightValue: T, darkValue: T): T => {
  const { isDark } = useThemeContext();
  return isDark ? darkValue : lightValue;
};

/**
 * Get the appropriate status bar style
 */
export const useStatusBarStyle = (): 'light-content' | 'dark-content' => {
  const { isDark } = useThemeContext();
  return isDark ? 'light-content' : 'dark-content';
};

/**
 * Get the system color scheme (bypassing theme mode)
 */
export const useSystemColorScheme = (): ColorSchemeName => {
  return useColorScheme();
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get contrast text color for a background
 */
export const getContrastTextColor = (
  backgroundColor: string,
  lightColor: string = '#FFFFFF',
  darkColor: string = '#000000'
): string => {
  // Simple luminance check
  const hex = backgroundColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Using relative luminance formula
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.5 ? darkColor : lightColor;
};

/**
 * Apply alpha/opacity to a color
 */
export const withAlpha = (color: string, alpha: number): string => {
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Handle rgb/rgba colors
  if (color.startsWith('rgb')) {
    const match = color.match(/[\d.]+/g);
    if (match && match.length >= 3) {
      const [r, g, b] = match;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  return color;
};

/**
 * Create an elevation style for Android
 */
export const createElevationStyle = (elevation: number, shadowColor: string = '#000') => {
  if (Platform.OS === 'android') {
    return { elevation };
  }

  // iOS shadow approximation
  return {
    shadowColor,
    shadowOffset: {
      width: 0,
      height: Math.round(elevation / 2),
    },
    shadowOpacity: 0.1 + elevation * 0.02,
    shadowRadius: elevation * 0.8,
  };
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default ThemeProvider;
