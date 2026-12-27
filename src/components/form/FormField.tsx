/**
 * FormField Component
 * Consistent form field wrapper with label, helper text, and error handling
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface FormFieldProps {
  /**
   * Label text
   */
  label?: string;

  /**
   * Required indicator
   * @default false
   */
  required?: boolean;

  /**
   * Helper text (shown below field)
   */
  helperText?: string;

  /**
   * Error message (replaces helper text when present)
   */
  error?: string | boolean;

  /**
   * Info text (shown on the right of label)
   */
  info?: string;

  /**
   * Disabled state (affects label color)
   * @default false
   */
  disabled?: boolean;

  /**
   * Horizontal layout (label beside field)
   * @default false
   */
  horizontal?: boolean;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Children (the actual form input)
   */
  children: React.ReactNode;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const FormField: React.FC<FormFieldProps> = ({
  label,
  required = false,
  helperText,
  error,
  info,
  disabled = false,
  horizontal = false,
  style,
  children,
}) => {
  const colors = useThemeColors();
  const hasError = Boolean(error);
  const errorMessage = typeof error === 'string' ? error : undefined;

  if (horizontal) {
    return (
      <View style={[styles.horizontalWrapper, style]}>
        {/* Label Row */}
        {label && (
          <View style={styles.horizontalLabelContainer}>
            <Text
              variant="body"
              color={disabled ? 'muted' : 'primary'}
            >
              {label}
              {required && (
                <Text variant="body" color="error"> *</Text>
              )}
            </Text>
            {info && (
              <Text variant="caption" color="muted" style={styles.info}>
                {info}
              </Text>
            )}
          </View>
        )}

        {/* Field */}
        <View style={styles.horizontalField}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label Row */}
      {label && (
        <View style={styles.labelRow}>
          <View style={styles.labelContainer}>
            <Text
              variant="label"
              color={hasError ? 'error' : disabled ? 'muted' : 'secondary'}
            >
              {label}
            </Text>
            {required && (
              <Text variant="label" color="error" style={styles.required}>
                *
              </Text>
            )}
          </View>
          {info && (
            <Text variant="caption" color="muted">
              {info}
            </Text>
          )}
        </View>
      )}

      {/* Field Content */}
      <View style={styles.fieldContainer}>
        {children}
      </View>

      {/* Helper/Error Text */}
      {(helperText || errorMessage) && (
        <View style={styles.helperContainer}>
          {errorMessage ? (
            <Text variant="caption" color="error">
              {errorMessage}
            </Text>
          ) : helperText ? (
            <Text variant="caption" color="muted">
              {helperText}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: spacing[4],
  },
  horizontalWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing[3],
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[1],
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  horizontalLabelContainer: {
    flex: 1,
    marginRight: spacing[3],
  },
  required: {
    marginLeft: spacing[0.5],
  },
  info: {
    marginTop: spacing[0.5],
  },
  fieldContainer: {
    // Field content
  },
  horizontalField: {
    flex: 1,
  },
  helperContainer: {
    marginTop: spacing[1],
    paddingHorizontal: spacing[1],
  },
});

// =============================================================================
// FORM SECTION
// =============================================================================

export interface FormSectionProps {
  /**
   * Section title
   */
  title?: string;

  /**
   * Section description
   */
  description?: string;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Children (FormField components)
   */
  children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  style,
  children,
}) => {
  return (
    <View style={[sectionStyles.wrapper, style]}>
      {title && (
        <View style={sectionStyles.header}>
          <Text variant="h4" weight="semiBold">
            {title}
          </Text>
          {description && (
            <Text variant="bodySmall" color="muted" style={sectionStyles.description}>
              {description}
            </Text>
          )}
        </View>
      )}
      <View style={sectionStyles.content}>
        {children}
      </View>
    </View>
  );
};

const sectionStyles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing[6],
  },
  header: {
    marginBottom: spacing[4],
  },
  description: {
    marginTop: spacing[1],
  },
  content: {
    // Section content
  },
});

// =============================================================================
// FORM ROW (Multiple fields in a row)
// =============================================================================

export interface FormRowProps {
  /**
   * Gap between fields
   * @default 12
   */
  gap?: number;

  /**
   * Container style override
   */
  style?: ViewStyle;

  /**
   * Children (FormField components)
   */
  children: React.ReactNode;
}

export const FormRow: React.FC<FormRowProps> = ({
  gap = spacing[3],
  style,
  children,
}) => {
  return (
    <View style={[rowStyles.wrapper, { gap }, style]}>
      {React.Children.map(children, (child) => (
        <View style={rowStyles.field}>{child}</View>
      ))}
    </View>
  );
};

const rowStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
  },
  field: {
    flex: 1,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default FormField;
