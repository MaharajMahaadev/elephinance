/**
 * BottomSheet Component
 * Slide-up panel with drag-to-dismiss
 */

import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
  PanResponder,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type BottomSheetSnapPoint = number | string; // Percentage or fixed height

export interface BottomSheetProps {
  /**
   * Show bottom sheet
   */
  visible: boolean;

  /**
   * Close handler
   */
  onClose: () => void;

  /**
   * Sheet title
   */
  title?: string;

  /**
   * Snap points (heights) for the sheet
   * @default ['50%']
   */
  snapPoints?: BottomSheetSnapPoint[];

  /**
   * Initial snap point index
   * @default 0
   */
  initialSnapIndex?: number;

  /**
   * Enable drag to dismiss
   * @default true
   */
  enableDrag?: boolean;

  /**
   * Close on backdrop press
   * @default true
   */
  closeOnBackdrop?: boolean;

  /**
   * Show drag handle
   * @default true
   */
  showHandle?: boolean;

  /**
   * Enable scrolling inside sheet
   * @default true
   */
  scrollable?: boolean;

  /**
   * Header content (replaces title)
   */
  header?: React.ReactNode;

  /**
   * Footer content
   */
  footer?: React.ReactNode;

  /**
   * Content container style
   */
  contentStyle?: ViewStyle;

  /**
   * Children
   */
  children: React.ReactNode;
}

// =============================================================================
// HELPERS
// =============================================================================

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const parseSnapPoint = (snapPoint: BottomSheetSnapPoint): number => {
  if (typeof snapPoint === 'number') {
    return snapPoint;
  }
  // Parse percentage
  const percentage = parseFloat(snapPoint);
  return (percentage / 100) * SCREEN_HEIGHT;
};

// =============================================================================
// COMPONENT
// =============================================================================

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  snapPoints = ['50%'],
  initialSnapIndex = 0,
  enableDrag = true,
  closeOnBackdrop = true,
  showHandle = true,
  scrollable = true,
  header,
  footer,
  contentStyle,
  children,
}) => {
  const colors = useThemeColors();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const currentSnapIndex = useRef(initialSnapIndex);

  const parsedSnapPoints = snapPoints.map(parseSnapPoint);
  const currentHeight = parsedSnapPoints[currentSnapIndex.current];
  const maxHeight = Math.max(...parsedSnapPoints);

  // Animate in/out
  useEffect(() => {
    if (visible) {
      const targetY = SCREEN_HEIGHT - currentHeight;
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: targetY,
          useNativeDriver: true,
          friction: 8,
          tension: 60,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, currentHeight, translateY, backdropOpacity]);

  const snapToPoint = useCallback(
    (index: number) => {
      if (index < 0 || index >= parsedSnapPoints.length) return;
      currentSnapIndex.current = index;
      const targetY = SCREEN_HEIGHT - parsedSnapPoints[index];
      Animated.spring(translateY, {
        toValue: targetY,
        useNativeDriver: true,
        friction: 8,
        tension: 60,
      }).start();
    },
    [parsedSnapPoints, translateY]
  );

  const handleDismiss = useCallback(() => {
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  }, [translateY, onClose]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => enableDrag,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return enableDrag && Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        const currentY = SCREEN_HEIGHT - currentHeight;
        const newY = currentY + gestureState.dy;

        // Clamp to prevent going above max height
        const minY = SCREEN_HEIGHT - maxHeight;
        const clampedY = Math.max(minY, newY);

        translateY.setValue(clampedY);
      },
      onPanResponderRelease: (_, gestureState) => {
        const velocity = gestureState.vy;
        const currentY = SCREEN_HEIGHT - currentHeight + gestureState.dy;

        // If swiped down fast or past threshold, dismiss
        if (velocity > 0.5 || currentY > SCREEN_HEIGHT - currentHeight / 2) {
          handleDismiss();
          return;
        }

        // Find closest snap point
        let closestIndex = 0;
        let closestDistance = Infinity;

        parsedSnapPoints.forEach((snapHeight, index) => {
          const snapY = SCREEN_HEIGHT - snapHeight;
          const distance = Math.abs(currentY - snapY);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
          }
        });

        snapToPoint(closestIndex);
      },
    })
  ).current;

  const ContentWrapper = scrollable ? ScrollView : View;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable
        style={styles.backdrop}
        onPress={closeOnBackdrop ? handleDismiss : undefined}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.backdropBackground,
            { opacity: backdropOpacity },
          ]}
        />
      </Pressable>

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            height: maxHeight,
            backgroundColor: colors.card,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Handle */}
        {showHandle && (
          <View {...panResponder.panHandlers} style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>
        )}

        {/* Header */}
        {(header || title) && (
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            {header || (
              <Text variant="h4" weight="semiBold">
                {title}
              </Text>
            )}
          </View>
        )}

        {/* Content */}
        <ContentWrapper
          style={[styles.content, contentStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ContentWrapper>

        {/* Footer */}
        {footer && (
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            {footer}
          </View>
        )}
      </Animated.View>
    </Modal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
    padding: spacing[4],
  },
  footer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderTopWidth: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default BottomSheet;
