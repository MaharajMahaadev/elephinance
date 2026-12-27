/**
 * TimePicker Component
 * Time selection with wheel picker and manual entry
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  ViewStyle,
  Modal,
  TextInput,
  Keyboard,
} from 'react-native';
import { IconClock } from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type TimeFormat = '12h' | '24h';

export interface TimePickerProps {
  /**
   * Current value (Date object, time portion used)
   */
  value: Date | null;

  /**
   * Change handler
   */
  onChange: (date: Date | null) => void;

  /**
   * Time format
   * @default '12h'
   */
  format?: TimeFormat;

  /**
   * Minute interval
   * @default 5
   */
  minuteInterval?: 1 | 5 | 10 | 15 | 30;

  /**
   * Placeholder text
   * @default 'Select time'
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
   * Container style override
   */
  style?: ViewStyle;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const formatTime = (date: Date | null, format: TimeFormat): string => {
  if (!date) return '';

  const hours = date.getHours();
  const minutes = date.getMinutes();

  if (format === '24h') {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
};

const generateHours = (format: TimeFormat): number[] => {
  if (format === '24h') {
    return Array.from({ length: 24 }, (_, i) => i);
  }
  return Array.from({ length: 12 }, (_, i) => i + 1);
};

const generateMinutes = (interval: number): number[] => {
  return Array.from({ length: 60 / interval }, (_, i) => i * interval);
};

// =============================================================================
// WHEEL PICKER COMPONENT
// =============================================================================

interface WheelPickerProps {
  items: (number | string)[];
  selected: number | string;
  onSelect: (item: any) => void;
  formatItem?: (item: number | string) => string;
  itemHeight?: number;
}

const WheelPicker: React.FC<WheelPickerProps> = ({
  items,
  selected,
  onSelect,
  formatItem,
  itemHeight = 44,
}) => {
  const colors = useThemeColors();
  const scrollRef = useRef<ScrollView>(null);
  const selectedIndex = items.indexOf(selected);

  useEffect(() => {
    if (scrollRef.current && selectedIndex >= 0) {
      scrollRef.current.scrollTo({
        y: selectedIndex * itemHeight,
        animated: false,
      });
    }
  }, [selectedIndex, itemHeight]);

  return (
    <View style={[styles.wheelContainer, { height: itemHeight * 5 }]}>
      {/* Selection indicator */}
      <View
        style={[
          styles.selectionIndicator,
          {
            top: itemHeight * 2,
            height: itemHeight,
            backgroundColor: colors.primaryMuted,
          },
        ]}
        pointerEvents="none"
      />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        contentContainerStyle={{
          paddingVertical: itemHeight * 2,
        }}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.y / itemHeight);
          if (index >= 0 && index < items.length) {
            onSelect(items[index]);
          }
        }}
      >
        {items.map((item, index) => {
          const isSelected = item === selected;
          const displayValue = formatItem ? formatItem(item) : String(item);

          return (
            <Pressable
              key={`${item}-${index}`}
              onPress={() => {
                onSelect(item);
                scrollRef.current?.scrollTo({
                  y: index * itemHeight,
                  animated: true,
                });
              }}
              style={[styles.wheelItem, { height: itemHeight }]}
            >
              <Text
                variant="h4"
                weight={isSelected ? 'semiBold' : 'regular'}
                style={{
                  color: isSelected ? colors.primary : colors.textMuted,
                }}
              >
                {displayValue}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  format = '12h',
  minuteInterval = 5,
  placeholder = 'Select time',
  label,
  helperText,
  error,
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const [isOpen, setIsOpen] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualHour, setManualHour] = useState('');
  const [manualMinute, setManualMinute] = useState('');

  // Local state for picker
  const [selectedHour, setSelectedHour] = useState(() => {
    if (!value) return format === '12h' ? 12 : 0;
    return format === '12h' ? (value.getHours() % 12 || 12) : value.getHours();
  });
  const [selectedMinute, setSelectedMinute] = useState(() => {
    if (!value) return 0;
    return Math.round(value.getMinutes() / minuteInterval) * minuteInterval;
  });
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>(() => {
    if (!value) return 'AM';
    return value.getHours() >= 12 ? 'PM' : 'AM';
  });

  const hasError = Boolean(error);
  const displayText = value ? formatTime(value, format) : placeholder;

  const hours = useMemo(() => generateHours(format), [format]);
  const minutes = useMemo(() => generateMinutes(minuteInterval), [minuteInterval]);

  const handleOpen = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
      setShowManualEntry(false);
      if (value) {
        setSelectedHour(format === '12h' ? (value.getHours() % 12 || 12) : value.getHours());
        setSelectedMinute(Math.round(value.getMinutes() / minuteInterval) * minuteInterval);
        setSelectedPeriod(value.getHours() >= 12 ? 'PM' : 'AM');
      }
    }
  }, [disabled, value, format, minuteInterval]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setShowManualEntry(false);
    Keyboard.dismiss();
  }, []);

  const handleConfirm = useCallback(() => {
    const newDate = value ? new Date(value) : new Date();

    let hours24 = selectedHour;
    if (format === '12h') {
      if (selectedPeriod === 'PM' && selectedHour !== 12) {
        hours24 = selectedHour + 12;
      } else if (selectedPeriod === 'AM' && selectedHour === 12) {
        hours24 = 0;
      }
    }

    newDate.setHours(hours24, selectedMinute, 0, 0);
    onChange(newDate);
    handleClose();
  }, [value, selectedHour, selectedMinute, selectedPeriod, format, onChange, handleClose]);

  const handleManualConfirm = useCallback(() => {
    const hourNum = parseInt(manualHour, 10);
    const minuteNum = parseInt(manualMinute, 10);

    if (isNaN(hourNum) || isNaN(minuteNum)) return;

    const newDate = value ? new Date(value) : new Date();

    if (format === '12h') {
      let hours24 = hourNum;
      if (selectedPeriod === 'PM' && hourNum !== 12) {
        hours24 = hourNum + 12;
      } else if (selectedPeriod === 'AM' && hourNum === 12) {
        hours24 = 0;
      }
      newDate.setHours(hours24, minuteNum, 0, 0);
    } else {
      newDate.setHours(hourNum, minuteNum, 0, 0);
    }

    onChange(newDate);
    handleClose();
  }, [manualHour, manualMinute, selectedPeriod, format, value, onChange, handleClose]);

  const toggleManualEntry = useCallback(() => {
    setShowManualEntry((prev) => !prev);
    if (!showManualEntry) {
      setManualHour(String(selectedHour));
      setManualMinute(String(selectedMinute).padStart(2, '0'));
    }
  }, [showManualEntry, selectedHour, selectedMinute]);

  // Quick time presets
  const presets = useMemo(() => {
    const now = new Date();
    const currentHour = now.getHours();
    return [
      { label: 'Now', hour: currentHour, minute: Math.round(now.getMinutes() / minuteInterval) * minuteInterval },
      { label: 'Morning', hour: 9, minute: 0 },
      { label: 'Noon', hour: 12, minute: 0 },
      { label: 'Evening', hour: 18, minute: 0 },
    ];
  }, [minuteInterval]);

  const handlePresetSelect = useCallback((preset: typeof presets[0]) => {
    const newDate = value ? new Date(value) : new Date();
    newDate.setHours(preset.hour, preset.minute, 0, 0);
    onChange(newDate);
    handleClose();
  }, [value, onChange, handleClose]);

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label && (
        <Text
          variant="caption"
          color={hasError ? 'error' : 'muted'}
          style={styles.label}
        >
          {label}
        </Text>
      )}

      {/* Time Trigger */}
      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.backgroundSecondary,
            borderColor: hasError ? colors.error : colors.border,
          },
          disabled && styles.disabled,
        ]}
      >
        <IconClock size={20} color={colors.textMuted} strokeWidth={1.5} />
        <Text
          variant="body"
          color={value ? undefined : 'muted'}
          style={styles.triggerText}
        >
          {displayText}
        </Text>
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

      {/* Time Picker Modal */}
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
              <Pressable onPress={handleClose}>
                <Text variant="body" color="muted">Cancel</Text>
              </Pressable>
              <Text variant="h4" weight="semiBold">
                {label || 'Select Time'}
              </Text>
              <Pressable onPress={showManualEntry ? handleManualConfirm : handleConfirm}>
                <Text variant="body" weight="semiBold" style={{ color: colors.primary }}>Done</Text>
              </Pressable>
            </View>

            {/* Quick Presets */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.presets}
              contentContainerStyle={styles.presetsContent}
            >
              {presets.map((preset) => (
                <Pressable
                  key={preset.label}
                  onPress={() => handlePresetSelect(preset)}
                  style={[styles.presetChip, { backgroundColor: colors.backgroundSecondary }]}
                >
                  <Text variant="bodySmall" weight="medium">
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Toggle between wheel and manual entry */}
            <Pressable
              onPress={toggleManualEntry}
              style={[styles.toggleMode, { backgroundColor: colors.backgroundSecondary }]}
            >
              <Text variant="caption" color="muted">
                {showManualEntry ? 'Use wheel picker' : 'Enter manually'}
              </Text>
            </Pressable>

            {showManualEntry ? (
              /* Manual Entry */
              <View style={styles.manualEntry}>
                <View style={styles.manualInputGroup}>
                  <TextInput
                    style={[styles.manualInput, { backgroundColor: colors.backgroundSecondary, color: colors.text }]}
                    value={manualHour}
                    onChangeText={(t) => setManualHour(t.replace(/[^0-9]/g, '').slice(0, 2))}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholder={format === '12h' ? '12' : '00'}
                    placeholderTextColor={colors.textMuted}
                    textAlign="center"
                  />
                  <Text variant="h3" color="muted">:</Text>
                  <TextInput
                    style={[styles.manualInput, { backgroundColor: colors.backgroundSecondary, color: colors.text }]}
                    value={manualMinute}
                    onChangeText={(t) => setManualMinute(t.replace(/[^0-9]/g, '').slice(0, 2))}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholder="00"
                    placeholderTextColor={colors.textMuted}
                    textAlign="center"
                  />
                  {format === '12h' && (
                    <View style={styles.periodToggle}>
                      <Pressable
                        onPress={() => setSelectedPeriod('AM')}
                        style={[
                          styles.periodButton,
                          selectedPeriod === 'AM' && { backgroundColor: colors.primary },
                        ]}
                      >
                        <Text
                          variant="bodySmall"
                          weight="semiBold"
                          style={{ color: selectedPeriod === 'AM' ? '#FFFFFF' : colors.text }}
                        >
                          AM
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setSelectedPeriod('PM')}
                        style={[
                          styles.periodButton,
                          selectedPeriod === 'PM' && { backgroundColor: colors.primary },
                        ]}
                      >
                        <Text
                          variant="bodySmall"
                          weight="semiBold"
                          style={{ color: selectedPeriod === 'PM' ? '#FFFFFF' : colors.text }}
                        >
                          PM
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
            ) : (
              /* Wheel Picker */
              <View style={styles.pickerContainer}>
                {/* Hours */}
                <WheelPicker
                  items={hours}
                  selected={selectedHour}
                  onSelect={setSelectedHour}
                  formatItem={(h) => String(h).padStart(2, '0')}
                />

                {/* Separator */}
                <Text variant="h2" color="muted" style={styles.separator}>:</Text>

                {/* Minutes */}
                <WheelPicker
                  items={minutes}
                  selected={selectedMinute}
                  onSelect={setSelectedMinute}
                  formatItem={(m) => String(m).padStart(2, '0')}
                />

                {/* AM/PM (12h format only) */}
                {format === '12h' && (
                  <WheelPicker
                    items={['AM', 'PM']}
                    selected={selectedPeriod}
                    onSelect={setSelectedPeriod}
                  />
                )}
              </View>
            )}

            {/* Current Selection Display */}
            <View style={[styles.selectionDisplay, { backgroundColor: colors.backgroundSecondary }]}>
              <Text variant="h3" weight="semiBold" align="center">
                {format === '12h'
                  ? `${selectedHour}:${String(selectedMinute).padStart(2, '0')} ${selectedPeriod}`
                  : `${String(selectedHour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}`
                }
              </Text>
            </View>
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
    paddingHorizontal: spacing[1],
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    minHeight: 48,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  triggerText: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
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
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    paddingBottom: spacing[8],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
  },
  presets: {
    paddingVertical: spacing[3],
  },
  presetsContent: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  presetChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginRight: spacing[2],
  },
  toggleMode: {
    alignSelf: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginBottom: spacing[2],
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
  },
  wheelContainer: {
    width: 80,
    overflow: 'hidden',
  },
  selectionIndicator: {
    position: 'absolute',
    left: 4,
    right: 4,
    borderRadius: borderRadius.md,
    zIndex: 0,
  },
  wheelItem: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    marginHorizontal: spacing[1],
  },
  manualEntry: {
    padding: spacing[4],
    alignItems: 'center',
  },
  manualInputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  manualInput: {
    width: 64,
    height: 56,
    fontSize: 24,
    fontWeight: '600',
    borderRadius: borderRadius.lg,
  },
  periodToggle: {
    flexDirection: 'column',
    marginLeft: spacing[2],
    gap: spacing[1],
  },
  periodButton: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
  },
  selectionDisplay: {
    marginHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default TimePicker;
