/**
 * PendingInviteHost — mounted once in App.tsx for authenticated sessions.
 *
 * On mount (and whenever the app comes to the foreground) it calls
 * GET /api/date-invites/pending. If there is a pending invite addressed to the
 * current user, it shows a full-screen overlay with the scroll animation so
 * the partner can accept or reschedule without navigating anywhere first.
 *
 * The overlay is dismissed after the user acts, or they can swipe/tap outside
 * to close it temporarily (it won't re-appear until the next foreground event
 * if the invite is still pending).
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppState, type AppStateStatus } from 'react-native';

import { colors, spacing, typography } from '../../../shared/theme';
import { showSuccessOverlay } from '../../../shared/state/successOverlayStore';
import { showErrorOverlay } from '../../../shared/state/errorOverlayStore';
import { togetherService } from '../services/togetherService';
import {
  DATE_ATMOSPHERE_DISPLAY, DATE_ATMOSPHERE_LABELS,
  DATE_BUDGET_TIER_DISPLAY, DATE_BUDGET_TIER_LABELS,
  DATE_DURATION_BUCKET_DISPLAY, DATE_DURATION_BUCKET_LABELS,
  DATE_TIME_OF_DAY_DISPLAY, DATE_TIME_OF_DAY_LABELS,
  type DateInviteResponse,
} from '../types/together.types';

const SCROLL_BG = '#F5EED8';
const SCROLL_BORDER = '#C8A96A';
const SCROLL_TEXT_DARK = '#3A2A14';
const SCROLL_TEXT_MED = '#7A5C30';
const SCROLL_ACCENT = '#8B1A1A';
const GLOW_COLOR = 'rgba(212,175,55,0.4)';

// ─── Animated scroll ─────────────────────────────────────────────────────────

function AnimatedScrollInner({ children }: { children: React.ReactNode }) {
  const translateY = useRef(new Animated.Value(80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(glowOpacity, { toValue: 0.2, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ]),
    ).start();
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 0, duration: 800, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]).start();
    }, 200);
  }, [translateY, opacity, glowOpacity]);

  return (
    <View style={scrollStyles.outerWrap}>
      <Animated.View style={[scrollStyles.glow, { opacity: glowOpacity }]} pointerEvents="none" />
      <Animated.View style={{ transform: [{ translateY }], opacity }}>
        <View style={scrollStyles.roller} />
        <View style={scrollStyles.inner}>{children}</View>
        <View style={scrollStyles.roller} />
      </Animated.View>
    </View>
  );
}

const scrollStyles = StyleSheet.create({
  outerWrap: { position: 'relative' },
  glow: {
    position: 'absolute',
    top: -16,
    left: -16,
    right: -16,
    bottom: -16,
    borderRadius: 24,
    backgroundColor: GLOW_COLOR,
    zIndex: -1,
  },
  roller: {
    height: 18,
    backgroundColor: '#B8936A',
    borderRadius: 9,
    marginHorizontal: -4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#8B6B42',
  },
  inner: {
    backgroundColor: SCROLL_BG,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: SCROLL_BORDER,
  },
});

// ─── Chip ─────────────────────────────────────────────────────────────────────

function ScrollChip({ label }: { label: string }) {
  return (
    <View style={chipStyles.chip}>
      <Text style={chipStyles.chipText}>{label}</Text>
    </View>
  );
}
const chipStyles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderColor: SCROLL_BORDER,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(200,169,106,0.15)',
  },
  chipText: { color: SCROLL_TEXT_MED, fontSize: 12, fontWeight: '500' },
});

// ─── Countdown ───────────────────────────────────────────────────────────────

function useCountdown(targetDate: Date) {
  const [remaining, setRemaining] = useState(() => Math.max(0, targetDate.getTime() - Date.now()));
  useEffect(() => {
    const id = setInterval(() => {
      const diff = Math.max(0, targetDate.getTime() - Date.now());
      setRemaining(diff);
      if (diff === 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [targetDate]);
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return { days, hours, minutes, started: remaining === 0 };
}

function MiniCountdown({ scheduledAt }: { scheduledAt: Date }) {
  const { days, hours, minutes, started } = useCountdown(scheduledAt);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (started) return <Text style={cdStyles.text}>Your date has started!</Text>;
  return (
    <View style={cdStyles.root}>
      <Text style={cdStyles.label}>COUNTING DOWN</Text>
      <Text style={cdStyles.text}>{pad(days)}d  {pad(hours)}h  {pad(minutes)}m</Text>
    </View>
  );
}
const cdStyles = StyleSheet.create({
  root: { alignItems: 'center', marginBottom: spacing.md },
  label: { ...typography.label, color: colors.gold, fontSize: 10, letterSpacing: 1.5, marginBottom: 4 },
  text: { ...typography.bodySemiBold, color: colors.gold, fontSize: 22 },
});

// ─── Invite overlay content ───────────────────────────────────────────────────

function InviteOverlay({
  invite,
  onDismiss,
}: {
  invite: DateInviteResponse;
  onDismiss: () => void;
}) {
  const [busy, setBusy] = useState(false);

  const scheduledAt = new Date(invite.scheduledAt);

  const metaChips: string[] = [];
  const idea = invite.dateIdea;
  if (idea.atmosphere != null) {
    const k = DATE_ATMOSPHERE_LABELS[idea.atmosphere];
    if (k) metaChips.push(DATE_ATMOSPHERE_DISPLAY[k]);
  }
  if (idea.budgetTier != null) {
    const k = DATE_BUDGET_TIER_LABELS[idea.budgetTier];
    if (k) metaChips.push(DATE_BUDGET_TIER_DISPLAY[k]);
  }
  if (idea.durationBucket != null) {
    const k = DATE_DURATION_BUCKET_LABELS[idea.durationBucket];
    if (k) metaChips.push(DATE_DURATION_BUCKET_DISPLAY[k]);
  }
  if (idea.timeOfDay != null) {
    const k = DATE_TIME_OF_DAY_LABELS[idea.timeOfDay];
    if (k) metaChips.push(DATE_TIME_OF_DAY_DISPLAY[k]);
  }

  const handleAccept = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await togetherService.respondToDateInvite(invite.id, { status: 'Accepted' });
      showSuccessOverlay('Date accepted! Added to your calendar.');
      onDismiss();
    } catch {
      showErrorOverlay("Couldn't accept invite");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={overlayStyles.root}>
      {/* Countdown */}
      <MiniCountdown scheduledAt={scheduledAt} />

      {/* Scroll */}
      <AnimatedScrollInner>
        <Text style={overlayStyles.eyebrow}>SANCTUARY DATE RITUAL</Text>
        <Text style={overlayStyles.title}>{idea.title}</Text>
        {idea.description ? (
          <Text style={overlayStyles.quote} numberOfLines={3}>
            "{idea.description}"
          </Text>
        ) : null}

        {/* Divider */}
        <View style={overlayStyles.divider} />

        <Text style={overlayStyles.fieldLabel}>FROM</Text>
        <Text style={overlayStyles.fieldValue}>{invite.sentByName}</Text>

        <View style={overlayStyles.divider} />

        <Text style={overlayStyles.fieldLabel}>APPOINTED HOUR</Text>
        <Text style={overlayStyles.fieldValue}>
          {scheduledAt.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          {' at '}
          {scheduledAt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </Text>

        {idea.location ? (
          <>
            <View style={overlayStyles.divider} />
            <Text style={overlayStyles.fieldLabel}>SETTING</Text>
            <Text style={overlayStyles.fieldValue}>{idea.location}</Text>
          </>
        ) : null}

        {metaChips.length > 0 ? (
          <View style={overlayStyles.chips}>
            {metaChips.map((c) => <ScrollChip key={c} label={c} />)}
          </View>
        ) : null}

        {invite.playlistUrl ? (
          <>
            <View style={overlayStyles.divider} />
            <Pressable
              onPress={() => Linking.openURL(invite.playlistUrl!).catch(() => {})}
              accessibilityRole="link"
              accessibilityLabel="Open playlist"
            >
              <Text style={overlayStyles.playlist}>{invite.playlistUrl}</Text>
            </Pressable>
          </>
        ) : null}

        {/* Wax seal */}
        <View style={overlayStyles.sealRow}>
          <View style={overlayStyles.seal}>
            <Text style={overlayStyles.sealText}>A</Text>
          </View>
        </View>
      </AnimatedScrollInner>

      {/* Accept button */}
      <Pressable
        style={[overlayStyles.acceptBtn, busy && { opacity: 0.5 }]}
        onPress={handleAccept}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Accept date invite"
      >
        {busy ? (
          <ActivityIndicator color={colors.ctaText} />
        ) : (
          <Text style={overlayStyles.acceptText}>Accept</Text>
        )}
      </Pressable>

      {/* Dismiss */}
      <Pressable
        style={overlayStyles.dismissBtn}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss for now"
      >
        <Text style={overlayStyles.dismissText}>Remind me later</Text>
      </Pressable>
    </View>
  );
}

const overlayStyles = StyleSheet.create({
  root: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  // Scroll interior
  eyebrow: {
    color: SCROLL_TEXT_MED,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontFamily: 'EBGaramond-Regular',
  },
  title: {
    color: SCROLL_TEXT_DARK,
    fontSize: 26,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  quote: {
    color: SCROLL_TEXT_MED,
    fontSize: 14,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: SCROLL_BORDER,
    marginVertical: spacing.sm,
    marginHorizontal: spacing.md,
  },
  fieldLabel: {
    color: SCROLL_TEXT_MED,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginBottom: 2,
    fontFamily: 'EBGaramond-Regular',
  },
  fieldValue: {
    color: SCROLL_TEXT_DARK,
    fontSize: 15,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    marginBottom: spacing.xs,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  playlist: {
    color: SCROLL_TEXT_MED,
    fontSize: 12,
    textDecorationLine: 'underline',
    marginTop: spacing.xs,
  },
  sealRow: { alignItems: 'flex-end', marginTop: spacing.sm },
  seal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SCROLL_ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  // Actions
  acceptBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: spacing.lg,
    shadowColor: 'rgba(139,111,58,0.8)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  acceptText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 16 },
  dismissBtn: { alignItems: 'center', marginTop: spacing.md, padding: spacing.sm },
  dismissText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13 },
});

// ─── Host ─────────────────────────────────────────────────────────────────────

export function PendingInviteHost() {
  const [invite, setInvite] = useState<DateInviteResponse | null>(null);
  const [visible, setVisible] = useState(false);
  const checked = useRef(false);

  const checkPending = async () => {
    try {
      const pending = await togetherService.getPendingDateInvite();
      if (pending) {
        setInvite(pending);
        setVisible(true);
      }
    } catch {
      // silent — don't block the app if this fails
    }
  };

  // Check on first mount
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    // Small delay so the main navigation finishes mounting first
    const t = setTimeout(checkPending, 1500);
    return () => clearTimeout(t);
  }, []);

  // Re-check each time the app comes back to the foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') checkPending();
    });
    return () => sub.remove();
  }, []);

  const handleDismiss = () => {
    setVisible(false);
  };

  if (!invite) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <View style={hostStyles.backdrop}>
        <SafeAreaView style={hostStyles.safe} edges={['top', 'bottom']}>
          <ScrollView
            contentContainerStyle={hostStyles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={hostStyles.header}>
              <Text style={hostStyles.headerSub}>AMORI SANCTUARY</Text>
              <Text style={hostStyles.headerTitle}>Date Invitation</Text>
            </View>
            <InviteOverlay invite={invite} onDismiss={handleDismiss} />
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const hostStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,20,15,0.92)',
  },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: { alignItems: 'center', paddingTop: spacing.lg, marginBottom: spacing.md },
  headerSub: {
    ...typography.label,
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: 'EBGaramond-Regular',
    fontSize: 28,
    color: colors.neutral,
    fontStyle: 'italic',
  },
});
