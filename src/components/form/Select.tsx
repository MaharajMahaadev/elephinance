/**
 * Select Component
 * Dropdown selector with bottom sheet picker
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  ViewStyle,
  Modal,
} from 'react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing, fontSize } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export interface SelectOption {
  /**
   * Option value
   */
  value: string;

  /**
   * Option label
   */
  label: string;

  /**
   * Option icon
   */
  icon?: React.ReactNode;

  /**
   * Disabled state
   */
  disabled?: boolean;

  /**
   * Group name (for grouped options)
   */
  group?: string;
}

export interface SelectProps {
  /**
   * Array of options
   */
  options: SelectOption[];

  /**
   * Current value (single or multiple)
   */
  value: string | string[];

  /**
   * Change handler
   */
  onChange: (value: string | string[]) => void;

  /**
   * Allow multiple selection
   * @default false
   */
  multiple?: boolean;

  /**
   * Enable search within options
   * @default false
   */
  searchable?: boolean;

  /**
   * Placeholder text
   * @default 'Select...'
   */
  placeholder?: string;

  /**
   * Label text
   */
  label?: string;

  /**
   * Helper text
   */
  helperText?: string;

  /**
   * Error message
   */
  error?: string;

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean;

  /**
   * Custom option renderer
   */
  renderOption?: (option: SelectOption, selected: boolean) => React.ReactNode;

  /**
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// COMPONENT
// =============================================================================

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  multiple = false,
  searchable = false,
  placeholder = 'Select...',
  label,
  helperText,
  error,
  disabled = false,
  renderOption,
  style,
}) => {
  const colors = useThemeColors();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const hasError = Boolean(error);
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options;
    const query = searchQuery.toLowerCase();
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  // Group options if they have group property
  const groupedOptions = useMemo(() => {
    const groups: Record<string, SelectOption[]> = { '': [] };

    filteredOptions.forEach((option) => {
      const group = option.group || '';
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(option);
    });

    return groups;
  }, [filteredOptions]);

  // Get display text
  const displayText = useMemo(() => {
    if (selectedValues.length === 0) return placeholder;

    const selectedLabels = selectedValues
      .map((v) => options.find((o) => o.value === v)?.label)
      .filter(Boolean);

    if (multiple && selectedLabels.length > 2) {
      return `${selectedLabels.length} selected`;
    }

    return selectedLabels.join(', ');
  }, [selectedValues, options, placeholder, multiple]);

  const handleOpen = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
      setSearchQuery('');
    }
  }, [disabled]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSearchQuery('');
  }, []);

  const handleSelect = useCallback(
    (optionValue: string) => {
      if (multiple) {
        const newValues = selectedValues.includes(optionValue)
          ? selectedValues.filter((v) => v !== optionValue)
          : [...selectedValues, optionValue];
        onChange(newValues);
      } else {
        onChange(optionValue);
        handleClose();
      }
    },
    [multiple, selectedValues, onChange, handleClose]
  );

  const isSelected = useCallback(
    (optionValue: string) => selectedValues.includes(optionValue),
    [selectedValues]
  );

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <Text
          variant="label"
          color={hasError ? 'error' : 'secondary'}
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Select Trigger */}
      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.input,
            borderColor: hasError ? colors.error : colors.border,
          },
          disabled && styles.disabled,
        ]}
      >
        <Text
          variant="body"
          color={selectedValues.length === 0 ? 'muted' : 'primary'}
          style={styles.triggerText}
          numberOfLines={1}
        >
          {displayText}
        </Text>
        <Text style={{ color: colors.textMuted }}>▼</Text>
      </Pressable>

      {/* Helper/Error Text */}
      {(helperText || error) && (
        <Text
          variant="caption"
          color={error ? 'error' : 'muted'}
          style={styles.helperText}
        >
          {error || helperText}
        </Text>
      )}

      {/* Options Modal */}
      <Modal
        visible={isOpen}
        animationType="slide"
        transparent
        onRequestClose={handleClose}
      >
        <Pressable style={styles.modalOverlay} onPress={handleClose}>
          <Pressable style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {/* Header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text variant="h4" weight="semiBold">
                {label || 'Select'}
              </Text>
              <Pressable onPress={handleClose} hitSlop={8}>
                <Text style={{ color: colors.primary, fontSize: 16 }}>Done</Text>
              </Pressable>
            </View>

            {/* Search (if searchable) */}
            {searchable && (
              <View style={[styles.searchContainer, { borderBottomColor: colors.border }]}>
                <View style={[styles.searchInput, { backgroundColor: colors.inputFilled }]}>
                  <Text style={{ color: colors.textMuted, marginRight: spacing[2] }}>🔍</Text>
                  <Text
                    style={{
                      flex: 1,
                      color: searchQuery ? colors.text : colors.textMuted,
                      fontSize: fontSize.base,
                    }}
                  >
                    {/* This would be a TextInput in real implementation */}
                    Search...
                  </Text>
                </View>
              </View>
            )}

            {/* Options List */}
            <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
              {Object.entries(groupedOptions).map(([group, groupOptions]) => (
                <View key={group}>
                  {/* Group Header */}
                  {group && (
                    <Text
                      variant="label"
                      color="muted"
                      style={styles.groupHeader}
                    >
                      {group}
                    </Text>
                  )}

                  {/* Options */}
                  {groupOptions.map((option) => {
                    const selected = isSelected(option.value);

                    if (renderOption) {
                      return (
                        <Pressable
                          key={option.value}
                          onPress={() => handleSelect(option.value)}
                          disabled={option.disabled}
                        >
                          {renderOption(option, selected)}
                        </Pressable>
                      );
                    }

                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => handleSelect(option.value)}
                        disabled={option.disabled}
                        style={[
                          styles.option,
                          selected && { backgroundColor: colors.primaryMuted },
                          option.disabled && styles.optionDisabled,
                        ]}
                      >
                        {option.icon && (
                          <View style={styles.optionIcon}>{option.icon}</View>
                        )}
                        <Text
                          variant="body"
                          color={option.disabled ? 'muted' : 'primary'}
                          style={styles.optionLabel}
                        >
                          {option.label}
                        </Text>
                        {selected && (
                          <Text style={{ color: colors.primary, fontSize: 16 }}>✓</Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}

              {filteredOptions.length === 0 && (
                <View style={styles.emptyState}>
                  <Text variant="body" color="muted" align="center">
                    No options found
                  </Text>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing[1],
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    minHeight: 48,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  triggerText: {
    flex: 1,
    marginRight: spacing[2],
  },
  disabled: {
    opacity: 0.6,
  },
  helperText: {
    marginTop: spacing[1],
    paddingHorizontal: spacing[1],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '70%',
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
  },
  searchContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  optionsList: {
    padding: spacing[2],
  },
  groupHeader: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    marginTop: spacing[2],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    marginVertical: spacing[0.5],
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionIcon: {
    marginRight: spacing[3],
  },
  optionLabel: {
    flex: 1,
  },
  emptyState: {
    padding: spacing[6],
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default Select;
