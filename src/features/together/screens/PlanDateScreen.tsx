/**
 * PlanDateScreen — the "scroll/invite" composer for a specific date idea.
 *
 * Renders the date idea as a parchment scroll invitation. The sender sets a
 * date and time, writes an optional secret note (revealed to the recipient only
 * at start time via server push), and adds an optional playlist link. Tapping
 * "Send Invite" calls POST /api/date-invites and notifies the partner.
 *
 * Layout:
 *   - Back + header
 *   - Scroll visual (parchment card) showing the idea's details
 *   - Date & time picker
 *   - Secret Note field (optional)
 *   - Playlist URL field (optional)
 *   - Send Invite button
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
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
import { showErrorOverlay } from '../../../shared/state/errorOverlayStore';
import { showSuccessOverlay } from '../../../shared/state/successOverlayStore';
import { KEYBOARD_DONE_ACCESSORY_ID, KeyboardDoneAccessory } from '../../../shared/components/inputs';
import { userSettingsStore } from '../../../shared/state/userSettingsStore';
import { api } from '../../../services/api/client';
import type { RelationshipResponse } from '../../../services/api/types';
import type { TogetherStackParamList } from '../../../navigation/TogetherStackParamList';
import { togetherService } from '../services/togetherService';
import {
  DATE_ATMOSPHERE_DISPLAY,
  DATE_ATMOSPHERE_LABELS,
  DATE_BUDGET_TIER_DISPLAY,
  DATE_BUDGET_TIER_LABELS,
  DATE_DURATION_BUCKET_DISPLAY,
  DATE_DURATION_BUCKET_LABELS,
  DATE_TIME_OF_DAY_DISPLAY,
  DATE_TIME_OF_DAY_LABELS,
} from '../types/together.types';
import { normalizeLink } from '../utils/links';

type Nav = NativeStackNavigationProp<TogetherStackParamList, 'PlanDateScreen'>;
type Rt = RouteProp<TogetherStackParamList, 'PlanDateScreen'>;

const SCROLL_BG = '#F5EED8';
const SCROLL_BORDER = '#C8A96A';
const SCROLL_TEXT_DARK = '#3A2A14';
const SCROLL_TEXT_MED = '#7A5C30';
const SCROLL_ACCENT = '#8B1A1A';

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

// ─── Date/time picker row ─────────────────────────────────────────────────────

function DateTimeRow({
  scheduledAt,
  onChange,
}: {
  scheduledAt: Date;
  onChange: (d: Date) => void;
}) {
  // Simple manual increment/decrement rather than a native picker dependency.
  // We use a text field for the date and two spinners for time.
  const dateStr = scheduledAt.toLocaleDateString(undefined, {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
  });
  const hours = scheduledAt.getHours();
  const minutes = scheduledAt.getMinutes();
  const pad = (n: number) => String(n).padStart(2, '0');

  const adjustDate = useCallback((days: number) => {
    const d = new Date(scheduledAt);
    d.setDate(d.getDate() + days);
    onChange(d);
  }, [scheduledAt, onChange]);

  const adjustHour = useCallback((delta: number) => {
    const d = new Date(scheduledAt);
    d.setHours((hours + delta + 24) % 24);
    onChange(d);
  }, [scheduledAt, hours, onChange]);

  const adjustMinute = useCallback((delta: number) => {
    const d = new Date(scheduledAt);
    d.setMinutes(Math.round(minutes / 15) * 15 + delta);
    if (d.getMinutes() >= 60) { d.setMinutes(0); d.setHours(d.getHours() + 1); }
    if (d.getMinutes() < 0) { d.setMinutes(45); d.setHours(d.getHours() - 1); }
    onChange(d);
  }, [scheduledAt, minutes, onChange]);

  return (
    <View style={dtStyles.root}>
      {/* Date row */}
      <View style={dtStyles.dateRow}>
        <Pressable
          onPress={() => adjustDate(-1)}
          style={dtStyles.arrow}
          accessibilityRole="button"
          accessibilityLabel="Previous day"
        >
          <Text style={dtStyles.arrowText}>‹</Text>
        </Pressable>
        <Text style={dtStyles.dateText}>{dateStr}</Text>
        <Pressable
          onPress={() => adjustDate(1)}
          style={dtStyles.arrow}
          accessibilityRole="button"
          accessibilityLabel="Next day"
        >
          <Text style={dtStyles.arrowText}>›</Text>
        </Pressable>
      </View>
      {/* Time row */}
      <View style={dtStyles.timeRow}>
        <View style={dtStyles.spinBox}>
          <Pressable onPress={() => adjustHour(1)} style={dtStyles.spinBtn} accessibilityRole="button" accessibilityLabel="Increase hour">
            <Text style={dtStyles.spinArrow}>▲</Text>
          </Pressable>
          <Text style={dtStyles.timeNum}>{pad(hours)}</Text>
          <Pressable onPress={() => adjustHour(-1)} style={dtStyles.spinBtn} accessibilityRole="button" accessibilityLabel="Decrease hour">
            <Text style={dtStyles.spinArrow}>▼</Text>
          </Pressable>
        </View>
        <Text style={dtStyles.colon}>:</Text>
        <View style={dtStyles.spinBox}>
          <Pressable onPress={() => adjustMinute(15)} style={dtStyles.spinBtn} accessibilityRole="button" accessibilityLabel="Increase minutes">
            <Text style={dtStyles.spinArrow}>▲</Text>
          </Pressable>
          <Text style={dtStyles.timeNum}>{pad(Math.round(minutes / 15) * 15 % 60)}</Text>
          <Pressable onPress={() => adjustMinute(-15)} style={dtStyles.spinBtn} accessibilityRole="button" accessibilityLabel="Decrease minutes">
            <Text style={dtStyles.spinArrow}>▼</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const dtStyles = StyleSheet.create({
  root: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { padding: spacing.sm },
  arrowText: { color: colors.gold, fontSize: 22, lineHeight: 24 },
  dateText: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 14, flex: 1, textAlign: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  spinBox: { alignItems: 'center', gap: 4 },
  spinBtn: { padding: 4 },
  spinArrow: { color: colors.gold, fontSize: 12 },
  timeNum: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 28, lineHeight: 34, minWidth: 40, textAlign: 'center' },
  colon: { ...typography.bodySemiBold, color: colors.neutralMuted, fontSize: 28, marginBottom: 4 },
});

// ─── Parchment scroll ─────────────────────────────────────────────────────────

function ParchmentScroll({ children }: { children: React.ReactNode }) {
  return (
    <View style={parchStyles.outer}>
      {/* Top roller */}
      <View style={parchStyles.roller} />
      <View style={parchStyles.inner}>{children}</View>
      {/* Bottom roller */}
      <View style={parchStyles.roller} />
    </View>
  );
}

const parchStyles = StyleSheet.create({
  outer: {
    marginVertical: spacing.md,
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
    // Subtle dot pattern via shadow
    shadowColor: 'rgba(0,0,0,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
  },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export function PlanDateScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { idea } = route.params;
  const user = userSettingsStore.get();

  // Fetch the partner's first name from the relationship members.
  const [partnerName, setPartnerName] = useState('Your partner');
  useEffect(() => {
    api.get<RelationshipResponse>('/api/relationships/me')
      .then((rel) => {
        const partner = rel.members?.find((m) => m.id !== user?.id) ?? rel.members?.[0];
        if (partner?.name) setPartnerName(partner.name);
      })
      .catch(() => {}); // silent — fallback stays "Your partner"
  }, [user?.id]);

  // Default to tomorrow at 20:00 (8pm)
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 1);
  defaultDate.setHours(20, 0, 0, 0);

  const [scheduledAt, setScheduledAt] = useState<Date>(defaultDate);
  const [secretNote, setSecretNote] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Build meta chips from idea tags
  const metaChips: string[] = [];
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

  const handleSend = useCallback(async () => {
    if (sending) return;
    if (scheduledAt <= new Date()) {
      setError('Please choose a time in the future.');
      return;
    }
    const normalizedPlaylist = playlistUrl.trim() ? normalizeLink(playlistUrl.trim()) : null;
    if (playlistUrl.trim() && !normalizedPlaylist) {
      setError("That playlist link doesn't look right. Use a full URL like spotify.com/...");
      return;
    }
    setSending(true);
    setError(null);
    try {
      await togetherService.sendDateInvite({
        dateIdeaId: idea.id,
        scheduledAt: scheduledAt.toISOString(),
        secretNote: secretNote.trim() || null,
        playlistUrl: normalizedPlaylist,
      });
      showSuccessOverlay(`Invite sent to ${partnerName}`);
      navigation.goBack();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Couldn't send the invite";
      setError(msg);
      showErrorOverlay("Couldn't send invite");
    } finally {
      setSending(false);
    }
  }, [sending, scheduledAt, secretNote, playlistUrl, idea.id, partnerName, navigation]);

  const senderName = user?.name ?? 'You';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="Plan This Date"
        subtitle="SANCTUARY VAULT"
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Parchment scroll */}
          <ParchmentScroll>
            <Text style={styles.scrollEyebrow}>SACRED SANCTUARY RENDEZVOUS</Text>
            <Text style={styles.scrollTitle}>{idea.title}</Text>
            {idea.description ? (
              <Text style={styles.scrollQuote} numberOfLines={3}>
                "{idea.description}"
              </Text>
            ) : null}

            <View style={styles.scrollDivider} />

            <Text style={styles.scrollFieldLabel}>APPOINTED HOUR</Text>
            <Text style={styles.scrollFieldValue}>
              {scheduledAt.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
              {' at '}
              {scheduledAt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </Text>

            {idea.location ? (
              <>
                <View style={styles.scrollDivider} />
                <Text style={styles.scrollFieldLabel}>SETTING & GROUNDS</Text>
                <Text style={styles.scrollFieldValue}>{idea.location}</Text>
              </>
            ) : null}

            {metaChips.length > 0 ? (
              <View style={styles.scrollChips}>
                {metaChips.map((chip) => <ScrollChip key={chip} label={chip} />)}
              </View>
            ) : null}

            {/* Wax seal */}
            <View style={styles.sealRow}>
              <View style={styles.seal}>
                <Text style={styles.sealText}>A</Text>
              </View>
            </View>
          </ParchmentScroll>

          {/* Date & time picker */}
          <Text style={styles.fieldLabel}>SET DATE & TIME</Text>
          <DateTimeRow scheduledAt={scheduledAt} onChange={setScheduledAt} />

          {/* Secret note */}
          <Text style={styles.fieldLabel}>SECRET NOTE (OPTIONAL)</Text>
          <View style={styles.noteWrap}>
            <TextInput
              style={styles.noteInput}
              placeholder="Whisper something sweet or leave a clue..."
              placeholderTextColor={colors.neutralSubtle}
              value={secretNote}
              onChangeText={setSecretNote}
              multiline
              maxLength={500}
              inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
              accessibilityLabel="Secret note for your partner"
            />
          </View>
          <Text style={styles.fieldHint}>
            Your partner sees this surprise on the evening of your date
          </Text>

          {/* Playlist */}
          <Text style={styles.fieldLabel}>PLAYLIST LINK (OPTIONAL)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Spotify or Apple Music link..."
            placeholderTextColor={colors.neutralSubtle}
            value={playlistUrl}
            onChangeText={setPlaylistUrl}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={2048}
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            accessibilityLabel="Playlist link"
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* Send button */}
          <Pressable
            style={({ pressed }) => [styles.sendBtn, (sending || pressed) && { opacity: 0.75 }]}
            onPress={handleSend}
            disabled={sending}
            accessibilityRole="button"
            accessibilityLabel={`Send invite to ${partnerName}`}
          >
            {sending ? (
              <ActivityIndicator color={colors.ctaText} />
            ) : (
              <>
                <Image
                  source={require('../../../../images/icons/send.png')}
                  style={styles.sendIcon}
                  resizeMode="contain"
                />
                <Text style={styles.sendBtnText}>Send Invite to {partnerName.split(' ')[0]}</Text>
              </>
            )}
          </Pressable>

          <Pressable
            style={styles.discardBtn}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Discard and go back"
          >
            <Text style={styles.discardText}>Discard and return</Text>
          </Pressable>

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </KeyboardAvoidingView>
      <KeyboardDoneAccessory />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.md },

  // Scroll interior — EBGaramond italic for the parchment/cursive feel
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

  // Form fields
  fieldLabel: {
    ...typography.label,
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  fieldHint: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.neutral,
    ...typography.body,
    fontSize: 15,
  },
  noteWrap: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteInput: {
    color: colors.neutral,
    ...typography.body,
    fontSize: 15,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  errorText: { ...typography.bodySm, color: colors.emergency, marginTop: spacing.md },

  // Send button
  sendBtn: {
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
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  sendIcon: {
    width: 18,
    height: 18,
    tintColor: colors.ctaText,
  },
  sendBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 16 },

  discardBtn: { alignItems: 'center', marginTop: spacing.md },
  discardText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12 },
});
