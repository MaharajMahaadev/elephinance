/**
 * DrawerNavigator Component
 * Drawer navigation wrapper for the main app
 */

import React from 'react';
import { Dimensions } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useThemeColors } from '../theme';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomTabNavigator } from './BottomTabNavigator';

// =============================================================================
// TYPES
// =============================================================================

export type DrawerParamList = {
  MainTabs: undefined;
};

// =============================================================================
// DRAWER
// =============================================================================

const Drawer = createDrawerNavigator<DrawerParamList>();

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = SCREEN_WIDTH * 0.75; // 75% of screen width

// =============================================================================
// COMPONENT
// =============================================================================

export const DrawerNavigator: React.FC = () => {
  const colors = useThemeColors();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'left',
        drawerType: 'front',
        drawerStyle: {
          width: DRAWER_WIDTH,
          backgroundColor: colors.background,
        },
        sceneContainerStyle: {
          backgroundColor: colors.background,
        },
        overlayColor: 'rgba(0, 0, 0, 0.5)',
        swipeEnabled: true,
        swipeEdgeWidth: 50,
      }}
    >
      <Drawer.Screen
        name="MainTabs"
        component={BottomTabNavigator}
      />
    </Drawer.Navigator>
  );
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default DrawerNavigator;
