/**
 * BottomTabNavigator Component
 * Main bottom tab navigation with custom tab bar
 * Responsive design with adaptive sizing
 */

import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  IconHome,
  IconHomeFilled,
  IconReceipt,
  IconReceipt2,
  IconPlus,
  IconRepeat,
  IconRepeatOff,
  IconChartBar,
  IconChartPie,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../theme';
import { Text } from '../components/ui/Text';

// Lazy-loaded screens (HomeScreen is eager since it's the initial screen)
import {
  HomeScreen,
  ExpenseListScreen,
  SubscriptionListScreen,
  AnalyticsScreen,
} from './LazyScreens';

// =============================================================================
// TYPES
// =============================================================================

export type BottomTabParamList = {
  Home: undefined;
  Expenses: undefined;
  Add: undefined;
  Subscriptions: undefined;
  Analytics: undefined;
};

interface TabIconProps {
  name: keyof BottomTabParamList;
  focused: boolean;
  color: string;
  size: number;
}

// =============================================================================
// RESPONSIVE HELPERS
// =============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Adaptive sizes based on screen width
const getResponsiveSizes = () => {
  // Scale factor based on screen width (375 is iPhone SE/standard)
  const scale = Math.min(Math.max(SCREEN_WIDTH / 375, 0.9), 1.2);

  return {
    // Regular tabs
    iconSize: Math.round(22 * scale),
    labelSize: Math.round(10 * scale),

    // Add button - slightly larger than other icons
    addButtonSize: Math.round(56 * scale),
    addIconSize: Math.round(24 * scale),
  };
};

// =============================================================================
// ADD PLACEHOLDER (opens modal)
// =============================================================================

const AddPlaceholder = () => null;

// =============================================================================
// TAB ICONS
// =============================================================================

const TabIcon: React.FC<TabIconProps> = ({ name, focused, color, size }) => {
  const iconProps = {
    size: size,
    color: color,
    strokeWidth: focused ? 2 : 1.5,
  };

  switch (name) {
    case 'Home':
      return focused ? <IconHomeFilled {...iconProps} /> : <IconHome {...iconProps} />;
    case 'Expenses':
      return focused ? <IconReceipt2 {...iconProps} /> : <IconReceipt {...iconProps} />;
    case 'Add':
      return <IconPlus size={size} color={color} strokeWidth={2.5} />;
    case 'Subscriptions':
      return focused ? <IconRepeat {...iconProps} strokeWidth={2.5} /> : <IconRepeatOff {...iconProps} />;
    case 'Analytics':
      return focused ? <IconChartPie {...iconProps} /> : <IconChartBar {...iconProps} />;
    default:
      return <IconHome {...iconProps} />;
  }
};

// =============================================================================
// CUSTOM TAB BAR
// =============================================================================

const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const sizes = useMemo(() => getResponsiveSizes(), []);

  // Bottom padding for safe area
  const bottomPadding = Math.max(insets.bottom, 8);

  // Split routes into left (before Add), center (Add), right (after Add)
  const addIndex = state.routes.findIndex(r => r.name === 'Add');
  const leftRoutes = state.routes.slice(0, addIndex);
  const addRoute = state.routes[addIndex];
  const rightRoutes = state.routes.slice(addIndex + 1);

  const renderTab = (route: typeof state.routes[0]) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === state.routes.findIndex(r => r.key === route.key);
    const label = options.tabBarLabel ?? options.title ?? route.name;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.tabItem,
          pressed && { opacity: 0.7 },
        ]}
      >
        <View style={styles.tabContent}>
          <TabIcon
            name={route.name as keyof BottomTabParamList}
            focused={isFocused}
            color={isFocused ? colors.primary : colors.textMuted}
            size={sizes.iconSize}
          />
          <Text
            variant="caption"
            weight={isFocused ? 'semiBold' : 'regular'}
            style={{
              fontSize: sizes.labelSize,
              marginTop: 2,
              color: isFocused ? colors.primary : colors.textMuted,
              textAlign: 'center',
            }}
            numberOfLines={1}
          >
            {typeof label === 'string' ? label : route.name}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: bottomPadding,
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
      ]}
    >
      {/* Left group - flex: 1, contains Home & Expenses */}
      <View style={styles.tabGroup}>
        {leftRoutes.map(renderTab)}
      </View>

      {/* Center - Add button with exact size, no gaps */}
      <Pressable
        key={addRoute.key}
        accessibilityRole="button"
        accessibilityLabel="Add transaction"
        onPress={() => navigation.navigate('AddExpense' as never)}
        style={[
          styles.addButton,
          {
            width: sizes.addButtonSize,
            height: sizes.addButtonSize,
            borderRadius: sizes.addButtonSize / 2,
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
        ]}
      >
        <IconPlus
          size={sizes.addIconSize}
          color={colors.textOnPrimary}
          strokeWidth={2.5}
        />
      </Pressable>

      {/* Right group - flex: 1, contains Subscriptions & Analytics */}
      <View style={styles.tabGroup}>
        {rightRoutes.map(renderTab)}
      </View>
    </View>
  );
};

// =============================================================================
// NAVIGATOR
// =============================================================================

const Tab = createBottomTabNavigator<BottomTabParamList>();

export const BottomTabNavigator: React.FC = () => {
  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarHideOnKeyboard: true,
    }),
    []
  );

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={screenOptions}
      initialRouteName="Home"
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Expenses"
        component={ExpenseListScreen}
        options={{ tabBarLabel: 'Expenses' }}
      />
      <Tab.Screen
        name="Add"
        component={AddPlaceholder}
        options={{ tabBarLabel: '' }}
      />
      <Tab.Screen
        name="Subscriptions"
        component={SubscriptionListScreen}
        options={{ tabBarLabel: 'Subs' }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ tabBarLabel: 'Analytics' }}
      />
    </Tab.Navigator>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  tabItem: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BottomTabNavigator;
