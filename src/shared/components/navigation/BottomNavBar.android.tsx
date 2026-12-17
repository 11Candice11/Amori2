import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';

import { TAB_BAR_ROUTES, TAB_CONFIG } from '../../../navigation/types';
import { colors, layout } from '../../theme';
import type { BottomNavBarProps } from './BottomNavBar.types';
import { TabBarItem } from './TabBarItem';

/**
 * Android bottom navigation bar.
 * Material 3–inspired: elevated surface, ripple feedback, system nav inset padding.
 */
export function BottomNavBar({ state, descriptors, navigation }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          // Skip hidden routes (e.g. the Hug flow) that have no bar button.
          if (!TAB_BAR_ROUTES.includes(route.name)) return null;

          const { options } = descriptors[route.key];
          const tabConfig = TAB_CONFIG.find((tab) => tab.name === route.name);
          const label = tabConfig?.label ?? options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              // When switching to a different tab, reset that tab's stack to show only
              // its root screen. This ensures that tapping Together after navigating
              // Home -> MonthlyMemories -> Home shows TogetherHome instead of MonthlyMemories.
              navigation.dispatch({
                ...CommonActions.reset({
                  index: 0,
                  routes: [{ name: route.name }],
                }),
                target: state.key,
              });
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabBarItem
              key={route.key}
              route={route}
              label={label}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
              androidRipple
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: layout.tabBarHeight,
    backgroundColor: colors.surfaceCard,
    borderTopLeftRadius: layout.tabBarTopRadius,
    borderTopRightRadius: layout.tabBarTopRadius,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderHairline,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
});
