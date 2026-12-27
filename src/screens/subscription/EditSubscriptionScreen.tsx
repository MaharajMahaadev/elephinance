/**
 * EditSubscriptionScreen
 * Wrapper screen that redirects to AddSubscriptionScreen with editId
 * This allows for dedicated route handling while reusing the add/edit form
 */

import React, { useEffect } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

// =============================================================================
// TYPES
// =============================================================================

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Note: This screen requires a route type that isn't defined yet in types.ts
// It expects a subscriptionId param to edit
type EditSubscriptionRouteProps = RouteProp<
  { EditSubscription: { subscriptionId: string } },
  'EditSubscription'
>;

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * EditSubscriptionScreen redirects to AddSubscriptionScreen with the editId param.
 * This provides a cleaner navigation API while reusing the same form component.
 */
export const EditSubscriptionScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EditSubscriptionRouteProps>();

  const subscriptionId = route.params?.subscriptionId;

  useEffect(() => {
    // Replace this screen with AddSubscription in edit mode
    navigation.replace('AddSubscription', { editId: subscriptionId });
  }, [navigation, subscriptionId]);

  // Return null while redirecting
  return null;
};

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default EditSubscriptionScreen;
