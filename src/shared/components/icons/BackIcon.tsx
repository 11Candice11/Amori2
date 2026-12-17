/**
 * BackIcon — the single shared back chevron used by AppHeader (and anywhere
 * else a "go back" affordance is needed). Consolidates the copies that used to
 * live in DistractionUI, IncidentScreenHeader, SplittingHeader, and various
 * per-screen inline definitions.
 */
import React from 'react';
import { Image, StyleSheet } from 'react-native';

type Props = {
  color?: string;
  size?: number;
};

export function BackIcon({ color, size = 22 }: Props) {
  return (
    <Image
      source={require('../../../../images/icons/back.png')}
      style={[styles.icon, { width: size, height: size }]}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  icon: {},
});
