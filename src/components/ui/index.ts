/**
 * UI Components Barrel Export
 * Core reusable UI components for Elephinance
 */

// =============================================================================
// TEXT
// =============================================================================

export {
  Text,
  H1,
  H2,
  H3,
  H4,
  Body,
  BodySmall,
  Caption,
  Label,
  Currency,
  CurrencySmall,
  type TextProps,
  type TextVariant,
  type TextColor,
  type TextWeight,
  type TextAlign,
} from './Text';

// =============================================================================
// BUTTON
// =============================================================================

export {
  Button,
  PrimaryButton,
  SecondaryButton,
  OutlineButton,
  GhostButton,
  DestructiveButton,
  IconButton,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from './Button';

// =============================================================================
// CARD
// =============================================================================

export {
  Card,
  ElevatedCard,
  OutlinedCard,
  InteractiveCard,
  type CardProps,
  type CardVariant,
  type CardPadding,
  type CardRounded,
} from './Card';

// =============================================================================
// ICON
// =============================================================================

export {
  Icon,
  IconWrapper,
  type IconProps,
  type IconWrapperProps,
  type IconSize,
  type IconColor,
} from './Icon';

// =============================================================================
// AVATAR
// =============================================================================

export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
  type AvatarRounded,
} from './Avatar';

// =============================================================================
// BADGE
// =============================================================================

export {
  Badge,
  StatusBadge,
  CountBadge,
  DotBadge,
  type BadgeProps,
  type BadgeVariant,
  type BadgeColor,
  type BadgeSize,
} from './Badge';

// =============================================================================
// DIVIDER
// =============================================================================

export {
  Divider,
  HorizontalDivider,
  VerticalDivider,
  ListDivider,
  type DividerProps,
  type DividerOrientation,
  type DividerThickness,
} from './Divider';

// =============================================================================
// SPACER
// =============================================================================

export {
  Spacer,
  HorizontalSpacer,
  VerticalSpacer,
  FlexSpacer,
  SpacerXS,
  SpacerSM,
  SpacerMD,
  SpacerLG,
  SpacerXL,
  type SpacerProps,
  type SpacerSize,
  type SpacerDirection,
} from './Spacer';

// =============================================================================
// SKELETON
// =============================================================================

export {
  Skeleton,
  AvatarSkeleton,
  TextSkeleton,
  CardSkeleton,
  ButtonSkeleton,
  ListItemSkeleton,
  type SkeletonProps,
  type SkeletonVariant,
} from './Skeleton';

// =============================================================================
// CHIP
// =============================================================================

export {
  Chip,
  ChipGroup,
  type ChipProps,
  type ChipGroupProps,
  type ChipVariant,
  type ChipSize,
  type ChipColor,
} from './Chip';

// =============================================================================
// LIST ITEM
// =============================================================================

export {
  ListItem,
  type ListItemProps,
  type ListItemVariant,
  type ListItemSize,
  type SwipeAction,
} from './ListItem';

// =============================================================================
// DEFAULT EXPORTS (for convenience)
// =============================================================================

export { default as TextComponent } from './Text';
export { default as ButtonComponent } from './Button';
export { default as CardComponent } from './Card';
export { default as IconComponent } from './Icon';
export { default as AvatarComponent } from './Avatar';
export { default as BadgeComponent } from './Badge';
export { default as DividerComponent } from './Divider';
export { default as SpacerComponent } from './Spacer';
export { default as SkeletonComponent } from './Skeleton';
export { default as ChipComponent } from './Chip';
export { default as ListItemComponent } from './ListItem';
