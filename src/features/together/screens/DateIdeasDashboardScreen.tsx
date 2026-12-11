/**
 * DateIdeasDashboardScreen — the primary Date Ideas view.
 *
 * Shows filter chips for Atmosphere, ConnectionCircle, VibeCategory,
 * BudgetTier, TravelDistance, DurationBucket, and TimeOfDay. The filter is
 * applied client-side: an idea with a null value for a filter field is always
 * included when that filter is active (don't exclude an idea just because it
 * hasn't been tagged). Ideas are displayed as match-scored cards.
 *
 * Navigation:
 *   → DateWheelScreen   (Spin the Wheel)
 *   → AddDateIdea       (Add Idea / Plan this date)
 */
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Svg, { Path, Rect } from 'react-native-svg';
import { colors, spacing, typography } from '../../../shared/theme';
import { AppHeader } from '../../../shared/components/header';
import { resolveMediaUrl } from '../../../services/media/mediaUrl';
import { userSettingsStore } from '../../../shared/state/userSettingsStore';
import type { TogetherStackParamList } from '../../../navigation/TogetherStackParamList';
import { togetherService } from '../services/togetherService';
import { showErrorOverlay } from '../../../shared/state/errorOverlayStore';
import {
  DATE_VIBE_CATEGORY_DISPLAY,
  DATE_ATMOSPHERE_DISPLAY,
  DATE_CONNECTION_CIRCLE_DISPLAY,
  DATE_BUDGET_TIER_DISPLAY,
  DATE_DURATION_BUCKET_DISPLAY,
  DATE_DURATION_BUCKET_SHORT,
  DATE_TIME_OF_DAY_DISPLAY,
  DATE_TRAVEL_DISTANCE_DISPLAY,
  DATE_VIBE_CATEGORY_VALUES,
  DATE_ATMOSPHERE_VALUES,
  DATE_CONNECTION_CIRCLE_VALUES,
  DATE_BUDGET_TIER_VALUES,
  DATE_DURATION_BUCKET_VALUES,
  DATE_TIME_OF_DAY_VALUES,
  DATE_TRAVEL_DISTANCE_VALUES,
  DATE_BUDGET_TIER_LABELS,
  DATE_DURATION_BUCKET_LABELS,
  DATE_ATMOSPHERE_LABELS,
  DATE_CONNECTION_CIRCLE_LABELS,
  DATE_VIBE_CATEGORY_LABELS,
  DATE_TIME_OF_DAY_LABELS,
  DATE_TRAVEL_DISTANCE_LABELS,
  type DateVibeCategory,
  type DateAtmosphere,
  type DateConnectionCircle,
  type DateBudgetTier,
  type DateDurationBucket,
  type DateTimeOfDay,
  type DateTravelDistance,
  type DateIdeaResponse,
} from '../types/together.types';

type Nav = NativeStackNavigationProp<TogetherStackParamList, 'DateIdeas'>;

// ─── Active filter state ──────────────────────────────────────────────────────

interface ActiveFilters {
  atmosphere: DateAtmosphere | null;
  connection: DateConnectionCircle | null;
  vibe: DateVibeCategory | null;
  budget: DateBudgetTier | null;
  travelDistance: DateTravelDistance | null;
  durationBucket: DateDurationBucket | null;
  timeOfDay: DateTimeOfDay | null;
}

const EMPTY_FILTERS: ActiveFilters = {
  atmosphere: null,
  connection: null,
  vibe: null,
  budget: null,
  travelDistance: null,
  durationBucket: null,
  timeOfDay: null,
};

function hasActiveFilters(f: ActiveFilters): boolean {
  return Object.values(f).some((v) => v !== null);
}

/** How many of the active non-null filters an idea matches (null field = match). */
function matchScore(idea: DateIdeaResponse, filters: ActiveFilters): number {
  const checks: Array<[number | null | undefined, number | null]> = [
    [idea.atmosphere, filters.atmosphere != null ? DATE_ATMOSPHERE_VALUES[filters.atmosphere] : null],
    [idea.connectionCircle, filters.connection != null ? DATE_CONNECTION_CIRCLE_VALUES[filters.connection] : null],
    [idea.vibeCategory, filters.vibe != null ? DATE_VIBE_CATEGORY_VALUES[filters.vibe] : null],
    [idea.budgetTier, filters.budget != null ? DATE_BUDGET_TIER_VALUES[filters.budget] : null],
    [idea.travelDistance, filters.travelDistance != null ? DATE_TRAVEL_DISTANCE_VALUES[filters.travelDistance] : null],
    [idea.durationBucket, filters.durationBucket != null ? DATE_DURATION_BUCKET_VALUES[filters.durationBucket] : null],
    [idea.timeOfDay, filters.timeOfDay != null ? DATE_TIME_OF_DAY_VALUES[filters.timeOfDay] : null],
  ];
  const active = checks.filter(([, fv]) => fv !== null);
  if (active.length === 0) return 100;
  // Null idea field → always a match for that filter
  const matched = active.filter(([iv, fv]) => iv == null || iv === fv).length;
  return Math.round((matched / active.length) * 100);
}

/** An idea passes the filter if every active filter dimension either matches or the idea has null for that field. */
function passesFilter(idea: DateIdeaResponse, filters: ActiveFilters): boolean {
  if (!hasActiveFilters(filters)) return true;
  if (filters.atmosphere != null) {
    const fv = DATE_ATMOSPHERE_VALUES[filters.atmosphere];
    if (idea.atmosphere != null && idea.atmosphere !== fv) return false;
  }
  if (filters.connection != null) {
    const fv = DATE_CONNECTION_CIRCLE_VALUES[filters.connection];
    if (idea.connectionCircle != null && idea.connectionCircle !== fv) return false;
  }
  if (filters.vibe != null) {
    const fv = DATE_VIBE_CATEGORY_VALUES[filters.vibe];
    if (idea.vibeCategory != null && idea.vibeCategory !== fv) return false;
  }
  if (filters.budget != null) {
    const fv = DATE_BUDGET_TIER_VALUES[filters.budget];
    if (idea.budgetTier != null && idea.budgetTier !== fv) return false;
  }
  if (filters.travelDistance != null) {
    const fv = DATE_TRAVEL_DISTANCE_VALUES[filters.travelDistance];
    if (idea.travelDistance != null && idea.travelDistance !== fv) return false;
  }
  if (filters.durationBucket != null) {
    const fv = DATE_DURATION_BUCKET_VALUES[filters.durationBucket];
    if (idea.durationBucket != null && idea.durationBucket !== fv) return false;
  }
  if (filters.timeOfDay != null) {
    const fv = DATE_TIME_OF_DAY_VALUES[filters.timeOfDay];
    if (idea.timeOfDay != null && idea.timeOfDay !== fv) return false;
  }
  return true;
}

// ─── Chip helpers ─────────────────────────────────────────────────────────────

function FilterChipRow<T extends string>({
  label,
  options,
  display,
  selected,
  onSelect,
  onReset,
}: {
  label: string;
  options: T[];
  display: Record<T, string>;
  selected: T | null;
  onSelect: (v: T | null) => void;
  onReset: () => void;
}) {
  return (
    <View style={filterStyles.section}>
      <View style={filterStyles.labelRow}>
        <Text style={filterStyles.label}>{label}</Text>
        {selected !== null ? (
          <Pressable onPress={onReset} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Reset ${label} filter`}>
            <Text style={filterStyles.reset}>Reset</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={filterStyles.chipScroll}
      >
        {options.map((opt) => {
          const active = selected === opt;
          return (
            <Pressable
              key={opt}
              style={[filterStyles.chip, active && filterStyles.chipActive]}
              onPress={() => onSelect(active ? null : opt)}
              accessibilityRole="button"
              accessibilityLabel={display[opt]}
              accessibilityState={{ selected: active }}
            >
              <Text style={[filterStyles.chipText, active && filterStyles.chipTextActive]}>
                {display[opt]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const filterStyles = StyleSheet.create({
  section: { marginBottom: spacing.sm },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: { ...typography.label, color: colors.gold, fontSize: 10, letterSpacing: 0.8 },
  reset: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 11 },
  chipScroll: { gap: spacing.sm, paddingRight: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.surfaceCard,
  },
  chipActive: { borderColor: colors.gold, backgroundColor: 'rgba(139,111,58,0.18)' },
  chipText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12 },
  chipTextActive: { color: colors.gold },
});

// ─── Idea meta chips ──────────────────────────────────────────────────────────

function MetaChip({ label }: { label: string }) {
  return (
    <View style={metaStyles.chip}>
      <Text style={metaStyles.text}>{label}</Text>
    </View>
  );
}

const metaStyles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: colors.surfaceCard,
  },
  text: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 11 },
});

// ─── Idea card ────────────────────────────────────────────────────────────────

// ─── Icons ──────────────────────────────────────────────────────────────────

function PencilIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
        stroke={colors.gold}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke={colors.gold}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrashIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
        stroke={colors.emergency}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M10 11v6M14 11v6" stroke={colors.emergency} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function IdeaCard({
  item,
  score,
  onPlan,
  onEdit,
  onDelete,
}: {
  item: DateIdeaResponse;
  score: number;
  onPlan: (item: DateIdeaResponse) => void;
  onEdit: (item: DateIdeaResponse) => void;
  onDelete: (item: DateIdeaResponse) => void;
}) {
  const imageUri = item.imageUrl ? resolveMediaUrl(item.imageUrl) : null;

  const metaChips: string[] = [];
  if (item.atmosphere != null) {
    const k = DATE_ATMOSPHERE_LABELS[item.atmosphere];
    if (k) metaChips.push(DATE_ATMOSPHERE_DISPLAY[k]);
  }
  if (item.connectionCircle != null) {
    const k = DATE_CONNECTION_CIRCLE_LABELS[item.connectionCircle];
    if (k) metaChips.push(DATE_CONNECTION_CIRCLE_DISPLAY[k]);
  }
  if (item.vibeCategory != null) {
    const k = DATE_VIBE_CATEGORY_LABELS[item.vibeCategory];
    if (k) metaChips.push(DATE_VIBE_CATEGORY_DISPLAY[k]);
  }
  if (item.budgetTier != null) {
    const k = DATE_BUDGET_TIER_LABELS[item.budgetTier];
    if (k) metaChips.push(DATE_BUDGET_TIER_DISPLAY[k]);
  }
  if (item.travelDistance != null) {
    const k = DATE_TRAVEL_DISTANCE_LABELS[item.travelDistance];
    if (k) metaChips.push(DATE_TRAVEL_DISTANCE_DISPLAY[k]);
  }
  if (item.durationBucket != null) {
    const k = DATE_DURATION_BUCKET_LABELS[item.durationBucket];
    if (k) metaChips.push(DATE_DURATION_BUCKET_SHORT[k]);
  }

  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.cardHeader}>
        <View style={cardStyles.scoreRow}>
          <View style={cardStyles.scoreBadge}>
            <Text style={cardStyles.scoreText}>{score}% match</Text>
          </View>
          {item.isCompleted ? (
            <View style={cardStyles.doneBadge}>
              <Text style={cardStyles.doneText}>✓ Done</Text>
            </View>
          ) : null}
        </View>
        <View style={cardStyles.iconRow}>
          <Pressable
            onPress={() => onEdit(item)}
            hitSlop={8}
            style={cardStyles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.title}`}
          >
            <PencilIcon />
          </Pressable>
          <Pressable
            onPress={() => onDelete(item)}
            hitSlop={8}
            style={cardStyles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.title}`}
          >
            <TrashIcon />
          </Pressable>
        </View>
      </View>

      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={cardStyles.image}
          resizeMode="cover"
          accessibilityLabel={`Photo for ${item.title}`}
        />
      ) : null}

      <Text style={[cardStyles.title, item.isCompleted && cardStyles.titleDone]} numberOfLines={2}>
        {item.title}
      </Text>

      {item.description ? (
        <Text style={cardStyles.desc} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}

      {metaChips.length > 0 ? (
        <View style={cardStyles.chips}>
          {metaChips.map((chip) => (
            <MetaChip key={chip} label={chip} />
          ))}
        </View>
      ) : null}

      <Pressable
        style={({ pressed }) => [cardStyles.planBtn, pressed && { opacity: 0.7 }]}
        onPress={() => onPlan(item)}
        accessibilityRole="button"
        accessibilityLabel={`Plan ${item.title}`}
      >
        <Text style={cardStyles.planBtnText}>Plan this date →</Text>
      </Pressable>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  scoreRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', flex: 1 },
  iconRow: { flexDirection: 'row', gap: 4, marginLeft: spacing.sm },
  iconBtn: { padding: 4 },
  scoreBadge: {
    backgroundColor: 'rgba(139,111,58,0.18)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  scoreText: { ...typography.label, color: colors.gold, fontSize: 10 },
  doneBadge: {
    backgroundColor: 'rgba(76,175,125,0.12)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  doneText: { ...typography.label, color: '#4CAF7D', fontSize: 10 },
  image: { width: '100%', height: 130, borderRadius: 10, marginBottom: spacing.sm },
  title: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 16, marginBottom: 4 },
  titleDone: { textDecorationLine: 'line-through', color: colors.neutralMuted },
  desc: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 13, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.sm },
  planBtn: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  planBtnText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 13 },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export function DateIdeasDashboardScreen() {
  const navigation = useNavigation<Nav>();
  const user = userSettingsStore.get();
  const firstName = user?.name?.split(' ')[0] ?? 'You';

  const [items, setItems] = useState<DateIdeaResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);

  const load = useCallback(async () => {
    setFetchError(null);
    try {
      const result = await togetherService.getDateIdeas();
      setItems(result);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Could not load date ideas.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const handlePlan = useCallback(
    (item: DateIdeaResponse) => {
      navigation.navigate('PlanDateScreen', { idea: item });
    },
    [navigation],
  );

  const handleEdit = useCallback(
    (item: DateIdeaResponse) => {
      navigation.navigate('AddDateIdea', { idea: item });
    },
    [navigation],
  );

  const doDelete = useCallback(
    async (item: DateIdeaResponse) => {
      try {
        await togetherService.deleteDateIdea(item.id);
        showErrorOverlay('Deleted');
        load();
      } catch {
        showErrorOverlay('Could not delete that idea.');
      }
    },
    [load],
  );

  const handleDelete = useCallback(
    (item: DateIdeaResponse) => {
      Alert.alert(
        'Delete date idea',
        `Delete "${item.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => doDelete(item) },
        ],
      );
    },
    [doDelete],
  );

  const activeCount = items.filter((i) => !i.isCompleted).length;

  const filteredItems = useMemo(() => {
    return items
      .filter((i) => passesFilter(i, filters))
      .map((i) => ({ item: i, score: matchScore(i, filters) }))
      .sort((a, b) => {
        // Completed sink to bottom; within each group sort by score desc
        if (a.item.isCompleted !== b.item.isCompleted) {
          return a.item.isCompleted ? 1 : -1;
        }
        return b.score - a.score;
      });
  }, [items, filters]);

  // Vibe display: emoji + text
  const vibeDisplay = useMemo<Record<DateVibeCategory, string>>(() => {
    const keys = Object.keys(DATE_VIBE_CATEGORY_DISPLAY) as DateVibeCategory[];
    return Object.fromEntries(
      keys.map((k) => [k, DATE_VIBE_CATEGORY_DISPLAY[k]]),
    ) as Record<DateVibeCategory, string>;
  }, []);

  const resetAll = useCallback(() => setFilters(EMPTY_FILTERS), []);

  const FilterSection = (
    <View style={styles.filterSection}>
      <View style={styles.filterHeaderRow}>
        <Text style={styles.filterTitle}>Filter Ideas</Text>
        {hasActiveFilters(filters) ? (
          <Pressable onPress={resetAll} hitSlop={8} accessibilityRole="button" accessibilityLabel="Reset all filters">
            <Text style={styles.resetAll}>Reset all</Text>
          </Pressable>
        ) : null}
      </View>

      <FilterChipRow
        label="SETTING"
        options={Object.keys(DATE_ATMOSPHERE_DISPLAY) as DateAtmosphere[]}
        display={DATE_ATMOSPHERE_DISPLAY}
        selected={filters.atmosphere}
        onSelect={(v) => setFilters((f) => ({ ...f, atmosphere: v }))}
        onReset={() => setFilters((f) => ({ ...f, atmosphere: null }))}
      />
      <FilterChipRow
        label="INTIMACY DYNAMIC"
        options={Object.keys(DATE_CONNECTION_CIRCLE_DISPLAY) as DateConnectionCircle[]}
        display={DATE_CONNECTION_CIRCLE_DISPLAY}
        selected={filters.connection}
        onSelect={(v) => setFilters((f) => ({ ...f, connection: v }))}
        onReset={() => setFilters((f) => ({ ...f, connection: null }))}
      />
      <FilterChipRow
        label="VIBE & CATEGORY"
        options={Object.keys(vibeDisplay) as DateVibeCategory[]}
        display={vibeDisplay}
        selected={filters.vibe}
        onSelect={(v) => setFilters((f) => ({ ...f, vibe: v }))}
        onReset={() => setFilters((f) => ({ ...f, vibe: null }))}
      />
      <FilterChipRow
        label="COST / BUDGET"
        options={Object.keys(DATE_BUDGET_TIER_DISPLAY) as DateBudgetTier[]}
        display={DATE_BUDGET_TIER_DISPLAY}
        selected={filters.budget}
        onSelect={(v) => setFilters((f) => ({ ...f, budget: v }))}
        onReset={() => setFilters((f) => ({ ...f, budget: null }))}
      />
      <FilterChipRow
        label="TRAVEL DISTANCE"
        options={Object.keys(DATE_TRAVEL_DISTANCE_DISPLAY) as DateTravelDistance[]}
        display={DATE_TRAVEL_DISTANCE_DISPLAY}
        selected={filters.travelDistance}
        onSelect={(v) => setFilters((f) => ({ ...f, travelDistance: v }))}
        onReset={() => setFilters((f) => ({ ...f, travelDistance: null }))}
      />
      <FilterChipRow
        label="DURATION"
        options={Object.keys(DATE_DURATION_BUCKET_DISPLAY) as DateDurationBucket[]}
        display={DATE_DURATION_BUCKET_DISPLAY}
        selected={filters.durationBucket}
        onSelect={(v) => setFilters((f) => ({ ...f, durationBucket: v }))}
        onReset={() => setFilters((f) => ({ ...f, durationBucket: null }))}
      />
      <FilterChipRow
        label="TIME OF DAY"
        options={Object.keys(DATE_TIME_OF_DAY_DISPLAY) as DateTimeOfDay[]}
        display={DATE_TIME_OF_DAY_DISPLAY}
        selected={filters.timeOfDay}
        onSelect={(v) => setFilters((f) => ({ ...f, timeOfDay: v }))}
        onReset={() => setFilters((f) => ({ ...f, timeOfDay: null }))}
      />
    </View>
  );

  const ListHeader = (
    <View>
      {/* Top action buttons */}
      <View style={styles.actionRow}>
        <Pressable
          style={({ pressed }) => [styles.spinBtn, pressed && { opacity: 0.75 }]}
          onPress={() => navigation.navigate('DateWheelScreen')}
          accessibilityRole="button"
          accessibilityLabel="Spin the wheel to pick a date idea"
        >
          <Text style={styles.spinBtnText}>🎡 Spin the Wheel</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.75 }]}
          onPress={() => navigation.navigate('AddDateIdea')}
          accessibilityRole="button"
          accessibilityLabel="Add a date idea"
        >
          <Image source={require('../../../../images/icons/add.png')} style={styles.addIcon} resizeMode="contain" /><Text style={styles.addBtnText}>Add Idea</Text>
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        {filteredItems.length} date idea{filteredItems.length !== 1 ? 's' : ''} curated for {firstName}…
      </Text>

      {FilterSection}

      <View style={styles.deckHeader}>
        <Text style={styles.deckTitle}>Matched Date Deck</Text>
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>{activeCount} active</Text>
        </View>
      </View>
      <Text style={styles.deckSubtitle}>Top card to review</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <AppHeader
          title="Date Ideas"
          subtitle={user?.name ?? undefined}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (fetchError && items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <AppHeader
          title="Date Ideas"
          subtitle={user?.name ?? undefined}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.center}>
          <Text style={styles.errorText}>{fetchError}</Text>
          <Pressable style={styles.retryBtn} onPress={load} accessibilityRole="button" accessibilityLabel="Retry loading date ideas">
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="DATE IDEAS"
        subtitle={user?.name ?? undefined}
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={filteredItems}
        keyExtractor={({ item }) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />
        }
        ListHeaderComponent={ListHeader}
        renderItem={({ item: { item, score } }) => (
          <IdeaCard item={item} score={score} onPlan={handlePlan} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {hasActiveFilters(filters)
                ? 'No ideas match these filters. Try a different combination.'
                : 'No date ideas yet. Add your first!'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  listContent: { padding: spacing.md, paddingBottom: spacing.xl },

  // Action buttons
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  spinBtn: {
    flex: 1,
    backgroundColor: colors.ctaBackground,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 14,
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
  spinBtnText: { ...typography.bodySemiBold, color: colors.ctaText, fontSize: 14 },
  addBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: 'center',
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  addIcon: {
    width: 16,
    height: 16,
  },
  addBtnText: { ...typography.bodySemiBold, color: colors.gold, fontSize: 14 },

  subtitle: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 13,
    marginBottom: spacing.md,
  },

  // Filters
  filterSection: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  filterTitle: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 14 },
  resetAll: { ...typography.bodySm, color: colors.gold, fontSize: 12 },

  // Deck section
  deckHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  deckTitle: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 16 },
  activeBadge: {
    backgroundColor: 'rgba(139,111,58,0.18)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activeBadgeText: { ...typography.label, color: colors.gold, fontSize: 10 },
  deckSubtitle: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 12, marginBottom: spacing.md },

  emptyContainer: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyText: { ...typography.body, color: colors.neutralMuted, textAlign: 'center' },
  errorText: { ...typography.body, color: colors.neutralMuted, textAlign: 'center' },
  retryBtn: {
    backgroundColor: colors.ctaBackground,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  retryText: { ...typography.bodySemiBold, color: colors.ctaText },
});
