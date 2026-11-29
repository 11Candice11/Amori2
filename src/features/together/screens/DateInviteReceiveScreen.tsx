/**
 * DateInviteReceiveScreen — the invite "scroll unwrap" experience.
 *
 * Entered when the recipient taps a "DateInviteReceived" push notification, or
 * when navigated to directly (e.g. from a pending invite on the dashboard).
 *
 * Layout (all within a SafeAreaView):
 *   - Countdown above the scroll (days / hours / minutes until scheduledAt)
 *   - Animated scroll: starts rolled up and unfurls on mount (translateY + opacity)
 *   - Golden glow pulsing around the scroll while unfurling
 *   - Scroll interior: same parchment look as PlanDateScreen, plus playlist chip
 *   - Accept / Request Reschedule buttons
 *   - If the user is the sender, they see the invite in read-only mode with a
 *     Cancel button instead
 *
 * Reschedule: opens a small inline panel to pick a new date/time and optional
 * message, then calls POST /api/date-invites/{id}/respond.
 *
 * Accepted: calls POST /api/date-invites/{id}/respond with Accepted, which
 * creates the shared calendar event server-side. Shows a success overlay and
 * pops back.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { colors, spacing, typography } from '../../../shared/theme';
import { AppHeader } from '../../../shared/components/header';
import { showSuccessOverlay } from '../../../shared/state/successOverlayStore';
import { showErrorOverlay } from '../../../shared/state/errorOverlayStore';
import { showError } from '../../../shared/state/bannerStore';
import { KEYBOARD_DONE_ACCESSORY_ID, KeyboardDoneAccessory } from '../../../shared/components/inputs';
import { userSettingsStore } from '../../../shared/state/userSettingsStore';
import type { TogetherStackParamList } from '../../../navigation/TogetherStackParamList';
import { togetherService } from '../services/togetherService';
import {
  DATE_ATMOSPHERE_DISPLAY, DATE_ATMOSPHERE_LABELS,
  DATE_BUDGET_TIER_DISPLAY, DATE_BUDGET_TIER_LABELS,
  DATE_DURATION_BUCKET_DISPLAY, DATE_DURATION_BUCKET_LABELS,
  DATE_TIME_OF_DAY_DISPLAY, DATE_TIME_OF_DAY_LABELS,
  type DateInviteResponse,
} from '../types/together.types';
import { normalizeLink } from '../utils/links';

type Nav = NativeStackNavigationProp<TogetherStackParamList, 'DateInviteReceiveScreen'>;
type Rt = RouteProp<TogetherStackParamList, 'DateInviteReceiveScreen'>;

const SCROLL_BG = '#F5EED8';
const SCROLL_BORDER = '#C8A96A';
const SCROLL_TEXT_DARK = '#3A2A14';
const SCROLL_TEXT_MED = '#7A5C30';
const SCROLL_ACCENT = '#8B1A1A';
const GLOW_COLOR = 'rgba(212,175,55,0.35)';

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

function CountdownDisplay({ scheduledAt }: { scheduledAt: Date }) {
  const { days, hours, minutes, started } = useCountdown(scheduledAt);
  const pad = (n: number) => String(n).padStart(2, '0');

  if (started) {
    return (
      <View style={cdStyles.root}>
        <Text style={cdStyles.startedText}>Your date has started!</Text>
      </View>
    );
  }

  return (
    <View style={cdStyles.root}>
      <View style={cdStyles.labelRow}>
        <Text style={cdStyles.eyebrow}>COUNTING DOWN</Text>
      </View>
      <View style={cdStyles.boxes}>
        <View style={cdStyles.box}>
          <Text style={cdStyles.num}>{pad(days)}</Text>
          <Text style={cdStyles.unit}>DAYS</Text>
        </View>
        <Text style={cdStyles.sep}>:</Text>
        <View style={cdStyles.box}>
          <Text style={cdStyles.num}>{pad(hours)}</Text>
          <Text style={cdStyles.unit}>HOURS</Text>
        </View>
        <Text style={cdStyles.sep}>:</Text>
        <View style={cdStyles.box}>
          <Text style={cdStyles.num}>{pad(minutes)}</Text>
          <Text style={cdStyles.unit}>MINUTES</Text>
        </View>
      </View>
    </View>
  );
}

const cdStyles = StyleSheet.create({
  root: {
    padding: spacing.md,
    alignItems: 'center',
  },
  labelRow: { flexDirection: 'row', marginBottom: spacing.sm },
  eyebrow: {
    ...typography.label,
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  boxes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  box: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 64,
  },
  num: { ...typography.bodySemiBold, color: colors.gold, fontSize: 28, lineHeight: 32 },
  unit: { ...typography.label, color: colors.neutralMuted, fontSize: 9, letterSpacing: 1 },
  sep: { color: colors.gold, fontSize: 24, fontWeight: '700', marginBottom: 12 },
  startedText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 16 },
});

// ─── Scroll chip ─────────────────────────────────────────────────────────────

function ScrollChip({ label }: { label: string }) {
  return (
    <View style={scrollStyles.chip}>
      <Text style={scrollStyles.chipText}>{label}</Text>
    </View>
  );
}

const scrollStyles = StyleSheet.create({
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

// ─── Animated scroll wrapper ──────────────────────────────────────────────────

function AnimatedScroll({ children }: { children: React.ReactNode }) {
  // Unfurl: slides up from below and fades in over 700ms
  const translateY = useRef(new Animated.Value(60)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  // Glow pulse
  const glowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start glow pulse immediately
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(glowOpacity, { toValue: 0.2, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ]),
    ).start();

    // Unfurl after a short delay
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 0, duration: 700, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]).start();
    }, 300);
  }, [translateY, opacity, glowOpacity]);

  return (
    <View>
      {/* Glow ring */}
      <Animated.View
        style={[scrollWrapStyles.glow, { opacity: glowOpacity }]}
        pointerEvents="none"
      />
      <Animated.View style={{ transform: [{ translateY }], opacity }}>
        {/* Top roller */}
        <View style={scrollWrapStyles.roller} />
        <View style={scrollWrapStyles.inner}>{children}</View>
        {/* Bottom roller */}
        <View style={scrollWrapStyles.roller} />
      </Animated.View>
    </View>
  );
}

const scrollWrapStyles = StyleSheet.create({
  glow: {
    position: 'absolute',
    top: -12,
    left: -12,
    right: -12,
    bottom: -12,
    borderRadius: 20,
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

// ─── Reschedule panel ─────────────────────────────────────────────────────────

function ReschedulePanel({
  onConfirm,
  onCancel,
  busy,
}: {
  onConfirm: (suggestedAt: Date, message: string) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 1);
  defaultDate.setHours(20, 0, 0, 0);
  const [date, setDate] = useState(defaultDate);
  const [message, setMessage] = useState('');

  const pad = (n: number) => String(n).padStart(2, '0');
  const adjustDate = (days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(d);
  };
  const adjustHour = (delta: number) => {
    const d = new Date(date);
    d.setHours((d.getHours() + delta + 24) % 24);
    setDate(d);
  };
  const adjustMinute = (delta: number) => {
    const d = new Date(date);
    const m = Math.round(d.getMinutes() / 15) * 15 + delta;
    if (m >= 60) { d.setMinutes(0); d.setHours(d.getHours() + 1); }
    else if (m < 0) { d.setMinutes(45); d.setHours(d.getHours() - 1); }
    else d.setMinutes(m);
    setDate(d);
  };

  return (
    <View style={rsStyles.root}>
      <Text style={rsStyles.title}>Suggest a New Time</Text>

      {/* Date */}
      <View style={rsStyles.dateRow}>
        <Pressable onPress={() => adjustDate(-1)} style={rsStyles.arrow} accessibilityRole="button" accessibilityLabel="Previous day">
          <Text style={rsStyles.arrowText}>‹</Text>
        </Pressable>
        <Text style={rsStyles.dateText}>
          {date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' })}
        </Text>
        <Pressable onPress={() => adjustDate(1)} style={rsStyles.arrow} accessibilityRole="button" accessibilityLabel="Next day">
          <Text style={rsStyles.arrowText}>›</Text>
        </Pressable>
      </View>

      {/* Time */}
      <View style={rsStyles.timeRow}>
        <View style={rsStyles.spinBox}>
          <Pressable onPress={() => adjustHour(1)} accessibilityRole="button" accessibilityLabel="Increase hour"><Text style={rsStyles.spinArrow}>▲</Text></Pressable>
          <Text style={rsStyles.timeNum}>{pad(date.getHours())}</Text>
          <Pressable onPress={() => adjustHour(-1)} accessibilityRole="button" accessibilityLabel="Decrease hour"><Text style={rsStyles.spinArrow}>▼</Text></Pressable>
        </View>
        <Text style={rsStyles.colon}>:</Text>
        <View style={rsStyles.spinBox}>
          <Pressable onPress={() => adjustMinute(15)} accessibilityRole="button" accessibilityLabel="Increase minutes"><Text style={rsStyles.spinArrow}>▲</Text></Pressable>
          <Text style={rsStyles.timeNum}>{pad(Math.round(date.getMinutes() / 15) * 15 % 60)}</Text>
          <Pressable onPress={() => adjustMinute(-15)} accessibilityRole="button" accessibilityLabel="Decrease minutes"><Text style={rsStyles.spinArrow}>▼</Text></Pressable>
        </View>
      </View>

      <TextInput
        style={rsStyles.input}
        placeholder="Optional message..."
        placeholderTextColor={colors.neutralSubtle}
        value={message}
        onChangeText={setMessage}
        maxLength={300}
        inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
        accessibilityLabel="Reschedule message"
      />

      <View style={rsStyles.btnRow}>
        <Pressable style={rsStyles.cancelBtn} onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancel reschedule">
          <Text style={rsStyles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          style={[rsStyles.confirmBtn, busy && { opacity: 0.5 }]}
          onPress={() => onConfirm(date, message)}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Confirm reschedule suggestion"
        >
          {busy ? <ActivityIndicator color={colors.ctaText} size="small" /> : <Text style={rsStyles.confirmText}>Suggest</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const rsStyles = StyleSheet.create({
  root: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  title: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 15 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { padding: spacing.sm },
  arrowText: { color: colors.gold, fontSize: 22, lineHeight: 24 },
  dateText: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 13, flex: 1, textAlign: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  spinBox: { alignItems: 'center', gap: 4 },
  spinArrow: { color: colors.gold, fontSize: 12 },
  timeNum: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 24, minWidth: 36, textAlign: 'center' },
  colon: { ...typography.bodySemiBold, color: colors.neutralMuted, fontSize: 24, marginBottom: 4 },
  input: {
    backgroundColor: colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.neutral,
    ...typography.body,
    fontSize: 14,
  },
  btnRow: { flexDirection: 'row', gap: spacing.sm },
  cancelBtn: { flex: 1, padding: spacing.sm, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  cancelText: { ...typography.bodySemiBold, color: colors.neutralMuted, fontSize: 13 },
  confirmBtn: { flex: 1, padding: spacing.sm, alignItems: 'center', borderRadius: 10, backgroundColor: colors.ctaBackground },
  confirmText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 13 },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export function DateInviteReceiveScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { inviteId } = route.params;

  const user = userSettingsStore.get();
  const [invite, setInvite] = useState<DateInviteResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showReschedule, setShowReschedule] = useState(false);

  useEffect(() => {
    togetherService.getDateInviteById(inviteId)
      .then(setInvite)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load invite.'))
      .finally(() => setLoading(false));
  }, [inviteId]);

  const isRecipient = invite ? user?.id === invite.recipientUserId : false;
  const isSender = invite ? user?.id === invite.sentByUserId : false;
  const isOpen = invite?.status === 'Pending' || invite?.status === 'RescheduleRequested';

  const scheduledAt = useMemo(
    () => invite ? new Date(invite.scheduledAt) : new Date(),
    [invite],
  );

  // Build meta chips
  const metaChips = useMemo<string[]>(() => {
    if (!invite) return [];
    const idea = invite.dateIdea;
    const chips: string[] = [];
    if (idea.atmosphere != null) {
      const k = DATE_ATMOSPHERE_LABELS[idea.atmosphere];
      if (k) chips.push(DATE_ATMOSPHERE_DISPLAY[k]);
    }
    if (idea.budgetTier != null) {
      const k = DATE_BUDGET_TIER_LABELS[idea.budgetTier];
      if (k) chips.push(DATE_BUDGET_TIER_DISPLAY[k]);
    }
    if (idea.durationBucket != null) {
      const k = DATE_DURATION_BUCKET_LABELS[idea.durationBucket];
      if (k) chips.push(DATE_DURATION_BUCKET_DISPLAY[k]);
    }
    if (idea.timeOfDay != null) {
      const k = DATE_TIME_OF_DAY_LABELS[idea.timeOfDay];
      if (k) chips.push(DATE_TIME_OF_DAY_DISPLAY[k]);
    }
    return chips;
  }, [invite]);

  const handleAccept = useCallback(async () => {
    if (!invite || busy) return;
    setBusy(true);
    setError(null);
    try {
      await togetherService.respondToDateInvite(invite.id, { status: 'Accepted' });
      showSuccessOverlay('Date accepted! Added to your calendar.');
      // Reset the Together stack to just the home screen so the user lands
      // on Together rather than whatever was underneath in the stack.
      navigation.reset({ index: 0, routes: [{ name: 'TogetherHome' }] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Couldn't accept the invite";
      setError(msg);
      showErrorOverlay("Couldn't accept invite");
    } finally {
      setBusy(false);
    }
  }, [invite, busy, navigation]);

  const handleRescheduleConfirm = useCallback(async (suggestedAt: Date, message: string) => {
    if (!invite || busy) return;
    setBusy(true);
    setError(null);
    try {
      await togetherService.respondToDateInvite(invite.id, {
        status: 'RescheduleRequested',
        suggestedAt: suggestedAt.toISOString(),
        rescheduleMessage: message.trim() || null,
      });
      showSuccessOverlay('Reschedule suggestion sent.');
      navigation.reset({ index: 0, routes: [{ name: 'TogetherHome' }] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Couldn't send reschedule";
      setError(msg);
      showErrorOverlay("Couldn't send reschedule");
    } finally {
      setBusy(false);
    }
  }, [invite, busy, navigation]);

  const handleCancel = useCallback(async () => {
    if (!invite || busy) return;
    setBusy(true);
    setError(null);
    try {
      await togetherService.cancelDateInvite(invite.id);
      showSuccessOverlay('Invite cancelled.');
      navigation.reset({ index: 0, routes: [{ name: 'TogetherHome' }] });
    } catch (err) {
      showError("Couldn't cancel invite");
    } finally {
      setBusy(false);
    }
  }, [invite, busy, navigation]);

  const title = invite?.status === 'Accepted'
    ? 'It\'s a date!'
    : 'Date Invite';

  const subtitle = invite?.status === 'Accepted'
    ? `${invite.sentByName} sent you an invitation`
    : invite ? `From ${invite.sentByName}` : '';

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <AppHeader title="Date Invite" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (error && !invite) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <AppHeader title="Date Invite" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!invite) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title={title}
        subtitle={subtitle}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Countdown */}
        <CountdownDisplay scheduledAt={scheduledAt} />

        {/* Animated scroll */}
        <AnimatedScroll>
          <Text style={styles.scrollEyebrow}>SACRED SANCTUARY RENDEZVOUS</Text>
          <Text style={styles.scrollTitle}>{invite.dateIdea.title}</Text>
          {invite.dateIdea.description ? (
            <Text style={styles.scrollQuote} numberOfLines={4}>
              "{invite.dateIdea.description}"
            </Text>
          ) : null}

          <View style={styles.scrollDivider} />

          <Text style={styles.scrollFieldLabel}>APPOINTED HOUR</Text>
          <Text style={styles.scrollFieldValue}>
            {scheduledAt.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
            {' at '}
            {scheduledAt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
          </Text>

          {invite.dateIdea.location ? (
            <>
              <View style={styles.scrollDivider} />
              <Text style={styles.scrollFieldLabel}>SETTING & GROUNDS</Text>
              <Text style={styles.scrollFieldValue}>{invite.dateIdea.location}</Text>
            </>
          ) : null}

          {metaChips.length > 0 ? (
            <View style={styles.scrollChips}>
              {metaChips.map((chip) => <ScrollChip key={chip} label={chip} />)}
            </View>
          ) : null}

          {invite.playlistUrl ? (
            <>
              <View style={styles.scrollDivider} />
              <Pressable
                onPress={() => Linking.openURL(invite.playlistUrl!).catch(() => {})}
                accessibilityRole="link"
                accessibilityLabel="Open playlist"
              >
                <Text style={styles.playlistLink}>Playlist: {invite.playlistUrl}</Text>
              </Pressable>
            </>
          ) : null}

          {/* Wax seal */}
          <View style={styles.sealRow}>
            <View style={styles.seal}>
              <Text style={styles.sealText}>A</Text>
            </View>
          </View>
        </AnimatedScroll>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Recipient actions */}
        {isRecipient && isOpen ? (
          <>
            {!showReschedule ? (
              <>
                <Pressable
                  style={[styles.acceptBtn, busy && { opacity: 0.5 }]}
                  onPress={handleAccept}
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel="Add this date to your calendar"
                >
                  {busy ? (
                    <ActivityIndicator color={colors.ctaText} />
                  ) : (
                    <Text style={styles.acceptBtnText}>Add to Calendar</Text>
                  )}
                </Pressable>
                <Pressable
                  style={styles.rescheduleBtn}
                  onPress={() => setShowReschedule(true)}
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel="Request a reschedule"
                >
                  <Text style={styles.rescheduleBtnText}>Request Reschedule</Text>
                </Pressable>
              </>
            ) : (
              <ReschedulePanel
                onConfirm={handleRescheduleConfirm}
                onCancel={() => setShowReschedule(false)}
                busy={busy}
              />
            )}
          </>
        ) : null}

        {/* Sender can cancel while pending */}
        {isSender && invite.status === 'Pending' ? (
          <Pressable
            style={[styles.rescheduleBtn, busy && { opacity: 0.5 }]}
            onPress={handleCancel}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Cancel this invite"
          >
            <Text style={styles.rescheduleBtnText}>Cancel Invite</Text>
          </Pressable>
        ) : null}

        {/* Accepted state */}
        {invite.status === 'Accepted' ? (
          <View style={styles.acceptedBadge}>
            <Text style={styles.acceptedText}>Accepted — added to your shared calendar</Text>
          </View>
        ) : null}

        {/* Reschedule requested state */}
        {invite.status === 'RescheduleRequested' && invite.suggestedAt ? (
          <View style={styles.rescheduledBadge}>
            <Text style={styles.rescheduledTitle}>New time suggested</Text>
            <Text style={styles.rescheduledTime}>
              {new Date(invite.suggestedAt).toLocaleDateString(undefined, {
                weekday: 'short', day: 'numeric', month: 'long',
              })}
              {' at '}
              {new Date(invite.suggestedAt).toLocaleTimeString(undefined, {
                hour: '2-digit', minute: '2-digit',
              })}
            </Text>
            {invite.rescheduleMessage ? (
              <Text style={styles.rescheduledMsg}>"{invite.rescheduleMessage}"</Text>
            ) : null}
          </View>
        ) : null}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
      <KeyboardDoneAccessory />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },

  // Scroll interior — EBGaramond italic for parchment feel
  scrollEyebrow: {
    color: SCROLL_TEXT_MED,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontFamily: 'EBGaramond-Regular',
  },
  scrollTitle: {
    color: SCROLL_TEXT_DARK,
    fontSize: 26,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  scrollQuote: {
    color: SCROLL_TEXT_MED,
    fontSize: 14,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  scrollDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: SCROLL_BORDER,
    marginVertical: spacing.md,
    marginHorizontal: spacing.md,
  },
  scrollFieldLabel: {
    color: SCROLL_TEXT_MED,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginBottom: 4,
    fontFamily: 'EBGaramond-Regular',
  },
  scrollFieldValue: {
    color: SCROLL_TEXT_DARK,
    fontSize: 15,
    fontFamily: 'EBGaramond-Regular',
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  scrollChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  playlistLink: {
    color: SCROLL_TEXT_MED,
    fontSize: 12,
    textDecorationLine: 'underline',
    marginTop: spacing.xs,
  },
  sealRow: { alignItems: 'flex-end', marginTop: spacing.md },
  seal: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: SCROLL_ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  sealText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  // Actions
  acceptBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: spacing.md,
    shadowColor: 'rgba(139,111,58,0.8)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  acceptBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 15 },
  rescheduleBtn: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: spacing.sm,
  },
  rescheduleBtnText: { ...typography.bodySemiBold, color: colors.neutralMuted, fontSize: 14 },

  // Status badges
  acceptedBadge: {
    backgroundColor: 'rgba(76,175,125,0.12)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4CAF7D',
    padding: spacing.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  acceptedText: { ...typography.bodySemiBold, color: '#4CAF7D', fontSize: 14 },
  rescheduledBadge: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  rescheduledTitle: { ...typography.label, color: colors.gold, fontSize: 10, letterSpacing: 0.8 },
  rescheduledTime: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 14 },
  rescheduledMsg: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13, fontStyle: 'italic' },

  errorText: { ...typography.bodySm, color: colors.emergency, marginTop: spacing.md, textAlign: 'center' },
});
