/**
 * FeedbackOverlayHost — the shared, centered "it worked / it didn't" popup.
 *
 * Mounted once near the app root (see App.tsx, beside <Banner />). Renders two
 * store-driven overlays that create/save flows fire imperatively:
 *  - success (checkmark icon + text + golden glow) via `showSuccessOverlay(...)`
 *  - failure (unsuccess icon + text)   via `showErrorOverlay(...)`
 *
 * Both drop over the current screen with a warm golden glow, show an icon and
 * optional message, then dismiss after `durationMs` or on backdrop tap.
 *
 * Success and failure are mutually exclusive per flow, but if both were ever
 * active the failure overlay wins (an error is the more important thing to see).
 */
import React, { useEffect, useRef } from 'react';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Animated, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../theme';
import { vibrate } from '../../haptics';
import {
  hideSuccessOverlay,
  useSuccessOverlay,
} from '../../state/successOverlayStore';
import {
  hideErrorOverlay,
  useErrorOverlay,
} from '../../state/errorOverlayStore';

type OverlayState = { id: number; message?: string; durationMs: number };

/**
 * Warm golden glow around the screen edge that fades gently toward the middle,
 * like dust drifting away. A radial gradient (clear centre, gold rim) fades in,
 * drifts outward very slightly while it fades back out.
 */
function WarmGoldenGlow({ trigger }: { trigger: number | null }) {
  const anim = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (trigger === null) {
      anim.setValue(0);
      drift.setValue(0);
      return;
    }
    anim.setValue(0);
    drift.setValue(0);
    const opacitySeq = Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.delay(2800),
      Animated.timing(anim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]);
    const driftAnim = Animated.timing(drift, {
      toValue: 1,
      duration: 4000,
      useNativeDriver: true,
    });
    const both = Animated.parallel([opacitySeq, driftAnim]);
    both.start();
    return () => both.stop();
  }, [trigger, anim, drift]);
  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { opacity: anim, transform: [{ scale }] },
      ]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="amoriGlow" cx="50%" cy="50%" rx="80%" ry="80%" fx="50%" fy="50%">
            <Stop offset="0" stopColor={GLOW_GOLD} stopOpacity="0" />
            <Stop offset="0.35" stopColor={GLOW_GOLD} stopOpacity="0" />
            <Stop offset="0.55" stopColor={GLOW_GOLD} stopOpacity="0.06" />
            <Stop offset="0.75" stopColor={GLOW_GOLD} stopOpacity="0.18" />
            <Stop offset="0.9" stopColor={GLOW_AMBER} stopOpacity="0.32" />
            <Stop offset="1" stopColor={GLOW_AMBER} stopOpacity="0.45" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#amoriGlow)" />
      </Svg>
    </Animated.View>
  );
}
const GLOW_GOLD = '#FFC56B'; // soft honey gold
const GLOW_AMBER = '#FF9A3C'; // warm amber at the rim

/**
 * Icon with fade-in animation for success/error overlays.
 */
function FeedbackIcon({ source, trigger }: { source: any; trigger: number | null }) {
  const anim = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (trigger === null) {
      anim.setValue(0);
      scale.setValue(0.8);
      return;
    }
    anim.setValue(0);
    scale.setValue(0.8);
    
    Animated.parallel([
      Animated.timing(anim, { 
        toValue: 1, 
        duration: 400, 
        useNativeDriver: true 
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 8,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [trigger, anim, scale]);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ scale }] }}>
      <Image 
        source={source} 
        style={styles.feedbackIcon}
        resizeMode="contain"
      />
    </Animated.View>
  );
}
type FeedbackModalProps = {
  overlay: OverlayState | null;
  hide: () => void;
  /** Haptic pattern to buzz when the overlay appears. */
  haptic: number | number[];
  /** Icon to show (success.png or unsuccess.png). */
  iconSource?: any;
};

/**
 * Shared modal shell for one feedback channel (success OR error). Owns the
 * "clear exactly once, only my own id" dismissal logic so both hosts behave
 * identically. Shows icon + message over a warm golden glow.
 */
function FeedbackModal({ overlay, hide, haptic, iconSource }: FeedbackModalProps) {
  // The id we're currently showing, so the fallback timer and finish handler
  // only ever clear the overlay they belong to (not a newer one).
  const shownId = useRef<number | null>(null);

  useEffect(() => {
    if (!overlay) {
      shownId.current = null;
      return;
    }

    shownId.current = overlay.id;
    vibrate(haptic);

    const timer = setTimeout(() => {
      if (shownId.current === overlay.id) hide();
    }, overlay.durationMs);

    return () => clearTimeout(timer);
  }, [overlay, hide, haptic]);

  const dismiss = () => {
    if (overlay && shownId.current === overlay.id) hide();
  };

  return (
    <Modal
      visible={overlay !== null}
      transparent
      animationType="fade"
      onRequestClose={dismiss}
    >
      <WarmGoldenGlow key={overlay?.id ?? 0} trigger={overlay ? overlay.id : null} />
      <Pressable style={styles.glowBackdrop} onPress={dismiss}>
        <View style={styles.contentCard}>
          {iconSource && overlay ? (
            <FeedbackIcon source={iconSource} trigger={overlay.id} />
          ) : null}
          {overlay?.message ? (
            <Text style={styles.message}>{overlay.message}</Text>
          ) : null}
        </View>
      </Pressable>
    </Modal>
  );
}

export function FeedbackOverlayHost() {
  const success = useSuccessOverlay();
  const error = useErrorOverlay();

  return (
    <>
      {/* Success is suppressed while an error overlay is showing. */}
      <FeedbackModal
        overlay={error ? null : success}
        hide={hideSuccessOverlay}
        haptic={20}
        iconSource={require('../../../../images/icons/success.png')}
      />
      <FeedbackModal
        overlay={error}
        hide={hideErrorOverlay}
        haptic={[0, 30, 40, 30]}
        iconSource={require('../../../../images/icons/unsuccess.png')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  glowBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  contentCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    borderRadius: 24,
    backgroundColor: colors.surfaceCard,
    minWidth: 200,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  feedbackIcon: {
    width: 80,
    height: 80,
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.headlineSm,
    color: colors.neutral,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
