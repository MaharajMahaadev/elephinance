/**
 * Category Icons
 * Centralized mapping of category IDs to Tabler Icons
 */

import React from 'react';
import {
  IconToolsKitchen2,
  IconShoppingCart,
  IconCar,
  IconHome,
  IconBulb,
  IconMovie,
  IconHeartbeat,
  IconSchool,
  IconPlane,
  IconBriefcase,
  IconBox,
  IconWallet,
  IconChartLine,
  IconGift,
  IconDeviceLaptop,
  IconCreditCard,
  IconBuildingBank,
  IconCash,
  IconBrandPaypal,
  IconUsers,
  IconBabyCarriage,
  IconPaw,
  IconBarbell,
  IconPalette,
  IconMusic,
  IconBooks,
  IconPhone,
  IconWifi,
  IconDroplet,
  IconFlame,
  IconReceipt,
  IconShirt,
  IconPizza,
  IconCoffee,
  IconBeer,
  IconBottle,
  IconLeaf,
  IconPill,
  IconStethoscope,
  IconTrain,
  IconBus,
  IconBike,
  IconGasStation,
  IconParking,
  IconTicket,
  IconDeviceGamepad2,
  IconBrandNetflix,
  IconBrandSpotify,
  IconBrandAmazon,
  IconBrandYoutube,
  IconCloud,
  IconServer,
  IconShield,
  IconKey,
  IconLock,
  IconMail,
  IconMessage,
  IconBell,
  IconCalendar,
  IconClock,
  IconStar,
  IconHeart,
  IconThumbUp,
  IconTrendingUp,
  IconTrendingDown,
  IconArrowUpRight,
  IconArrowDownRight,
  IconCircleCheck,
  IconCircleX,
  IconAlertCircle,
  IconInfoCircle,
  IconQuestionMark,
  IconSettings,
  IconUser,
  IconLogout,
  IconRefresh,
  IconDownload,
  IconUpload,
  IconShare,
  IconFilter,
  IconSearch,
  IconPlus,
  IconMinus,
  IconX,
  IconCheck,
  IconChevronRight,
  IconChevronLeft,
  IconChevronDown,
  IconChevronUp,
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconCopy,
  IconEye,
  IconEyeOff,
} from '@tabler/icons-react-native';

// =============================================================================
// TYPES
// =============================================================================

export type CategoryIconName =
  | 'food'
  | 'shopping'
  | 'transport'
  | 'home'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'travel'
  | 'business'
  | 'other'
  | 'salary'
  | 'investments'
  | 'gifts'
  | 'freelance'
  | 'groceries'
  | 'coffee'
  | 'dining'
  | 'drinks'
  | 'clothing'
  | 'electronics'
  | 'fitness'
  | 'beauty'
  | 'pets'
  | 'kids'
  | 'utilities'
  | 'phone'
  | 'internet'
  | 'water'
  | 'gas'
  | 'electricity'
  | 'rent'
  | 'insurance'
  | 'fuel'
  | 'parking'
  | 'taxi'
  | 'bus'
  | 'train'
  | 'bike'
  | 'gaming'
  | 'music'
  | 'streaming'
  | 'movies'
  | 'subscriptions'
  | 'cloud'
  | 'software';

export interface CategoryIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

// =============================================================================
// CATEGORY ICON MAPPING
// =============================================================================

const categoryIconComponents: Record<CategoryIconName, React.ComponentType<CategoryIconProps>> = {
  // Expense categories
  food: IconToolsKitchen2,
  shopping: IconShoppingCart,
  transport: IconCar,
  home: IconHome,
  bills: IconReceipt,
  entertainment: IconMovie,
  health: IconHeartbeat,
  education: IconSchool,
  travel: IconPlane,
  business: IconBriefcase,
  other: IconBox,

  // Income categories
  salary: IconWallet,
  investments: IconChartLine,
  gifts: IconGift,
  freelance: IconDeviceLaptop,

  // Sub-categories
  groceries: IconShoppingCart,
  coffee: IconCoffee,
  dining: IconPizza,
  drinks: IconBeer,
  clothing: IconShirt,
  electronics: IconDeviceLaptop,
  fitness: IconBarbell,
  beauty: IconPalette,
  pets: IconPaw,
  kids: IconBabyCarriage,

  // Utilities
  utilities: IconBulb,
  phone: IconPhone,
  internet: IconWifi,
  water: IconDroplet,
  gas: IconFlame,
  electricity: IconBulb,
  rent: IconHome,
  insurance: IconShield,

  // Transport sub-categories
  fuel: IconGasStation,
  parking: IconParking,
  taxi: IconCar,
  bus: IconBus,
  train: IconTrain,
  bike: IconBike,

  // Entertainment sub-categories
  gaming: IconDeviceGamepad2,
  music: IconMusic,
  streaming: IconBrandNetflix,
  movies: IconMovie,

  // Digital
  subscriptions: IconRefresh,
  cloud: IconCloud,
  software: IconServer,
};

// =============================================================================
// CATEGORY COLORS
// =============================================================================

export const CATEGORY_COLORS: Record<string, string> = {
  food: '#FF6B6B',
  shopping: '#4ECDC4',
  transport: '#45B7D1',
  home: '#96CEB4',
  bills: '#FFBE0B',
  entertainment: '#FF006E',
  health: '#8338EC',
  education: '#3A86FF',
  travel: '#FB5607',
  business: '#6C757D',
  other: '#95A5A6',
  salary: '#2ECC71',
  investments: '#27AE60',
  gifts: '#E91E63',
  freelance: '#9B59B6',
  groceries: '#FF8A65',
  coffee: '#8D6E63',
  dining: '#FF7043',
  drinks: '#FFA726',
  clothing: '#AB47BC',
  electronics: '#42A5F5',
  fitness: '#66BB6A',
  beauty: '#EC407A',
  pets: '#FFCA28',
  kids: '#26C6DA',
  utilities: '#FFEE58',
  phone: '#5C6BC0',
  internet: '#29B6F6',
  water: '#4FC3F7',
  gas: '#FF7043',
  electricity: '#FFF176',
  rent: '#78909C',
  insurance: '#7E57C2',
  fuel: '#FF8A65',
  parking: '#90A4AE',
  taxi: '#FFC107',
  bus: '#43A047',
  train: '#5D4037',
  bike: '#8BC34A',
  gaming: '#7C4DFF',
  music: '#1DB954',
  streaming: '#E50914',
  movies: '#F44336',
  subscriptions: '#FF5722',
  cloud: '#00BCD4',
  software: '#607D8B',
};

// =============================================================================
// CATEGORY NAMES
// =============================================================================

export const CATEGORY_NAMES: Record<string, string> = {
  food: 'Food & Dining',
  shopping: 'Shopping',
  transport: 'Transport',
  home: 'Home',
  bills: 'Bills & Utilities',
  entertainment: 'Entertainment',
  health: 'Health',
  education: 'Education',
  travel: 'Travel',
  business: 'Business',
  other: 'Other',
  salary: 'Salary',
  investments: 'Investments',
  gifts: 'Gifts',
  freelance: 'Freelance',
  groceries: 'Groceries',
  coffee: 'Coffee',
  dining: 'Dining Out',
  drinks: 'Drinks',
  clothing: 'Clothing',
  electronics: 'Electronics',
  fitness: 'Fitness',
  beauty: 'Beauty',
  pets: 'Pets',
  kids: 'Kids',
  utilities: 'Utilities',
  phone: 'Phone',
  internet: 'Internet',
  water: 'Water',
  gas: 'Gas',
  electricity: 'Electricity',
  rent: 'Rent',
  insurance: 'Insurance',
  fuel: 'Fuel',
  parking: 'Parking',
  taxi: 'Taxi',
  bus: 'Bus',
  train: 'Train',
  bike: 'Bike',
  gaming: 'Gaming',
  music: 'Music',
  streaming: 'Streaming',
  movies: 'Movies',
  subscriptions: 'Subscriptions',
  cloud: 'Cloud',
  software: 'Software',
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get icon component for a category
 */
export function getCategoryIcon(categoryId: string): React.ComponentType<CategoryIconProps> {
  return categoryIconComponents[categoryId as CategoryIconName] ?? IconBox;
}

/**
 * Get color for a category
 */
export function getCategoryColor(categoryId: string): string {
  return CATEGORY_COLORS[categoryId] ?? '#95A5A6';
}

/**
 * Get display name for a category
 */
export function getCategoryName(categoryId: string): string {
  return CATEGORY_NAMES[categoryId] ?? categoryId;
}

/**
 * Render a category icon
 */
export const CategoryIcon: React.FC<{
  categoryId: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  useDefaultColor?: boolean;
}> = ({ categoryId, size = 24, color, strokeWidth = 1.5, useDefaultColor = false }) => {
  const IconComponent = getCategoryIcon(categoryId);
  const iconColor = color ?? (useDefaultColor ? getCategoryColor(categoryId) : undefined);

  return <IconComponent size={size} color={iconColor} strokeWidth={strokeWidth} />;
};

// =============================================================================
// COMMON APP ICONS EXPORT
// =============================================================================

export const AppIcons = {
  // Navigation
  Home: IconHome,
  Settings: IconSettings,
  User: IconUser,
  Search: IconSearch,
  Filter: IconFilter,
  Plus: IconPlus,
  Minus: IconMinus,
  Check: IconCheck,
  X: IconX,
  ChevronRight: IconChevronRight,
  ChevronLeft: IconChevronLeft,
  ChevronDown: IconChevronDown,
  ChevronUp: IconChevronUp,
  DotsVertical: IconDotsVertical,

  // Actions
  Edit: IconEdit,
  Trash: IconTrash,
  Copy: IconCopy,
  Share: IconShare,
  Download: IconDownload,
  Upload: IconUpload,
  Refresh: IconRefresh,
  Logout: IconLogout,

  // Visibility
  Eye: IconEye,
  EyeOff: IconEyeOff,

  // Status
  CircleCheck: IconCircleCheck,
  CircleX: IconCircleX,
  AlertCircle: IconAlertCircle,
  InfoCircle: IconInfoCircle,
  QuestionMark: IconQuestionMark,

  // Trends
  TrendingUp: IconTrendingUp,
  TrendingDown: IconTrendingDown,
  ArrowUpRight: IconArrowUpRight,
  ArrowDownRight: IconArrowDownRight,

  // Finance
  Wallet: IconWallet,
  CreditCard: IconCreditCard,
  Bank: IconBuildingBank,
  Cash: IconCash,
  Receipt: IconReceipt,
  ChartLine: IconChartLine,

  // Communication
  Bell: IconBell,
  Mail: IconMail,
  Message: IconMessage,

  // Time
  Calendar: IconCalendar,
  Clock: IconClock,

  // Security
  Lock: IconLock,
  Key: IconKey,
  Shield: IconShield,

  // Engagement
  Star: IconStar,
  Heart: IconHeart,
  ThumbUp: IconThumbUp,
};

export default CategoryIcon;
