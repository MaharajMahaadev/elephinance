/**
 * DatePicker Component
 * Date selection with calendar modal, year/month picker, and quick selects
 */

import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  ViewStyle,
  Modal,
  FlatList,
} from 'react-native';
import {
  IconChevronLeft,
  IconChevronRight,
  IconCalendar,
} from '@tabler/icons-react-native';
import { useThemeColors } from '../../theme';
import { borderRadius, spacing } from '../../theme/tokens';
import { Text } from '../ui/Text';

// =============================================================================
// TYPES
// =============================================================================

export type DatePickerMode = 'date' | 'time' | 'datetime';

export interface DatePickerProps {
  /**
   * Current value
   */
  value: Date | null;

  /**
   * Change handler
   */
  onChange: (date: Date | null) => void;

  /**
   * Picker mode
   * @default 'date'
   */
  mode?: DatePickerMode;

  /**
   * Minimum selectable date
   */
  minDate?: Date;

  /**
   * Maximum selectable date
   */
  maxDate?: Date;

  /**
   * Date format for display
   * @default 'DD MMM YYYY'
   */
  format?: string;

  /**
   * Show quick select options
   * @default true
   */
  showQuickSelects?: boolean;

  /**
   * Placeholder text
   * @default 'Select date'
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

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const formatDate = (date: Date | null, format: string): string => {
  if (!date) return '';

  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  return format
    .replace('DD', String(day).padStart(2, '0'))
    .replace('D', String(day))
    .replace('MMMM', MONTHS[month])
    .replace('MMM', MONTHS_SHORT[month])
    .replace('MM', String(month + 1).padStart(2, '0'))
    .replace('YYYY', String(year))
    .replace('YY', String(year).slice(-2));
};

const isSameDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  );
};

const getMonthDays = (year: number, month: number): (Date | null)[] => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingWeekday = firstDay.getDay();

  const days: (Date | null)[] = [];

  // Add empty slots for days before the first day of the month
  for (let i = 0; i < startingWeekday; i++) {
    days.push(null);
  }

  // Add all days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  return days;
};

// =============================================================================
// QUICK SELECTS
// =============================================================================

const getQuickSelectOptions = (): Array<{ label: string; date: Date }> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  return [
    { label: 'Today', date: today },
    { label: 'Yesterday', date: yesterday },
    { label: 'Last Week', date: lastWeek },
    { label: 'Last Month', date: lastMonth },
  ];
};

// =============================================================================
// YEAR PICKER
// =============================================================================

const YEAR_RANGE = 50; // Years before and after current year

interface YearMonthPickerProps {
  visible: boolean;
  currentYear: number;
  currentMonth: number;
  onSelect: (year: number, month: number) => void;
  onClose: () => void;
  minDate?: Date;
  maxDate?: Date;
}

const YearMonthPicker: React.FC<YearMonthPickerProps> = ({
  visible,
  currentYear,
  currentMonth,
  onSelect,
  onClose,
  minDate,
  maxDate,
}) => {
  const colors = useThemeColors();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const yearListRef = useRef<FlatList>(null);

  const thisYear = new Date().getFullYear();
  const years = useMemo(() => {
    const start = minDate ? minDate.getFullYear() : thisYear - YEAR_RANGE;
    const end = maxDate ? maxDate.getFullYear() : thisYear + 10;
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [minDate, maxDate, thisYear]);

  const handleYearSelect = useCallback((year: number) => {
    setSelectedYear(year);
  }, []);

  const handleMonthSelect = useCallback((month: number) => {
    onSelect(selectedYear, month);
  }, [selectedYear, onSelect]);

  const isMonthDisabled = useCallback((month: number): boolean => {
    if (minDate) {
      if (selectedYear < minDate.getFullYear()) return true;
      if (selectedYear === minDate.getFullYear() && month < minDate.getMonth()) return true;
    }
    if (maxDate) {
      if (selectedYear > maxDate.getFullYear()) return true;
      if (selectedYear === maxDate.getFullYear() && month > maxDate.getMonth()) return true;
    }
    return false;
  }, [selectedYear, minDate, maxDate]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={styles.yearMonthOverlay} onPress={onClose}>
        <Pressable style={[styles.yearMonthContent, { backgroundColor: colors.card }]}>
          <View style={[styles.yearMonthHeader, { borderBottomColor: colors.border }]}>
            <Text variant="h4" weight="semiBold">Select Month & Year</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={{ color: colors.primary }}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.yearMonthBody}>
            {/* Year Column */}
            <View style={styles.yearColumn}>
              <Text variant="caption" color="muted" style={styles.columnLabel}>Year</Text>
              <FlatList
                ref={yearListRef}
                data={years}
                keyExtractor={(item) => item.toString()}
                showsVerticalScrollIndicator={false}
                initialScrollIndex={years.indexOf(selectedYear)}
                getItemLayout={(_, index) => ({ length: 48, offset: 48 * index, index })}
                renderItem={({ item }) => {
                  const isSelected = item === selectedYear;
                  return (
                    <Pressable
                      onPress={() => handleYearSelect(item)}
                      style={[
                        styles.yearItem,
                        isSelected && { backgroundColor: colors.primaryMuted },
                      ]}
                    >
                      <Text
                        variant="body"
                        weight={isSelected ? 'semiBold' : 'regular'}
                        style={{ color: isSelected ? colors.primary : colors.text }}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                }}
              />
            </View>

            {/* Month Grid */}
            <View style={styles.monthColumn}>
              <Text variant="caption" color="muted" style={styles.columnLabel}>Month</Text>
              <View style={styles.monthGrid}>
                {MONTHS_SHORT.map((month, index) => {
                  const isSelected = index === currentMonth && selectedYear === currentYear;
                  const isDisabled = isMonthDisabled(index);
                  return (
                    <Pressable
                      key={month}
                      onPress={() => !isDisabled && handleMonthSelect(index)}
                      disabled={isDisabled}
                      style={[
                        styles.monthItem,
                        isSelected && { backgroundColor: colors.primary },
                        isDisabled && styles.disabled,
                      ]}
                    >
                      <Text
                        variant="bodySmall"
                        weight={isSelected ? 'semiBold' : 'regular'}
                        style={{ color: isSelected ? '#FFFFFF' : isDisabled ? colors.textMuted : colors.text }}
                      >
                        {month}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// =============================================================================
// COMPONENT
// =============================================================================

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  mode = 'date',
  minDate,
  maxDate,
  format = 'DD MMM YYYY',
  showQuickSelects = true,
  placeholder = 'Select date',
  label,
  helperText,
  error,
  disabled = false,
  style,
}) => {
  const colors = useThemeColors();
  const [isOpen, setIsOpen] = useState(false);
  const [showYearMonthPicker, setShowYearMonthPicker] = useState(false);
  const [viewDate, setViewDate] = useState(() => value || new Date());

  const hasError = Boolean(error);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const displayText = value ? formatDate(value, format) : placeholder;

  const monthDays = useMemo(
    () => getMonthDays(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate]
  );

  const quickSelectOptions = useMemo(() => getQuickSelectOptions(), []);

  const handleOpen = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
      setViewDate(value || new Date());
    }
  }, [disabled, value]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setShowYearMonthPicker(false);
  }, []);

  const handleSelectDate = useCallback(
    (date: Date) => {
      onChange(date);
      handleClose();
    },
    [onChange, handleClose]
  );

  const handlePrevMonth = useCallback(() => {
    setViewDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setViewDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  }, []);

  const handleYearMonthSelect = useCallback((year: number, month: number) => {
    setViewDate(new Date(year, month, 1));
    setShowYearMonthPicker(false);
  }, []);

  const isDateDisabled = useCallback(
    (date: Date): boolean => {
      if (minDate && date < minDate) return true;
      if (maxDate && date > maxDate) return true;
      return false;
    },
    [minDate, maxDate]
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

      {/* Date Trigger */}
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
        <IconCalendar size={20} color={colors.textMuted} strokeWidth={1.5} />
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

      {/* Calendar Modal */}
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
                {label || 'Select Date'}
              </Text>
              <Pressable onPress={handleClose} hitSlop={8}>
                <Text style={{ color: colors.primary, fontSize: 16 }}>Done</Text>
              </Pressable>
            </View>

            {/* Quick Selects */}
            {showQuickSelects && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.quickSelects}
                contentContainerStyle={styles.quickSelectsContent}
              >
                {quickSelectOptions.map((option) => {
                  const isSelected = value && isSameDay(value, option.date);
                  const isDisabled = isDateDisabled(option.date);

                  return (
                    <Pressable
                      key={option.label}
                      onPress={() => !isDisabled && handleSelectDate(option.date)}
                      disabled={isDisabled}
                      style={[
                        styles.quickSelectChip,
                        {
                          backgroundColor: isSelected
                            ? colors.primary
                            : colors.secondary,
                        },
                        isDisabled && styles.disabled,
                      ]}
                    >
                      <Text
                        variant="bodySmall"
                        weight="medium"
                        style={{
                          color: isSelected ? colors.textOnPrimary : colors.text,
                        }}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Month Navigation */}
            <View style={styles.monthNav}>
              <Pressable onPress={handlePrevMonth} style={styles.navButton}>
                <IconChevronLeft size={24} color={colors.primary} strokeWidth={2} />
              </Pressable>
              <Pressable onPress={() => setShowYearMonthPicker(true)} style={styles.monthYearButton}>
                <Text variant="body" weight="semiBold">
                  {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
                </Text>
                <IconChevronRight size={16} color={colors.textMuted} strokeWidth={2} style={{ transform: [{ rotate: '90deg' }] }} />
              </Pressable>
              <Pressable onPress={handleNextMonth} style={styles.navButton}>
                <IconChevronRight size={24} color={colors.primary} strokeWidth={2} />
              </Pressable>
            </View>

            {/* Year/Month Picker */}
            <YearMonthPicker
              visible={showYearMonthPicker}
              currentYear={viewDate.getFullYear()}
              currentMonth={viewDate.getMonth()}
              onSelect={handleYearMonthSelect}
              onClose={() => setShowYearMonthPicker(false)}
              minDate={minDate}
              maxDate={maxDate}
            />

            {/* Weekday Headers */}
            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.weekdayCell}>
                  <Text variant="caption" color="muted" weight="medium">
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {monthDays.map((date, index) => {
                if (!date) {
                  return <View key={`empty-${index}`} style={styles.dayCell} />;
                }

                const isSelected = value && isSameDay(value, date);
                const isToday = isSameDay(today, date);
                const isDisabled = isDateDisabled(date);

                return (
                  <Pressable
                    key={date.toISOString()}
                    onPress={() => !isDisabled && handleSelectDate(date)}
                    disabled={isDisabled}
                    style={[
                      styles.dayCell,
                      styles.dayCellActive,
                      isSelected && { backgroundColor: colors.primary },
                      isToday && !isSelected && {
                        borderWidth: 1,
                        borderColor: colors.primary,
                      },
                      isDisabled && styles.disabled,
                    ]}
                  >
                    <Text
                      variant="body"
                      weight={isToday ? 'semiBold' : 'regular'}
                      style={{
                        color: isSelected
                          ? colors.textOnPrimary
                          : isDisabled
                          ? colors.textMuted
                          : colors.text,
                      }}
                    >
                      {date.getDate()}
                    </Text>
                  </Pressable>
                );
              })}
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
  quickSelects: {
    paddingVertical: spacing[3],
  },
  quickSelectsContent: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  quickSelectChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginRight: spacing[2],
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[3],
  },
  navButton: {
    padding: spacing[2],
    borderRadius: borderRadius.full,
  },
  monthYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.lg,
  },
  weekdayRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing[1],
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[2],
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellActive: {
    borderRadius: borderRadius.full,
  },
  // Year/Month Picker Styles
  yearMonthOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
  },
  yearMonthContent: {
    width: '100%',
    maxWidth: 360,
    borderRadius: borderRadius['2xl'],
    maxHeight: '70%',
  },
  yearMonthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
  },
  yearMonthBody: {
    flexDirection: 'row',
    padding: spacing[4],
    gap: spacing[4],
  },
  yearColumn: {
    width: 100,
    height: 250,
  },
  monthColumn: {
    flex: 1,
  },
  columnLabel: {
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  yearItem: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  monthItem: {
    width: '30%',
    paddingVertical: spacing[3],
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
});

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

export default DatePicker;
