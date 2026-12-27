/**
 * Modal Component
 * Full-screen overlay with customizable content
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal as RNModal,
  StyleSheet,
  ViewStyle,
  Animated,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type ModalSize = 'sm' | 'md' | 'lg' | 'full';

export type ModalPosition = 'center' | 'bottom' | 'top';

export interface ModalProps {
  /**
   * Show modal
   */
  visible: boolean;

  /**
   * Close handler
   */
  onClose: () => void;

  /**
   * Modal title
   */
  title?: string;

  /**
   * Close on backdrop press
   * @default true
   */
  closeOnBackdrop?: boolean;

  /**
   * Show close button
   * @default true
   */
  showCloseButton?: boolean;

  /**
   * Modal size
   * @default 'md'
   */
  size?: ModalSize;

  /**
   * Modal position
   * @default 'center'
   */
  position?: ModalPosition;

  /**
   * Animation type
   * @default 'fade'
   */
  animationType?: 'none' | 'slide' | 'fade';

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
// SIZE CONFIGURATIONS
// =============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const sizeConfig: Record<ModalSize, { width: number | string; maxHeight: number | string }> = {
  sm: {
    width: Math.min(320, SCREEN_WIDTH - 48),
    maxHeight: '50%',
  },
  md: {
    width: Math.min(400, SCREEN_WIDTH - 32),
    maxHeight: '70%',
  },
  lg: {
    width: Math.min(500, SCREEN_WIDTH - 24),
    maxHeight: '85%',
  },
  full: {
    width: '100%',
    maxHeight: '100%',
  },
};

// =============================================================================
// COMPONENT
// =============================================================================

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  closeOnBackdrop = true,
  showCloseButton = true,
  size = 'md',
  position = 'center',
  animationType = 'fade',
  header,
  footer,
  contentStyle,
  children,
}) => {
  const colors = useThemeColors();
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const contentScale = useRef(new Animated.Value(0.9)).current;

  const config = sizeConfig[size];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(contentScale, {
          toValue: 1,
          useNativeDriver: true,
          friction: 8,
          tension: 60,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(contentScale, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, contentScale]);

  const getPositionStyle = (): ViewStyle => {
    switch (position) {
      case 'top':
        return {
          justifyContent: 'flex-start',
          paddingTop: spacing[12],
        };
      case 'bottom':
        return {
          justifyContent: 'flex-end',
          paddingBottom: spacing[6],
        };
      default:
        return {
          justifyContent: 'center',
        };
    }
  };

  const getContentStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      width: config.width,
      maxHeight: config.maxHeight,
      backgroundColor: colors.card,
    };

    if (size === 'full') {
      return {
        ...baseStyle,
        flex: 1,
        borderRadius: 0,
      };
    }

    if (position === 'bottom') {
      return {
        ...baseStyle,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      };
    }

    return {
      ...baseStyle,
      borderRadius: borderRadius.xl,
    };
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType={animationType}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoid}
      >
        {/* Backdrop */}
        <Pressable
          style={[styles.backdrop, getPositionStyle()]}
          onPress={closeOnBackdrop ? onClose : undefined}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.backdropBackground,
              { opacity: backdropOpacity },
            ]}
          />

          {/* Content */}
          <Pressable onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                styles.content,
                getContentStyle(),
                { transform: [{ scale: contentScale }] },
                contentStyle,
              ]}
            >
              {/* Header */}
              {(header || title || showCloseButton) && (
                <View style={[styles.header, { borderBottomColor: colors.border }]}>
                  {header || (
                    <Text variant="h4" weight="semiBold" style={styles.title}>
                      {title}
                    </Text>
                  )}
                  {showCloseButton && (
                    <Pressable
                      onPress={onClose}
                      style={styles.closeButton}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={{ color: colors.textMuted, fontSize: 20 }}>✕</Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* Body */}
              <View style={styles.body}>
                {children}
              </View>

              {/* Footer */}
              {footer && (
                <View style={[styles.footer, { borderTopColor: colors.border }]}>
                  {footer}
                </View>
              )}
            </Animated.View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </RNModal>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  backdropBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
  },
  title: {
    flex: 1,
  },
  closeButton: {
    marginLeft: spacing[3],
    padding: spacing[1],
  },
  body: {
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

export default Modal;
