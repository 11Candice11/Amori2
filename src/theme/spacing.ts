import { Dimensions } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const layout = {
  width: Dimensions.get('window').width,
  tabBarHeight: 72,
  tabBarTopRadius: 20,
  tabIconSize: 24,
  /** Standard corner radius for cards, main containers */
  cardRadius: 16,
  /** Standard corner radius for inputs, buttons, smaller elements */
  inputRadius: 12,
} as const;
