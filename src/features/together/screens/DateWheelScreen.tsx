/**
 * DateWheelScreen — full-screen spin wheel + coin-toss experience.
 *
 * The wheel is drawn with react-native-svg: equal segments, one per idea
 * (up to MAX_WHEEL_SEGMENTS). Animated.Value drives the rotation, interpolated
 * to degrees. After the spin settles the winning idea is highlighted and shown
 * below the wheel.
 *
 * The Quick Toss Coin modal lets the user enter two option names and "tosses a
 * coin" with a simple opacity flip animation.
 *
 * Last Spun is loaded from GET /api/dates/last-spun.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { colors, spacing, typography } from '../../../shared/theme';
import { AppHeader } from '../../../shared/components/header';
import { resolveMediaUrl } from '../../../services/media/mediaUrl';
import { userSettingsStore } from '../../../shared/state/userSettingsStore';
import type { TogetherStackParamList } from '../../../navigation/TogetherStackParamList';
import { togetherService } from '../services/togetherService';
import { formatShortDate } from '../utils/formatDate';
import type { DateIdeaResponse } from '../types/together.types';

type Nav = NativeStackNavigationProp<TogetherStackParamList, 'DateWheelScreen'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(SCREEN_WIDTH - spacing.md * 2, 340);
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const MAX_WHEEL_SEGMENTS = 20;

// Vibrant multicolor palette for wheel segments
const SEGMENT_COLORS = [
  '#C0392B', // rich red
  '#8E44AD', // deep violet
  '#1A6B8A', // teal blue
  '#D35400', // burnt orange
  '#1E8449', // forest green
  '#B7950B', // dark gold
  '#6C3483', // plum
  '#117A65', // emerald
  '#A04000', // terracotta
  '#154360', // navy
  '#7B241C', // wine
  '#145A32', // dark green
];

// ─── Wheel math ───────────────────────────────────────────────────────────────

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function segmentPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

function labelPosition(cx: number, cy: number, r: number, midDeg: number) {
  return polarToCartesian(cx, cy, r * 0.62, midDeg);
}

// ─── Wheel component ──────────────────────────────────────────────────────────

function WheelSvg({
  ideas,
  winnerIndex,
}: {
  ideas: DateIdeaResponse[];
  winnerIndex: number | null;
}) {
  const n = ideas.length;
  if (n === 0) return null;
  const segDeg = 360 / n;
  const cx = WHEEL_RADIUS;
  const cy = WHEEL_RADIUS;

  return (
    <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>
      {ideas.map((idea, i) => {
        const start = i * segDeg;
        const end = start + segDeg;
        const mid = start + segDeg / 2;
        const fill = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
        const isWinner = winnerIndex === i;
        const labelPos = labelPosition(cx, cy, WHEEL_RADIUS, mid);

        return (
          <G key={idea.id}>
            <Path
              d={segmentPath(cx, cy, WHEEL_RADIUS, start, end)}
              fill={isWinner ? colors.gold : fill}
              stroke={colors.background}
              strokeWidth={1.5}
            />
            <SvgText
              x={labelPos.x}
              y={labelPos.y}
              textAnchor="middle"
              fill={isWinner ? colors.ctaText : colors.neutral}
              fontSize={n > 10 ? 8 : 10}
              fontWeight="600"
              rotation={mid - 90}
              originX={labelPos.x}
              originY={labelPos.y}
            >
              {idea.title.length > 12 ? idea.title.slice(0, 11) + '…' : idea.title}
            </SvgText>
          </G>
        );
      })}
      {/* Centre circle */}
      <Circle cx={cx} cy={cy} r={28} fill={colors.ctaBackground} />
      <SvgText
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        fill={colors.ctaText}
        fontSize={11}
        fontWeight="700"
      >
        SPIN
      </SvgText>
    </Svg>
  );
}

// ─── Coin toss modal ──────────────────────────────────────────────────────────

function CoinTossModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const flipAnim = useRef(new Animated.Value(1)).current;

  const toss = useCallback(() => {
    const winner = Math.random() < 0.5 ? optionA.trim() || 'Option A' : optionB.trim() || 'Option B';
    // Flip animation: fade out → set result → fade in
    Animated.timing(flipAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.out(Easing.quad),
    }).start(() => {
      setResult(winner);
      Animated.timing(flipAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }).start();
    });
  }, [optionA, optionB, flipAnim]);

  const reset = useCallback(() => {
    setResult(null);
    setOptionA('');
    setOptionB('');
    flipAnim.setValue(1);
  }, [flipAnim]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={coinStyles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close coin toss">
        <Pressable style={coinStyles.sheet} onPress={() => {}} accessibilityRole="none">
          <View style={coinStyles.handle} />
          <Text style={coinStyles.title}>Quick Toss Coin</Text>
          <Text style={coinStyles.subtitle}>Enter two options, let fate decide.</Text>

          <TextInput
            style={coinStyles.input}
            placeholder="Option A"
            placeholderTextColor={colors.neutralSubtle}
            value={optionA}
            onChangeText={setOptionA}
            accessibilityLabel="Coin toss option A"
          />
          <TextInput
            style={coinStyles.input}
            placeholder="Option B"
            placeholderTextColor={colors.neutralSubtle}
            value={optionB}
            onChangeText={setOptionB}
            accessibilityLabel="Coin toss option B"
          />

          <Animated.View style={{ opacity: flipAnim, alignItems: 'center', marginVertical: spacing.md }}>
            {result ? (
              <>
                <Text style={coinStyles.winLabel}>🪙 The coin chose:</Text>
                <Text style={coinStyles.winText}>{result}</Text>
              </>
            ) : (
              <Text style={coinStyles.winPlaceholder}>Tap "Toss the Coin" to decide</Text>
            )}
          </Animated.View>

          <Pressable
            style={({ pressed }) => [coinStyles.tossBtn, pressed && { opacity: 0.75 }]}
            onPress={toss}
            accessibilityRole="button"
            accessibilityLabel="Toss the coin"
          >
            <Text style={coinStyles.tossBtnText}>Toss the Coin</Text>
          </Pressable>

          {result ? (
            <Pressable
              style={coinStyles.tossAgainBtn}
              onPress={reset}
              accessibilityRole="button"
              accessibilityLabel="Toss again"
            >
              <Text style={coinStyles.tossAgainText}>Toss again</Text>
            </Pressable>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const coinStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surfaceCard,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 36 : spacing.lg,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.headlineSm, color: colors.neutral, textAlign: 'center', marginBottom: 4 },
  subtitle: { ...typography.bodySm, color: colors.neutralMuted, textAlign: 'center', marginBottom: spacing.md },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.neutral,
    ...typography.body,
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  winLabel: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12, marginBottom: 4 },
  winText: { ...typography.headlineSm, color: colors.gold, textAlign: 'center', fontSize: 22 },
  winPlaceholder: { ...typography.bodySm, color: colors.neutralSubtle, fontSize: 12 },
  tossBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: spacing.sm,
  },
  tossBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 15 },
  tossAgainBtn: { alignItems: 'center', marginTop: spacing.md },
  tossAgainText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13 },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export function DateWheelScreen() {
  const navigation = useNavigation<Nav>();
  const user = userSettingsStore.get();

  const [ideas, setIdeas] = useState<DateIdeaResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [lastSpun, setLastSpun] = useState<DateIdeaResponse | null>(null);
  const [showCoin, setShowCoin] = useState(false);

  // The rotation value represents cumulative rotation (never resets).
  const rotationRef = useRef(new Animated.Value(0));
  const totalRotationRef = useRef(0); // tracks the actual degrees

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      togetherService.getDateIdeas().catch(() => [] as DateIdeaResponse[]),
      togetherService.getLastSpunDateIdea().catch(() => null),
    ]).then(([allIdeas, last]) => {
      if (cancelled) return;
      const active = allIdeas.filter((i) => !i.isCompleted).slice(0, MAX_WHEEL_SEGMENTS);
      setIdeas(active);
      setLastSpun(last);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);


  const handleSpin = useCallback(() => {
    if (spinning || ideas.length === 0) return;
    setSpinning(true);
    setWinnerIndex(null);

    const n = ideas.length;
    const segDeg = 360 / n;
    // Choose a random winner segment
    const winner = Math.floor(Math.random() * n);
    // Extra spin: 5–8 full rotations plus landing on winner's center
    const extra = (5 + Math.floor(Math.random() * 4)) * 360;
    // The pointer is at the top (0°). After the spin, the winning segment's
    // midpoint should be at the top. Segments start at 0° and go clockwise.
    // Segment i spans [i*segDeg, (i+1)*segDeg]; its midpoint is at (i+0.5)*segDeg.
    // We want the wheel rotated so that midpoint is at the top.
    const targetAlignment = 360 - (winner + 0.5) * segDeg;
    const currentMod = totalRotationRef.current % 360;
    const delta = ((targetAlignment - currentMod) + 360) % 360;
    const totalDelta = extra + delta;

    totalRotationRef.current += totalDelta;

    Animated.timing(rotationRef.current, {
      toValue: totalRotationRef.current,
      duration: 3200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setWinnerIndex(winner);
      setSpinning(false);
    });
  }, [spinning, ideas]);

  const spin = rotationRef.current.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
    extrapolate: 'extend',
  });

  const winner = winnerIndex != null ? ideas[winnerIndex] ?? null : null;
  const lastSpunImage = lastSpun?.imageUrl ? resolveMediaUrl(lastSpun.imageUrl) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="Date Wheel"
        subtitle={user?.name ?? undefined}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Title section */}
        <View style={styles.pillWrap}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>• TONIGHT'S FATE • SPONTANEOUS DECIDER •</Text>
          </View>
        </View>
        <Text style={styles.heading}>Let the Wheel Decide</Text>
        <Text style={styles.headingDesc}>
          Overcoming decision fatigue. One sacred spin locks in your spontaneous adventure.
        </Text>

        {/* Wheel */}
        {loading ? (
          <View style={styles.wheelPlaceholder}>
            <Text style={styles.loadingText}>Loading your date ideas…</Text>
          </View>
        ) : ideas.length === 0 ? (
          <View style={styles.wheelPlaceholder}>
            <Text style={styles.emptyText}>Add date ideas to spin the wheel!</Text>
            <Pressable
              style={styles.addIdeaBtn}
              onPress={() => navigation.navigate('AddDateIdea')}
              accessibilityRole="button"
              accessibilityLabel="Add a date idea"
            >
              <Image
                source={require('../../../../images/icons/add.png')}
                style={styles.addIcon}
                resizeMode="contain"
              />
              <Text style={styles.addIdeaBtnText}>Add a Date Idea</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.wheelContainer}>
            {/* Pointer triangle */}
            <View style={styles.pointer} />
            <Pressable
              onPress={handleSpin}
              disabled={spinning}
              accessibilityRole="button"
              accessibilityLabel="Spin the wheel"
            >
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <WheelSvg ideas={ideas} winnerIndex={winnerIndex} />
              </Animated.View>
            </Pressable>
          </View>
        )}

        {/* Below-wheel */}
        <Text style={styles.tapHint}>✦ Tap spin or the golden button to lock fate</Text>

        {winner ? (
          <View style={styles.winnerCard}>
            <Text style={styles.winnerLabel}>Selected!</Text>
            <Text style={styles.winnerTitle}>{winner.title}</Text>
            {winner.description ? (
              <Text style={styles.winnerDesc} numberOfLines={3}>{winner.description}</Text>
            ) : null}
            <Pressable
              style={({ pressed }) => [styles.planBtn, pressed && { opacity: 0.75 }]}
              onPress={() => winner && navigation.navigate('PlanDateScreen', { idea: winner })}
              accessibilityRole="button"
              accessibilityLabel={`Plan ${winner.title}`}
            >
              <Text style={styles.planBtnText}>Plan this date →</Text>
            </Pressable>
          </View>
        ) : null}

        {/* CTA buttons */}
        <Pressable
          style={({ pressed }) => [styles.spinBtn, (spinning || ideas.length === 0) && styles.spinBtnDisabled, pressed && { opacity: 0.75 }]}
          onPress={handleSpin}
          disabled={spinning || ideas.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Spin the date wheel"
        >
          <Text style={styles.spinBtnText}>
            {spinning ? 'Spinning…' : 'Spin the Wheel'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.75 }]}
          onPress={() => setShowCoin(true)}
          accessibilityRole="button"
          accessibilityLabel="Quick toss coin"
        >
          <Text style={styles.outlineBtnText}>Quick Toss Coin</Text>
        </Pressable>

        {/* Synced row */}
        <Text style={styles.syncedText}>
          • Synced with your partner's phone • Both spin together
        </Text>

        {/* Last spun */}
        {lastSpun ? (
          <View style={styles.lastSpunSection}>
            <Text style={styles.lastSpunTitle}>Last Spun</Text>
            <View style={styles.lastSpunCard}>
              {lastSpunImage ? (
                <Image
                  source={{ uri: lastSpunImage }}
                  style={styles.lastSpunImage}
                  resizeMode="cover"
                  accessibilityLabel={`Photo for ${lastSpun.title}`}
                />
              ) : null}
              <View style={styles.lastSpunInfo}>
                <Text style={styles.lastSpunName}>{lastSpun.title}</Text>
                <Text style={styles.lastSpunMeta}>
                  Loved by {lastSpun.createdByName}
                  {lastSpun.completedAt ? ` • ${formatShortDate(lastSpun.completedAt) ?? ''}` : ''}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <CoinTossModal visible={showCoin} onClose={() => setShowCoin(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, alignItems: 'center' },

  // Title section
  pillWrap: { marginBottom: spacing.sm },
  pill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pillText: { ...typography.label, color: colors.neutralMuted, fontSize: 10, letterSpacing: 1 },
  heading: {
    ...typography.headlineSm,
    color: colors.neutral,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  headingDesc: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    textAlign: 'center',
    fontSize: 13,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },

  // Wheel
  wheelContainer: { alignItems: 'center', marginBottom: spacing.sm, position: 'relative' },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.gold,
    alignSelf: 'center',
    zIndex: 10,
    marginBottom: -4,
  },
  wheelPlaceholder: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  loadingText: { ...typography.bodySm, color: colors.neutralMuted },
  emptyText: { ...typography.bodySm, color: colors.neutralMuted, textAlign: 'center' },
  addIdeaBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addIcon: {
    width: 16,
    height: 16,
  },
  addIdeaBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 13 },

  // Below-wheel
  tapHint: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  // Winner card
  winnerCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
  },
  winnerLabel: {
    ...typography.label,
    color: colors.gold,
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  winnerTitle: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 18, marginBottom: 4 },
  winnerDesc: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13, marginBottom: spacing.sm },
  planBtn: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  planBtnText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 13 },

  // Spin CTA
  spinBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 15,
    width: '100%',
    marginBottom: spacing.sm,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderTopColor: 'rgba(139,111,58,1)',
    borderLeftColor: 'rgba(139,111,58,0.9)',
    borderRightColor: 'rgba(107,86,44,1)',
    borderBottomColor: 'rgba(107,86,44,1)',
    shadowColor: 'rgba(139,111,58,0.8)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  spinBtnDisabled: { opacity: 0.4 },
  spinBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 15 },

  // Outline button (single — Quick Toss Coin)
  outlineBtn: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: spacing.md,
  },
  outlineBtnText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 13 },

  // Synced row
  syncedText: {
    ...typography.label,
    color: colors.neutralSubtle,
    fontSize: 10,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },

  // Last spun
  lastSpunSection: { width: '100%', marginTop: spacing.sm },
  lastSpunTitle: {
    ...typography.bodySemiBold,
    color: colors.neutral,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  lastSpunCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  lastSpunImage: { width: 80, height: 80 },
  lastSpunInfo: { flex: 1, padding: spacing.md, justifyContent: 'center', gap: 4 },
  lastSpunName: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 15 },
  lastSpunMeta: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12 },
});
