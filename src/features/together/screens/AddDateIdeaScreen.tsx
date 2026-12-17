/**
 * AddDateIdeaScreen — rich compose form for a date idea.
 *
 * Supports create and edit mode (route param `idea`). Fields:
 *   - Photo (via useImageAttachment)
 *   - Title
 *   - Location (LocationPicker) + Description
 *   - Vibe Category (single-select chips — the backend stores one DateVibeCategory value)
 *   - Atmosphere (single-select chips)
 *   - Connection Circle (single-select chips)
 *   - Budget Tier (single-select chips)
 *   - Duration Bucket (single-select chips)
 *   - Time of Day (single-select chips)
 *   - Travel Distance (single-select chips)
 *   - Surprise Mode toggle
 *   - Sync to Bucket List toggle
 *   - Link (URL field)
 *
 *   POST  /api/dates       → create
 *   PATCH /api/dates/{id}  → update
 *
 * Note on vibe category: the backend stores a single DateVibeCategory? value.
 * The UI uses single-select so the choice maps directly (no multi-select to collapse).
 */
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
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
import {
  KEYBOARD_DONE_ACCESSORY_ID,
  KeyboardDoneAccessory,
  LocationPicker,
  type LocationValue,
} from '../../../shared/components/inputs';
import { resolveMediaUrl } from '../../../services/media/mediaUrl';
import { userSettingsStore } from '../../../shared/state/userSettingsStore';
import type { TogetherStackParamList } from '../../../navigation/TogetherStackParamList';
import { togetherService } from '../services/togetherService';
import { useImageAttachment } from '../hooks/useImageAttachment';
import { normalizeLink } from '../utils/links';
import { COST_ERROR, parseCost } from '../utils/cost';
import {
  DATE_VIBE_CATEGORY_VALUES,
  DATE_VIBE_CATEGORY_DISPLAY,
  DATE_ATMOSPHERE_VALUES,
  DATE_ATMOSPHERE_DISPLAY,
  DATE_CONNECTION_CIRCLE_VALUES,
  DATE_CONNECTION_CIRCLE_DISPLAY,
  DATE_BUDGET_TIER_VALUES,
  DATE_BUDGET_TIER_DISPLAY,
  DATE_DURATION_BUCKET_VALUES,
  DATE_DURATION_BUCKET_DISPLAY,
  DATE_TIME_OF_DAY_VALUES,
  DATE_TIME_OF_DAY_DISPLAY,
  DATE_TRAVEL_DISTANCE_VALUES,
  DATE_TRAVEL_DISTANCE_DISPLAY,
  type DateVibeCategory,
  type DateAtmosphere,
  type DateConnectionCircle,
  type DateBudgetTier,
  type DateDurationBucket,
  type DateTimeOfDay,
  type DateTravelDistance,
  type UpdateDateIdeaRequest,
  type CreateDateIdeaRequest,
  DATE_CATEGORY_VALUES,
} from '../types/together.types';

type Nav = NativeStackNavigationProp<TogetherStackParamList, 'AddDateIdea'>;
type Rt = RouteProp<TogetherStackParamList, 'AddDateIdea'>;

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 2000;
const MAX_LINK = 2048;
const MAX_LOCATION = 300;

// ─── Chip helpers ─────────────────────────────────────────────────────────────

function ChipRow<T extends string>({
  options,
  display,
  selected,
  onSelect,
}: {
  options: T[];
  display: Record<T, string>;
  selected: T | null;
  onSelect: (v: T | null) => void;
}) {
  return (
    <View style={chipStyles.row}>
      {options.map((opt) => {
        const active = selected === opt;
        return (
          <Pressable
            key={opt}
            style={[chipStyles.chip, active && chipStyles.chipActive]}
            onPress={() => onSelect(active ? null : opt)}
            accessibilityRole="button"
            accessibilityLabel={display[opt]}
            accessibilityState={{ selected: active }}
          >
            <Text style={[chipStyles.chipText, active && chipStyles.chipTextActive]}>
              {display[opt]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const chipStyles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.surfaceCard,
  },
  chipActive: { borderColor: colors.gold, backgroundColor: 'rgba(139,111,58,0.18)' },
  chipText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13 },
  chipTextActive: { color: colors.gold },
});

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return <Text style={sectionStyles.header}>{title}</Text>;
}

const sectionStyles = StyleSheet.create({
  header: {
    ...typography.label,
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export function AddDateIdeaScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const editing = route.params?.idea ?? null;
  const user = userSettingsStore.get();
  const firstName = user?.name?.split(' ')[0] ?? 'You';

  // ── Core fields ──────────────────────────────────────────────────────────────
  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [link, setLink] = useState(editing?.url ?? '');
  const [location, setLocation] = useState<LocationValue | null>(
    editing?.location ? { location: editing.location, latitude: null, longitude: null } : null,
  );

  // ── Rich-field chips ─────────────────────────────────────────────────────────
  const decodeVibe = (n: number | null | undefined): DateVibeCategory | null => {
    if (n == null) return null;
    return (Object.entries(DATE_VIBE_CATEGORY_VALUES).find(([, v]) => v === n)?.[0] as DateVibeCategory) ?? null;
  };
  const decodeAtm = (n: number | null | undefined): DateAtmosphere | null => {
    if (n == null) return null;
    return (Object.entries(DATE_ATMOSPHERE_VALUES).find(([, v]) => v === n)?.[0] as DateAtmosphere) ?? null;
  };
  const decodeConn = (n: number | null | undefined): DateConnectionCircle | null => {
    if (n == null) return null;
    return (Object.entries(DATE_CONNECTION_CIRCLE_VALUES).find(([, v]) => v === n)?.[0] as DateConnectionCircle) ?? null;
  };
  const decodeBudget = (n: number | null | undefined): DateBudgetTier | null => {
    if (n == null) return null;
    return (Object.entries(DATE_BUDGET_TIER_VALUES).find(([, v]) => v === n)?.[0] as DateBudgetTier) ?? null;
  };
  const decodeDur = (n: number | null | undefined): DateDurationBucket | null => {
    if (n == null) return null;
    return (Object.entries(DATE_DURATION_BUCKET_VALUES).find(([, v]) => v === n)?.[0] as DateDurationBucket) ?? null;
  };
  const decodeTod = (n: number | null | undefined): DateTimeOfDay | null => {
    if (n == null) return null;
    return (Object.entries(DATE_TIME_OF_DAY_VALUES).find(([, v]) => v === n)?.[0] as DateTimeOfDay) ?? null;
  };
  const decodeTrav = (n: number | null | undefined): DateTravelDistance | null => {
    if (n == null) return null;
    return (Object.entries(DATE_TRAVEL_DISTANCE_VALUES).find(([, v]) => v === n)?.[0] as DateTravelDistance) ?? null;
  };

  const [vibe, setVibe] = useState<DateVibeCategory | null>(decodeVibe(editing?.vibeCategory));
  const [atmosphere, setAtmosphere] = useState<DateAtmosphere | null>(decodeAtm(editing?.atmosphere));
  const [connection, setConnection] = useState<DateConnectionCircle | null>(decodeConn(editing?.connectionCircle));
  const [budget, setBudget] = useState<DateBudgetTier | null>(decodeBudget(editing?.budgetTier));
  const [durationBucket, setDurationBucket] = useState<DateDurationBucket | null>(decodeDur(editing?.durationBucket));
  const [timeOfDay, setTimeOfDay] = useState<DateTimeOfDay | null>(decodeTod(editing?.timeOfDay));
  const [travelDistance, setTravelDistance] = useState<DateTravelDistance | null>(decodeTrav(editing?.travelDistance));
  const [surpriseMode, setSurpriseMode] = useState(editing?.isSurpriseMode ?? false);
  const [syncBucket, setSyncBucket] = useState(editing?.syncToBucketList ?? false);

  const { image, error: imageError, pickImage, retryImage, removeImage } = useImageAttachment(
    'date',
    editing?.imageKey && editing?.imageUrl
      ? { fileKey: editing.imageKey, url: resolveMediaUrl(editing.imageUrl) }
      : null,
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUri = useMemo(
    () => (image ? resolveMediaUrl(image.previewUri) : null),
    [image],
  );

  // Vibe display: show emoji + label
  // Vibe display: plain text only (no emoji)
  const vibeDisplay = DATE_VIBE_CATEGORY_DISPLAY;

  const handleSave = useCallback(async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Give your date idea a title.');
      return;
    }
    if (image?.uploading) {
      setError('Give the photo a moment to finish uploading.');
      return;
    }
    if (image?.failed) {
      setError('The photo did not upload. Retry it or remove it to continue.');
      return;
    }
    const trimmedLink = link.trim();
    const normalizedLink = normalizeLink(trimmedLink);
    if (trimmedLink && !normalizedLink) {
      setError("That link doesn't look right. Try something like example.com/page.");
      return;
    }
    if (saving) return;

    setSaving(true);
    setError(null);

    const locationText = location?.location.trim().slice(0, MAX_LOCATION) ?? '';

    try {
      if (editing) {
        const payload: UpdateDateIdeaRequest = {
          title: trimmedTitle,
          description: description.trim() || '',
          imageKey: image?.fileKey ?? '',
          url: normalizedLink ?? '',
          location: locationText,
          vibeCategory: vibe != null ? DATE_VIBE_CATEGORY_VALUES[vibe] : null,
          atmosphere: atmosphere != null ? DATE_ATMOSPHERE_VALUES[atmosphere] : null,
          connectionCircle: connection != null ? DATE_CONNECTION_CIRCLE_VALUES[connection] : null,
          budgetTier: budget != null ? DATE_BUDGET_TIER_VALUES[budget] : null,
          durationBucket: durationBucket != null ? DATE_DURATION_BUCKET_VALUES[durationBucket] : null,
          timeOfDay: timeOfDay != null ? DATE_TIME_OF_DAY_VALUES[timeOfDay] : null,
          travelDistance: travelDistance != null ? DATE_TRAVEL_DISTANCE_VALUES[travelDistance] : null,
          isSurpriseMode: surpriseMode,
          syncToBucketList: syncBucket,
        };
        await togetherService.updateDateIdea(editing.id, payload);
        showSuccessOverlay('Date idea saved');
      } else {
        const extra: Omit<CreateDateIdeaRequest, 'title' | 'category'> = {
          description: description.trim() || null,
          imageKey: image?.fileKey ?? null,
          url: normalizedLink,
          location: locationText || null,
          vibeCategory: vibe != null ? DATE_VIBE_CATEGORY_VALUES[vibe] : null,
          atmosphere: atmosphere != null ? DATE_ATMOSPHERE_VALUES[atmosphere] : null,
          connectionCircle: connection != null ? DATE_CONNECTION_CIRCLE_VALUES[connection] : null,
          budgetTier: budget != null ? DATE_BUDGET_TIER_VALUES[budget] : null,
          durationBucket: durationBucket != null ? DATE_DURATION_BUCKET_VALUES[durationBucket] : null,
          timeOfDay: timeOfDay != null ? DATE_TIME_OF_DAY_VALUES[timeOfDay] : null,
          travelDistance: travelDistance != null ? DATE_TRAVEL_DISTANCE_VALUES[travelDistance] : null,
          isSurpriseMode: surpriseMode,
          syncToBucketList: syncBucket,
        };
        await togetherService.createDateIdea(trimmedTitle, DATE_CATEGORY_VALUES.Romantic, extra);
        showSuccessOverlay('Date idea added');
      }
      navigation.goBack();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Couldn't save date idea";
      setError(msg);
      showErrorOverlay(editing ? "Couldn't save date idea" : "Couldn't add date idea");
    } finally {
      setSaving(false);
    }
  }, [
    title, description, link, image, location, vibe, atmosphere, connection,
    budget, durationBucket, timeOfDay, travelDistance, surpriseMode, syncBucket,
    saving, editing, navigation,
  ]);

  const totalIdeas = 0; // placeholder count for footer hint
  const shownError = error ?? imageError;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title={editing ? 'Edit Date Idea' : 'Add Date Idea'}
        subtitle="SANCTUARY VAULT — Plant a seed for your next romantic esc..."
        onBack={() => navigation.goBack()}
        right={
          <Pressable
            onPress={handleSave}
            disabled={saving || !title.trim()}
            style={[styles.saveTopBtn, (!title.trim() || saving) && styles.saveTopBtnDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Save date idea"
          >
            {saving ? (
              <ActivityIndicator color={colors.ctaText} size="small" />
            ) : (
              <Text style={styles.saveTopBtnText}>SAVE</Text>
            )}
          </Pressable>
        }
        showNotificationBell={false}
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
          {/* Planted By */}
          <SectionHeader title="PLANTED BY" />
          <View style={styles.plantedRow}>
            <View style={styles.plantedChipActive}>
              <Text style={styles.plantedChipTextActive}>{user?.name ?? 'You'}</Text>
            </View>
            <View style={styles.plantedChip}>
              <Text style={styles.plantedChipText}>Your partner</Text>
            </View>
          </View>

          {/* Photo */}
          <SectionHeader title="PHOTO" />
          {previewUri ? (
            <View style={styles.imageWrap}>
              <Image
                source={{ uri: previewUri }}
                style={styles.image}
                resizeMode="cover"
                accessibilityLabel="Selected date idea photo"
              />
              {image?.uploading ? (
                <View style={styles.imageOverlay}>
                  <ActivityIndicator color={colors.gold} />
                  <Text style={styles.overlayText}>Uploading…</Text>
                </View>
              ) : null}
              {image?.failed ? (
                <View style={styles.imageOverlay}>
                  <Text style={styles.overlayText}>{image.errorMessage ?? 'Upload failed'}</Text>
                  <Pressable
                    style={styles.retryChip}
                    onPress={retryImage}
                    accessibilityRole="button"
                    accessibilityLabel="Retry photo upload"
                  >
                    <Text style={styles.retryChipText}>Retry</Text>
                  </Pressable>
                </View>
              ) : null}
              <Pressable
                style={styles.removeImageBtn}
                onPress={removeImage}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
              >
                <Text style={styles.removeImageText}>✕</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={styles.imagePicker}
              onPress={pickImage}
              accessibilityRole="button"
              accessibilityLabel="Add a photo"
            >
              <Image
                source={require('../../../../images/icons/add.png')}
                style={styles.addIcon}
                resizeMode="contain"
              />
              <Text style={styles.imagePickerText}>Add a photo</Text>
            </Pressable>
          )}

          {/* Title */}
          <SectionHeader title="THE VISION / TITLE" />
          <TextInput
            style={styles.input}
            placeholder="e.g. Midnight picnic under the observat..."
            placeholderTextColor={colors.neutralSubtle}
            value={title}
            onChangeText={setTitle}
            maxLength={MAX_TITLE}
            returnKeyType="next"
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            accessibilityLabel="Date idea title"
          />

          {/* Notes */}
          <SectionHeader title="NOTES (Optional)" />
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Dress code, what to bring, a special moment you have in mind..."
            placeholderTextColor={colors.neutralSubtle}
            value={description}
            onChangeText={setDescription}
            maxLength={MAX_DESCRIPTION}
            multiline
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            accessibilityLabel="Date idea notes"
          />
          {/* Location */}
          <SectionHeader title="LOCATION" />
          <View style={styles.locationHomeRow}>
            <View style={styles.locationPickerWrap}>
              <LocationPicker
                value={location}
                onChange={setLocation}
                inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
              />
            </View>
            <Pressable
              style={styles.homeBtn}
              onPress={() => setLocation({ location: 'Home', latitude: null, longitude: null })}
              accessibilityRole="button"
              accessibilityLabel="Set location to Home"
            >
              <Text style={styles.homeBtnText}>Home</Text>
            </Pressable>
          </View>

          {/* Mood prompt */}
          <Text style={styles.moodPrompt}>
            {firstName} is dreaming of this. Add something with starlight or peaceful intimacy.
          </Text>

          {/* Vibe Category */}
          <SectionHeader title="VIBE & CATEGORY" />
          <ChipRow
            options={Object.keys(DATE_VIBE_CATEGORY_DISPLAY) as DateVibeCategory[]}
            display={vibeDisplay}
            selected={vibe}
            onSelect={setVibe}
          />

          {/* Atmosphere */}
          <SectionHeader title="ATMOSPHERE" />
          <ChipRow
            options={Object.keys(DATE_ATMOSPHERE_DISPLAY) as DateAtmosphere[]}
            display={DATE_ATMOSPHERE_DISPLAY}
            selected={atmosphere}
            onSelect={setAtmosphere}
          />

          {/* Connection Circle */}
          <SectionHeader title="INTIMACY DYNAMIC" />
          <ChipRow
            options={Object.keys(DATE_CONNECTION_CIRCLE_DISPLAY) as DateConnectionCircle[]}
            display={DATE_CONNECTION_CIRCLE_DISPLAY}
            selected={connection}
            onSelect={setConnection}
          />

          {/* Logistics */}
          <SectionHeader title="LOGISTICS & RHYTHMS" />

          <Text style={styles.subLabel}>ESTIMATED INVESTMENT</Text>
          <ChipRow
            options={Object.keys(DATE_BUDGET_TIER_DISPLAY) as DateBudgetTier[]}
            display={DATE_BUDGET_TIER_DISPLAY}
            selected={budget}
            onSelect={setBudget}
          />

          <Text style={styles.subLabel}>DURATION</Text>
          <ChipRow
            options={Object.keys(DATE_DURATION_BUCKET_DISPLAY) as DateDurationBucket[]}
            display={DATE_DURATION_BUCKET_DISPLAY}
            selected={durationBucket}
            onSelect={setDurationBucket}
          />

          <Text style={styles.subLabel}>OPTIMAL CADENCE</Text>
          <ChipRow
            options={Object.keys(DATE_TIME_OF_DAY_DISPLAY) as DateTimeOfDay[]}
            display={DATE_TIME_OF_DAY_DISPLAY}
            selected={timeOfDay}
            onSelect={setTimeOfDay}
          />

          <Text style={styles.subLabel}>TRAVEL DISTANCE</Text>
          <ChipRow
            options={Object.keys(DATE_TRAVEL_DISTANCE_DISPLAY) as DateTravelDistance[]}
            display={DATE_TRAVEL_DISTANCE_DISPLAY}
            selected={travelDistance}
            onSelect={setTravelDistance}
          />

          {/* Link */}
          <SectionHeader title="LINK" />
          <TextInput
            style={styles.input}
            placeholder="A venue, recipe or booking page"
            placeholderTextColor={colors.neutralSubtle}
            value={link}
            onChangeText={setLink}
            maxLength={MAX_LINK}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            accessibilityLabel="Date idea link"
          />

          {/* Keepsake Rituals */}
          <SectionHeader title="KEEPSAKE RITUALS" />

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextWrap}>
              <Text style={styles.toggleLabel}>WAX SEALED</Text>
              <Text style={styles.toggleDesc}>
                Keep location and hints sealed until your partner unlocks them upon arrival.
              </Text>
            </View>
            <Switch
              value={surpriseMode}
              onValueChange={setSurpriseMode}
              trackColor={{ false: colors.border, true: 'rgba(139,111,58,0.5)' }}
              thumbColor={surpriseMode ? colors.gold : colors.neutralMuted}
              accessibilityLabel="Surprise mode toggle"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextWrap}>
              <Text style={styles.toggleLabel}>SYNC TO BUCKET LIST</Text>
              <Text style={styles.toggleDesc}>
                Feature alongside {firstName}'s goals in your shared life goals list.
              </Text>
            </View>
            <Switch
              value={syncBucket}
              onValueChange={setSyncBucket}
              trackColor={{ false: colors.border, true: 'rgba(139,111,58,0.5)' }}
              thumbColor={syncBucket ? colors.gold : colors.neutralMuted}
              accessibilityLabel="Sync to bucket list toggle"
            />
          </View>

          {shownError ? <Text style={styles.errorText}>{shownError}</Text> : null}

          {/* Save button */}
          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              (!title.trim() || saving || !!image?.uploading || pressed) && styles.saveBtnDisabled,
            ]}
            onPress={handleSave}
            disabled={saving || !title.trim() || !!image?.uploading}
            accessibilityRole="button"
            accessibilityLabel="Save date idea to wheel and list"
          >
            {saving ? (
              <ActivityIndicator color={colors.ctaText} />
            ) : (
              <Text style={styles.saveBtnText}>⊕ SAVE DATE IDEA TO WHEEL & LIST</Text>
            )}
          </Pressable>

          {/* Discard */}
          <Pressable
            style={styles.discardBtn}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Discard and return"
          >
            <Text style={styles.discardText}>Discard and return to Together sanctuary</Text>
          </Pressable>

          {/* Footer hint */}
          <Text style={styles.footerHint}>
            {totalIdeas > 0 ? `${totalIdeas} IDEAS WAITING IN VAULT` : 'IDEAS WAITING IN VAULT'} — Spin the Date Wheel on Friday nights
          </Text>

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

  // Planted by chips
  plantedRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  plantedChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  plantedChipActive: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: 'rgba(139,111,58,0.18)',
  },
  plantedChipText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13 },
  plantedChipTextActive: { ...typography.bodySemiBold, color: colors.gold, fontSize: 13 },

  // Image
  imagePicker: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    marginTop: spacing.sm,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  addIcon: {
    width: 16,
    height: 16,
    tintColor: colors.gold,
  },
  imagePickerText: { ...typography.bodySemiBold, color: colors.gold },
  imageWrap: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    marginTop: spacing.sm,
  },
  image: { width: '100%', height: 190 },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  overlayText: {
    ...typography.bodySm,
    color: colors.neutral,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  retryChip: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  retryChipText: { ...typography.bodySemiBold, color: colors.gold },
  removeImageBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: { color: colors.neutral, fontSize: 14 },

  // Text inputs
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
    marginTop: spacing.sm,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },

  // Sub-labels (within a section)
  subLabel: {
    ...typography.label,
    color: colors.neutralMuted,
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: spacing.md,
  },

  // Mood prompt
  moodPrompt: {
    ...typography.bodySm,
    color: colors.neutralSubtle,
    fontStyle: 'italic',
    fontSize: 12,
    marginTop: spacing.md,
  },

  // Toggles
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  toggleTextWrap: { flex: 1, gap: 4 },
  toggleLabel: { ...typography.bodySemiBold, color: colors.gold, fontSize: 12, letterSpacing: 0.5 },
  toggleDesc: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12 },

  // Error
  errorText: { ...typography.bodySm, color: colors.emergency, marginTop: spacing.md },

  // Header save button
  saveTopBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  saveTopBtnDisabled: { opacity: 0.4 },
  saveTopBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 13 },

  // Bottom save button
  saveBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: spacing.lg,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 15 },

  // Location row with Home shortcut
  locationHomeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  locationPickerWrap: { flex: 1 },
  homeBtn: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(139,111,58,0.12)',
    marginTop: spacing.sm,
  },
  homeBtnText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 13 },
  // Discard
  discardBtn: { alignItems: 'center', marginTop: spacing.md },
  discardText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12 },

  // Footer hint
  footerHint: {
    ...typography.label,
    color: colors.neutralSubtle,
    fontSize: 10,
    letterSpacing: 0.8,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
