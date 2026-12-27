/**
 * HydrationGate Component
 * Shows a loading screen until critical stores have hydrated from AsyncStorage.
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Text,
  useColorScheme,
} from 'react-native';
import { storeRegistry } from '../store/core/storeRegistry';

// =============================================================================
// CONSTANTS
// =============================================================================

/** Maximum time to wait for hydration before showing app anyway */
const HYDRATION_TIMEOUT_MS = 5000; // 5 seconds

/**
 * Critical stores that must hydrate before showing app.
 */
const CRITICAL_STORES = ['featureFlags', 'settings', 'accounts', 'expenses'];

// =============================================================================
// TYPES
// =============================================================================

interface HydrationGateProps {
  children: React.ReactNode;
  criticalStores?: string[];
  LoadingComponent?: React.ComponentType;
}

// =============================================================================
// DEFAULT LOADING SCREEN
// =============================================================================

const DefaultLoadingScreen: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          opacity: fadeAnim,
        },
      ]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: isDark ? '#F8FAFC' : '#1F2937' }]}>
          Elephinance
        </Text>
        <Text style={[styles.tagline, { color: isDark ? '#94A3B8' : '#6B7280' }]}>
          Your money never forgets
        </Text>
        <ActivityIndicator size="large" color="#8B5CF6" style={styles.loader} />
      </View>
    </Animated.View>
  );
};

// =============================================================================
// HYDRATION GATE COMPONENT
// =============================================================================

export const HydrationGate: React.FC<HydrationGateProps> = ({
  children,
  criticalStores = CRITICAL_STORES,
  LoadingComponent = DefaultLoadingScreen,
}) => {
  const [isReady, setIsReady] = useState(false);
  const hasStarted = useRef(false);

  useEffect(() => {
    // Prevent double execution from strict mode
    if (hasStarted.current) return;
    hasStarted.current = true;

    let timeoutId: ReturnType<typeof setTimeout>;

    const checkHydration = async () => {
      if (__DEV__) {
        console.log('[HydrationGate] Starting hydration check');
      }

      // Set timeout fallback
      timeoutId = setTimeout(() => {
        console.warn('[HydrationGate] Timeout reached, showing app anyway');
        setIsReady(true);
      }, HYDRATION_TIMEOUT_MS);

      try {
        // Check each store
        for (const storeName of criticalStores) {
          // Wait for store to be registered
          let attempts = 0;
          while (!storeRegistry.getStoreNames().includes(storeName) && attempts < 100) {
            await new Promise(r => setTimeout(r, 50));
            attempts++;
          }

          // Wait for hydration if registered
          if (storeRegistry.getStoreNames().includes(storeName)) {
            if (!storeRegistry.isHydrated(storeName)) {
              if (__DEV__) {
                console.log(`[HydrationGate] Waiting for ${storeName} hydration...`);
              }
              await storeRegistry.waitForHydration(storeName);
            }
            if (__DEV__) {
              console.log(`[HydrationGate] ${storeName} ready`);
            }
          }
        }

        clearTimeout(timeoutId);
        if (__DEV__) {
          console.log('[HydrationGate] All stores ready, showing app');
        }
        setIsReady(true);
      } catch (error) {
        console.error('[HydrationGate] Error:', error);
        clearTimeout(timeoutId);
        setIsReady(true);
      }
    };

    checkHydration();

    return () => {
      clearTimeout(timeoutId);
    };
  }, []); // Empty deps - run once only

  if (!isReady) {
    return <LoadingComponent />;
  }

  return <>{children}</>;
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    marginBottom: 48,
  },
  loader: {
    marginTop: 24,
  },
});

declare const __DEV__: boolean;

export default HydrationGate;
