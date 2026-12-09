/**
 * HomeScreen — Sanctuary Dashboard (shared across iOS and Android).
 *
 * Renders the redesigned dashboard (SanctuaryDashboard):
 *   1. Top bar        — heart · "<partner> · CONNECTED" · avatar
 *   2. Hero greeting  — "<time>, <you> & <partner>" + SANCTUARY
 *   3. Stats row      — days together | days till anniversary
 *   4. Partner state  — partner's most recent mood
 *   5. Check-in row   — record today's state
 *   6. Attunement 2×2 — Send hug · Distraction · Log Incident · Shared
 *   7. Daily Artifact — sealed "Mystery Booster Pack"
 *
 * All data comes from useDashboard() which calls the backend in parallel.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../../../navigation/types';

import { colors, spacing } from '../../../shared/theme';
import { showError } from '../../../shared/state/bannerStore';
import { showSuccessOverlay } from '../../../shared/state/successOverlayStore';
import { showErrorOverlay } from '../../../shared/state/errorOverlayStore';
import { useDayChange } from '../../../hooks/useDayChange';
import { SanctuaryDashboard } from '../components/SanctuaryDashboard';
import { SupportProfileBanner } from '../../supportProfile/components/SupportProfileBanner';
import { ArtifactRevealModal } from '../components/ArtifactRevealModal';
import { useDashboard } from '../hooks/useDashboard';
import { splittingService } from '../../splitting/services/splittingService';
import { artifactStore } from '../services/artifactStore';
import { dailyGiftService } from '../services/dailyGiftService';
import { vaultService } from '../../vault/services/vaultService';
import type { SaveGiftRequest } from '../../vault/types/vault.types';
import type { DailyGift } from '../services/dailyGiftService';
import { getDashboardBackground } from '../../../utils/backgroundImages';
import { isSunday } from '../../weeklyReflection/utils/weekRange';
import { moodLabel } from '../../../utils/moodUtils';
import { formatRelativeDate } from '../../../utils/dateUtils';
import { userPointsStore } from '../../../shared/state/userPointsStore';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Time-of-day word used in the greeting. */
function timeOfDayWord(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

/** Days until the next yearly anniversary given days-together. */
function daysTillAnniversary(days: number): number {
  if (days <= 0) return 365;
  const intoYear = days % 365;
  return intoYear === 0 ? 0 : 365 - intoYear;
}

// ─── Screen ──────────────────────────────────────────────────────────────────

type HomeNavProp = BottomTabNavigationProp<MainTabParamList, 'Home'>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const dashboard = useDashboard();
  const [artifactOpen, setArtifactOpen] = useState(false);
  // Once the daily pack has been opened (revealed + closed), the dashboard
  // card flips to a "View vault" state and can't be torn open again. The flag
  // is persisted per-day on device, so it survives app relaunches and resets
  // when a new day's artifact becomes available.
  const [artifactOpened, setArtifactOpened] = useState(false);
  // The daily gift loaded from memories
  const [dailyGift, setDailyGift] = useState<DailyGift | null>(null);
  const [loadingGift, setLoadingGift] = useState(false);
  // Memory and Vision IDs already kept in the vault. A gift for one of these can't be
  // saved again, so the reveal shows "Already in Vault" instead of "Save".
  const [savedMemoryIds, setSavedMemoryIds] = useState<Set<string>>(new Set());
  const [savedVisionIds, setSavedVisionIds] = useState<Set<string>>(new Set());

  // Load the opened flag and today's gift. Both are day-scoped: at midnight the
  // opened flag resolves to false again and the gift re-rolls, so re-running
  // this on a new day gives a fresh, sealed artifact.
  const loadArtifact = useCallback(async () => {
    try {
      const [opened, gift, savedGifts] = await Promise.all([
        artifactStore.isOpenedToday(),
        dailyGiftService.getTodaysGift(),
        vaultService.getAll().catch(() => []),
      ]);
      setArtifactOpened(opened);
      setDailyGift(gift);
      setSavedMemoryIds(new Set(savedGifts.map((g) => g.memoryId).filter((id): id is string => id !== null)));
      setSavedVisionIds(new Set(savedGifts.map((g) => g.visionBoardItemId).filter((id): id is string => id !== null)));
    } catch (error) {
      console.error('Failed to load artifact data:', error);
    }
  }, []);

  // Hydrate on mount.
  useEffect(() => {
    void loadArtifact();
  }, [loadArtifact]);

  // Reset the artifact when the local day rolls over — the daily gift becomes
  // available again, so the card flips back to "Tear open".
  useDayChange(() => {
    void loadArtifact();
  });

  // Refresh the dashboard whenever Home regains focus (e.g. returning from a
  // check-in). Tab screens stay mounted, so without this the mood shown here
  // would go stale if the user re-checks in later in the day.
  const { refresh } = dashboard;
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const timeOfDay = useMemo(() => timeOfDayWord(), []);

  const partnerMoodLabel = useMemo(
    () => moodLabel(dashboard.partnerMood),
    [dashboard.partnerMood],
  );

  const userMoodLabel = useMemo(
    () => moodLabel(dashboard.currentMood),
    [dashboard.currentMood],
  );

  const partnerUpdatedAgo = useMemo(
    () => formatRelativeDate(dashboard.partnerMood?.createdAt) || null,
    [dashboard.partnerMood],
  );

  const anniversaryDays = useMemo(
    () => daysTillAnniversary(dashboard.relationshipDays),
    [dashboard.relationshipDays],
  );

  // The dashboard has its own artwork — it is not mood-driven. Only Check-in,
  // Together and Desk follow the mood. Picked once per mount so re-renders
  // (refresh, partner updates) don't swap the image mid-scroll.
  const [backgroundImage] = useState(() => getDashboardBackground());

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleCheckIn = useCallback(() => {
    navigation.navigate('CheckIn');
  }, [navigation]);

  const handleDistraction = useCallback(() => {
    navigation.navigate('Distraction');
  }, [navigation]);

  const handleHug = useCallback(() => {
    navigation.navigate('Hugs', { screen: 'NeedAHug' });
  }, [navigation]);

  const handleLogIncident = useCallback(() => {
    navigation.navigate('Desk', { screen: 'LogIncident' });
  }, [navigation]);

  const handleLetsChat = useCallback(() => {
    navigation.navigate('Chat', { screen: 'ChatHome' });
  }, [navigation]);

  const handleSOS = useCallback(() => {
    // Navigate to Splitting (emergency) flow
    navigation.navigate('Splitting', { screen: 'SplittingIntro' } as never);
  }, [navigation]);

  const handleShared = useCallback(() => {
    // "Shared" navigates to the Together tab.
    navigation.navigate('Together');
  }, [navigation]);

  // Minutes added when the user chooses to extend a finished space window.
  const SPACE_EXTEND_MINUTES = 15;

  const spaceSessionId = dashboard.spaceWindow?.sessionId ?? null;

  // End the current user's own space window early (the "×" on the card). The
  // session is completed on the backend so it stops showing on both dashboards.
  const handleEndSpace = useCallback(async () => {
    if (!spaceSessionId) return;
    try {
      await splittingService.completeSession(spaceSessionId);
      refresh();
    } catch (error) {
      console.error('Failed to end space window:', error);
      showError('Could not end your space. Please try again.');
    }
  }, [spaceSessionId, refresh]);

  // Extend a finished (or nearly-finished) space window by a fixed amount so
  // the person can keep taking space without starting over.
  const handleExtendSpace = useCallback(async () => {
    if (!spaceSessionId) return;
    const newEndsAt = new Date(Date.now() + SPACE_EXTEND_MINUTES * 60_000).toISOString();
    try {
      await splittingService.updateSession(spaceSessionId, { spaceEndsAt: newEndsAt });
      refresh();
    } catch (error) {
      console.error('Failed to extend space window:', error);
      showError('Could not extend your space. Please try again.');
    }
  }, [spaceSessionId, refresh]);

  const handleOpenArtifact = useCallback(async () => {
    // If gift isn't loaded yet, load it now
    if (!dailyGift && !loadingGift) {
      setLoadingGift(true);
      try {
        const gift = await dailyGiftService.getTodaysGift();
        setDailyGift(gift);
      } catch (error) {
        console.error('Failed to load daily gift:', error);
      } finally {
        setLoadingGift(false);
      }
    }
    setArtifactOpen(true);
    // Mark as opened immediately when they tear it open, so the button changes
    // to "Open Vault" even if they don't save. This persists the state so it
    // stays "Open Vault" on return.
    setArtifactOpened(true);
    void artifactStore.markOpenedToday();
  }, [dailyGift, loadingGift]);

  const handleCloseArtifact = useCallback(() => {
    setArtifactOpen(false);
    // The opened state was already set when the artifact was revealed (in
    // handleOpenArtifact), so no need to update it here.
  }, []);

  const handleViewVault = useCallback(() => {
    navigation.navigate('Vault');
  }, [navigation]);

  const handleOpenMonthlyMemories = useCallback(() => {
    // Monthly Memories lives in the Together stack; open it with the current
    // month pre-selected (the screen defaults to "now" when month is omitted).
    navigation.navigate('Together', { screen: 'MonthlyMemories' });
  }, [navigation]);

  const handleOpenWeeklyReflection = useCallback(() => {
    navigation.navigate('WeeklyReflection');
  }, [navigation]);

  // The weekly reflection is surfaced on the dashboard every Sunday (it stays
  // reachable any day from the Vault). Computed once per mount — a day rollover
  // remounts the tree via the theme provider / re-focus refresh anyway.
  const showWeeklyReflection = useMemo(() => isSunday(), []);

  const handleOpenNotifications = useCallback(() => {
    navigation.navigate('Notifications');
  }, [navigation]);

  const handleSaveToVault = useCallback(async () => {
    if (!dailyGift) {
      console.warn('No daily gift to save');
      return;
    }

    // Guard against re-saving an item that's already in the vault. The reveal
    // disables the button in this case, but this keeps the rule enforced even
    // if it's called some other way.
    const itemId = dailyGift.type === 'memory' ? dailyGift.memory?.id : dailyGift.vision?.id;
    const alreadySaved =
      dailyGift.type === 'memory'
        ? savedMemoryIds.has(itemId!)
        : savedVisionIds.has(itemId!);

    if (alreadySaved) {
      return;
    }

    try {
      // Save the item to the vault. The server reads the gift's details from
      // the memory or vision itself, so only the reference goes over the wire.
      const payload: SaveGiftRequest =
        dailyGift.type === 'memory'
          ? { memoryId: dailyGift.memory!.id, cardNumber: dailyGift.cardNumber }
          : { visionBoardItemId: dailyGift.vision!.id, cardNumber: dailyGift.cardNumber };

      await vaultService.save(payload);

      // Remember it's now in the vault so it can't be saved again this session.
      if (dailyGift.type === 'memory') {
        setSavedMemoryIds((prev) => new Set(prev).add(dailyGift.memory!.id));
      } else {
        setSavedVisionIds((prev) => new Set(prev).add(dailyGift.vision!.id));
      }
      
      // Refresh points after saving to vault
      userPointsStore.load(true);
      
      showSuccessOverlay('Saved to your vault');
    } catch (error) {
      console.error('Failed to save gift to vault:', error);
      showErrorOverlay("Couldn't save to your vault");
      throw error;
    }
  }, [dailyGift, savedMemoryIds, savedVisionIds]);

  // Whether today's gift references an item the user has already kept. Such a
  // gift can't be saved again, so the reveal shows it as already in the vault.
  const giftAlreadySaved = useMemo(() => {
    if (!dailyGift) return false;
    if (dailyGift.type === 'memory') {
      return savedMemoryIds.has(dailyGift.memory!.id);
    } else {
      return savedVisionIds.has(dailyGift.vision!.id);
    }
  }, [dailyGift, savedMemoryIds, savedVisionIds]);

  // ── Loading state ────────────────────────────────────────────────────────
  if (dashboard.loading && !dashboard.partnerName) {
    return (
      <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
        <View style={styles.scrim} />
        <SafeAreaView style={styles.safe} edges={['top']}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent={false} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.gold} size="large" />
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <View style={styles.scrim} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={colors.background}
          translucent={false}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
        >
          {/* Onboarding nudge: shows Support Profile progress until all 7
              sections are done, then hides itself. */}
          <SupportProfileBanner />

          <SanctuaryDashboard
            userName={dashboard.userName}
            partnerName={dashboard.partnerName}
            relationshipDays={dashboard.relationshipDays}
            daysTillAnniversary={anniversaryDays}
            timeOfDay={timeOfDay}
            partnerMoodLabel={partnerMoodLabel}
            partnerMood={dashboard.partnerMood}
            partnerUpdatedAgo={partnerUpdatedAgo}
            userMoodLabel={userMoodLabel}
            userMood={dashboard.currentMood}
            spaceWindowOwner={dashboard.spaceWindow?.owner ?? null}
            spaceWindowEndsAt={dashboard.spaceWindow?.spaceEndsAt ?? null}
            canControlSpaceWindow={Boolean(spaceSessionId)}
            onEndSpace={handleEndSpace}
            onExtendSpace={handleExtendSpace}
            onReconnectHug={handleHug}
            onReconnectCheckIn={handleCheckIn}
            hasMoodToday={dashboard.hasMoodToday}
            onCheckIn={handleCheckIn}
            onHug={handleHug}
            onDistraction={handleDistraction}
            onLogIncident={handleLogIncident}
            onLetsChat={handleLetsChat}
            onSOS={handleSOS}
            onOpenArtifact={handleOpenArtifact}
            artifactOpened={artifactOpened}
            onViewVault={handleViewVault}
            onOpenMonthlyMemories={handleOpenMonthlyMemories}
            showWeeklyReflection={showWeeklyReflection}
            onOpenWeeklyReflection={handleOpenWeeklyReflection}
            onOpenNotifications={handleOpenNotifications}
            cardNumber={dailyGift?.cardNumber ?? null}
          />

          {/* Bottom breathing room above nav bar */}
          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Daily gift — spin-to-reveal fullscreen card */}
        <ArtifactRevealModal
          visible={artifactOpen}
          onClose={handleCloseArtifact}
          onSaveToVault={handleSaveToVault}
          badge="SERIES 01 · REVEALED"
          title={dailyGift?.title ?? "Your Daily Memory"}
          body={dailyGift?.body ?? "Loading your memory gift..."}
          cardNumber={dailyGift?.cardNumber ?? 1}
          alreadySaved={giftAlreadySaved}
          media={dailyGift?.memory?.media}
          latitude={dailyGift?.memory?.latitude}
          longitude={dailyGift?.memory?.longitude}
          location={dailyGift?.memory?.location}
        />
      </SafeAreaView>
    </ImageBackground>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: colors.background,
  },
  // Subtle dark scrim over the image so the dashboard content stays readable.
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 18, 10, 0.45)',
  },
  safe: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomPadding: {
    height: spacing.xl,
  },
});
