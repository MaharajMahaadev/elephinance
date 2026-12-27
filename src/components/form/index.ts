/**
 * Form Components Barrel Export
 * Form inputs and controls for Elephinance
 */

// =============================================================================
// TEXT INPUT
// =============================================================================

export {
  TextInput,
  FilledTextInput,
  UnderlinedTextInput,
  type TextInputProps,
  type TextInputVariant,
  type TextInputState,
} from './TextInput';

// =============================================================================
// NUMBER INPUT
// =============================================================================

export {
  NumberInput,
  type NumberInputProps,
  type NumberFormat,
} from './NumberInput';

// =============================================================================
// CURRENCY INPUT
// =============================================================================

export {
  CurrencyInput,
  type CurrencyInputProps,
  type SymbolPosition,
} from './CurrencyInput';

// =============================================================================
// AMOUNT INPUT
// =============================================================================

export {
  AmountInput,
  ExpenseAmountInput,
  IncomeAmountInput,
  type AmountInputProps,
  type AmountInputSize,
} from './AmountInput';

// =============================================================================
// SEARCH INPUT
// =============================================================================

export {
  SearchInput,
  type SearchInputProps,
} from './SearchInput';

// =============================================================================
// SELECT
// =============================================================================

export {
  Select,
  type SelectProps,
  type SelectOption,
} from './Select';

// =============================================================================
// DATE PICKER
// =============================================================================

export {
  DatePicker,
  type DatePickerProps,
  type DatePickerMode,
} from './DatePicker';

// =============================================================================
// TIME PICKER
// =============================================================================

export {
  TimePicker,
  type TimePickerProps,
  type TimeFormat,
} from './TimePicker';

// =============================================================================
// SWITCH
// =============================================================================

export {
  Switch,
  type SwitchProps,
  type SwitchSize,
  type SwitchLabelPosition,
} from './Switch';

// =============================================================================
// CHECKBOX
// =============================================================================

export {
  Checkbox,
  CheckboxGroup,
  type CheckboxProps,
  type CheckboxGroupProps,
  type CheckboxSize,
} from './Checkbox';

// =============================================================================
// RADIO
// =============================================================================

export {
  Radio,
  RadioGroup,
  type RadioProps,
  type RadioGroupProps,
  type RadioSize,
  type RadioDirection,
} from './Radio';

// =============================================================================
// SLIDER
// =============================================================================

export {
  Slider,
  type SliderProps,
} from './Slider';

// =============================================================================
// NUMPAD
// =============================================================================

export {
  Numpad,
  ManagedNumpad,
  type NumpadProps,
  type ManagedNumpadProps,
  type NumpadKey,
} from './Numpad';

// =============================================================================
// TRANSACTION TYPE TOGGLE
// =============================================================================

export {
  TransactionTypeToggle,
  type TransactionTypeToggleProps,
  type TransactionType,
} from './TransactionTypeToggle';

// =============================================================================
// FORM FIELD
// =============================================================================

export {
  FormField,
  FormSection,
  FormRow,
  type FormFieldProps,
  type FormSectionProps,
  type FormRowProps,
} from './FormField';

// =============================================================================
// DEFAULT EXPORTS (for convenience)
// =============================================================================

export { default as TextInputComponent } from './TextInput';
export { default as NumberInputComponent } from './NumberInput';
export { default as CurrencyInputComponent } from './CurrencyInput';
export { default as AmountInputComponent } from './AmountInput';
export { default as SearchInputComponent } from './SearchInput';
export { default as SelectComponent } from './Select';
export { default as DatePickerComponent } from './DatePicker';
export { default as TimePickerComponent } from './TimePicker';
export { default as SwitchComponent } from './Switch';
export { default as CheckboxComponent } from './Checkbox';
export { default as RadioComponent } from './Radio';
export { default as SliderComponent } from './Slider';
export { default as NumpadComponent } from './Numpad';
export { default as FormFieldComponent } from './FormField';
