import './global.css';

// Initialize stores before anything else
import './src/store/initStores';

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import RootNavigator from './src/navigation/RootNavigator';
import { ThemeProvider } from './src/theme';
import { ToastProvider } from './src/components/feedback/ToastProvider';
import { HydrationGate } from './src/components/HydrationGate';

function App(): React.JSX.Element {
  console.log('[App] Rendering App component');
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HydrationGate>
        <SafeAreaProvider>
          <ThemeProvider>
            <ToastProvider>
              <RootNavigator />
            </ToastProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </HydrationGate>
    </GestureHandlerRootView>
  );
}

export default App;
