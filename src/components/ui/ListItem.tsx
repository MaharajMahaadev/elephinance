/**
 * ListItem Component
 * Production-grade list item for consistent list rendering across the app
 * Supports: leading icon/avatar, title, subtitle, meta, trailing content, swipe actions
 */

import React, { useRef, useMemo, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing, borderRadius } from '../../theme/tokens';
import { Text } from './Text';

// =============================================================================
// TYPES
// =============================================================================

export type ListItemVariant = 'default' | 'card' | 'inset';
export type ListItemSize = 'sm' | 'md' | 'lg';

export interface SwipeAction {
  icon: React.ReactNode;
  label?: string;
  color: string;
  onPress: () => void;
}

export interface ListItemProps {
  /** Leading content (icon, avatar, image) */
  leading?: React.ReactNode;
  /** Main title */
  title: string;
  /** Subtitle text */
  subtitle?: string;
  /** Subtitle as React element (takes precedence over subtitle string) */
  subtitleElement?: React.ReactNode;
  /** Additional meta text (date, time, etc.) */
  meta?: string;
  /** Trailing content (amount, chevron, badge) */
  trailing?: React.ReactNode;
  /** Secondary trailing text (account name, balance) */
  trailingSubtext?: string;
  /** Tertiary trailing text (balance after) */
  trailingMeta?: string;
  /** Visual variant */
  variant?: ListItemVariant;
  /** Size preset */
  size?: ListItemSize;
  /** Press handler */
  onPress?: () => void;
  /** Long press handler */
  onLongPress?: () => void;
  /** Left swipe action */
  swipeLeftAction?: SwipeAction;
  /** Right swipe action */
  swipeRightAction?: SwipeAction;
  /** Disable swipe gestures */
  disableSwipe?: boolean;
  /** Show separator */
  showSeparator?: boolean;
  /** Custom container style */
  style?: ViewStyle;
  /** Content container style */
  contentStyle?: ViewStyle;
  /** Disabled state */
  disabled?: boolean;
  /** Compact mode - tighter spacing */
  compact?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 80;
const SWIPE_OPEN_THRESHOLD = SCREEN_WIDTH * 0.3;

const SIZE_CONFIG = {
  sm: {
    minHeight: 48,
    paddingV: spacing[2],
    paddingH: spacing[3],
    titleSize: 14,
    subtitleSize: 12,
    metaSize: 11,
  },
  md: {
    minHeight: 64,
    paddingV: spacing[3],
    paddingH: spacing[4],
    titleSize: 15,
    subtitleSize: 13,
    metaSize: 12,
  },
  lg: {
    minHeight: 80,
    paddingV: spacing[4],
    paddingH: spacing[4],
    titleSize: 16,
    subtitleSize: 14,
    metaSize: 12,
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const ListItem: React.FC<ListItemProps> = ({
  leading,
  title,
  subtitle,
  subtitleElement,
  meta,
  trailing,
  trailingSubtext,
  trailingMeta,
  variant = 'default',
  size = 'md',
  onPress,
  onLongPress,
  swipeLeftAction,
  swipeRightAction,
  disableSwipe = false,
  showSeparator = false,
  style,
  contentStyle,
  disabled = false,
  compact = false,
}) => {
  const colors = useThemeColors();
  const translateX = useRef(new Animated.Value(0)).current;
  const sizeConfig = SIZE_CONFIG[size];

  const hasSwipe = !disableSwipe && (swipeLeftAction || swipeRightAction);

  // Swipe gesture handler
  const panResponder = useMemo(() => {
    if (!hasSwipe) return null;

    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 10 && Math.abs(gesture.dy) < 20;
      },
      onPanResponderMove: (_, gesture) => {
        // Limit swipe based on available actions
        if (gesture.dx > 0 && !swipeRightAction) return;
        if (gesture.dx < 0 && !swipeLeftAction) return;

        // Add resistance at edges
        const resistance = 0.5;
        const clampedDx = gesture.dx * resistance;
        translateX.setValue(clampedDx);
      },
      onPanResponderRelease: (_, gesture) => {
        const shouldTriggerRight = gesture.dx > SWIPE_THRESHOLD && swipeRightAction;
        const shouldTriggerLeft = gesture.dx < -SWIPE_THRESHOLD && swipeLeftAction;

        if (shouldTriggerRight) {
          Animated.timing(translateX, {
            toValue: SWIPE_OPEN_THRESHOLD,
            duration: 150,
            useNativeDriver: true,
          }).start(() => {
            swipeRightAction?.onPress();
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
              friction: 8,
            }).start();
          });
        } else if (shouldTriggerLeft) {
          Animated.timing(translateX, {
            toValue: -SWIPE_OPEN_THRESHOLD,
            duration: 150,
            useNativeDriver: true,
          }).start(() => {
            swipeLeftAction?.onPress();
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
              friction: 8,
            }).start();
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
          }).start();
        }
      },
    });
  }, [hasSwipe, swipeLeftAction, swipeRightAction, translateX]);

  // Variant styles
  const variantStyles = useMemo((): ViewStyle => {
    switch (variant) {
      case 'card':
        return {
          backgroundColor: colors.card,
          borderRadius: borderRadius.xl,
          marginHorizontal: 0,
          marginVertical: spacing[1],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
          // Explicitly set border to transparent to avoid gray default
          borderWidth: 0,
          borderColor: 'transparent',
        };
      case 'inset':
        return {
          backgroundColor: colors.secondary,
          borderRadius: borderRadius.lg,
          marginHorizontal: 0,
          marginVertical: spacing[1],
          borderWidth: 0,
          borderColor: 'transparent',
        };
      default:
        return {
          backgroundColor: colors.card,
          borderWidth: 0,
          borderColor: 'transparent',
        };
    }
  }, [variant, colors]);

  // Padding adjustments
  const paddingV = compact ? sizeConfig.paddingV * 0.75 : sizeConfig.paddingV;
  const paddingH = sizeConfig.paddingH;

  const renderContent = () => (
    <View
      style={[
        styles.content,
        {
          minHeight: compact ? sizeConfig.minHeight * 0.85 : sizeConfig.minHeight,
          paddingVertical: paddingV,
          paddingHorizontal: paddingH,
        },
        contentStyle,
      ]}
    >
      {/* Leading */}
      {leading && <View style={styles.leading}>{leading}</View>}

      {/* Main content */}
      <View style={styles.main}>
        <Text
          variant="body"
          weight="medium"
          numberOfLines={1}
          style={{ fontSize: sizeConfig.titleSize, color: colors.text }}
        >
          {title}
        </Text>

        {subtitleElement ? (
          <View style={{ marginTop: 2 }}>{subtitleElement}</View>
        ) : subtitle ? (
          <Text
            variant="bodySmall"
            color="secondary"
            numberOfLines={1}
            style={{ fontSize: sizeConfig.subtitleSize, marginTop: 2 }}
          >
            {subtitle}
          </Text>
        ) : null}

        {meta && (
          <Text
            variant="caption"
            color="muted"
            numberOfLines={1}
            style={{ fontSize: sizeConfig.metaSize, marginTop: 2 }}
          >
            {meta}
          </Text>
        )}
      </View>

      {/* Trailing */}
      <View style={styles.trailing}>
        {trailing}

        {trailingSubtext && (
          <Text
            variant="caption"
            color="muted"
            numberOfLines={1}
            style={{ marginTop: 2, textAlign: 'right' }}
          >
            {trailingSubtext}
          </Text>
        )}

        {trailingMeta && (
          <Text
            variant="caption"
            color="muted"
            numberOfLines={1}
            style={{ marginTop: 1, textAlign: 'right', fontSize: 11 }}
          >
            {trailingMeta}
          </Text>
        )}
      </View>
    </View>
  );

  const containerStyle = [styles.container, variantStyles, style];

  // With swipe actions
  if (hasSwipe) {
    return (
      <View style={containerStyle}>
        {/* Background actions */}
        <View style={styles.actionsBackground}>
          {swipeRightAction && (
            <View style={[styles.actionRight, { backgroundColor: swipeRightAction.color }]}>
              {swipeRightAction.icon}
              {swipeRightAction.label && (
                <Text variant="caption" style={styles.actionLabel}>
                  {swipeRightAction.label}
                </Text>
              )}
            </View>
          )}
          {swipeLeftAction && (
            <View style={[styles.actionLeft, { backgroundColor: swipeLeftAction.color }]}>
              {swipeLeftAction.label && (
                <Text variant="caption" style={styles.actionLabel}>
                  {swipeLeftAction.label}
                </Text>
              )}
              {swipeLeftAction.icon}
            </View>
          )}
        </View>

        {/* Animated content */}
        <Animated.View
          style={[
            styles.swipeContent,
            { backgroundColor: variantStyles.backgroundColor || colors.card },
            variant === 'card' && {
              borderRadius: borderRadius.xl,
            },
            { transform: [{ translateX }] },
          ]}
          {...panResponder?.panHandlers}
        >
          <Pressable
            onPress={disabled ? undefined : onPress}
            onLongPress={disabled ? undefined : onLongPress}
            disabled={disabled || !onPress}
            style={({ pressed }) => [
              pressed && !disabled && styles.pressed,
            ]}
          >
            {renderContent()}
          </Pressable>
        </Animated.View>

        {showSeparator && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
      </View>
    );
  }

  // Without swipe actions
  return (
    <View style={containerStyle}>
      <Pressable
        onPress={disabled ? undefined : onPress}
        onLongPress={disabled ? undefined : onLongPress}
        disabled={disabled || !onPress}
        style={({ pressed }) => [
          pressed && !disabled && styles.pressed,
        ]}
      >
        {renderContent()}
      </Pressable>
      {showSeparator && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leading: {
    marginRight: spacing[3],
  },
  main: {
    flex: 1,
    justifyContent: 'center',
  },
  trailing: {
    marginLeft: spacing[3],
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing[4],
  },
  actionsBackground: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  actionRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing[4],
    gap: spacing[2],
  },
  actionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: spacing[4],
    gap: spacing[2],
  },
  actionLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  swipeContent: {
    zIndex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default React.memo(ListItem);
