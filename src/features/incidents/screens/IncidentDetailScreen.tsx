import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { IncidentStackParamList } from '../../../navigation/IncidentStackParamList';
import { colors, spacing, typography } from '../../../shared/theme';
import { AppHeader } from '../../../shared/components/header';
import { Button } from '../../../shared/components/buttons/Button';
import { showSuccess, showError } from '../../../shared/state/bannerStore';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/IncidentBadges';
import { SlaCard } from '../components/SlaCard';
import { EmptyState } from '../../../shared/components/EmptyState';
import { useIncidentDetail } from '../hooks/useIncidentDetail';
import { useMoodBackground } from '../../../shared/state/moodBackgroundStore';
import { useIncidentSla } from '../hooks/useIncidentSla';
import { useIncidentConversation } from '../hooks/useIncidentConversation';
import { useIncidentHistory } from '../hooks/useIncidentHistory';
import { incidentService } from '../services/incidentService';
import { authService } from '../../../services/auth/authService';
import { settingsService } from '../../profile/services/settingsService';
import { friendlyError, formatDateTime, formatRelativeDate } from '../utils/errorMessages';
import type { IncidentStatus } from '../types/incident.types';

type Nav = NativeStackNavigationProp<IncidentStackParamList, 'IncidentDetail'>;
type Route = NativeStackScreenProps<IncidentStackParamList, 'IncidentDetail'>['route'];
type TabKey = 'overview' | 'conversation' | 'details' | 'history' | 'resolution';

const STATUS_STEPS: IncidentStatus[] = ['Open', 'Assigned', 'Investigating', 'AwaitingResponse', 'Resolved', 'Closed'];

function StatusStepper({ current }: { current: IncidentStatus }) {
  const idx = STATUS_STEPS.indexOf(current === 'Reopened' ? 'Investigating' : current);
  return (
    <View style={stepStyles.root}>
      {STATUS_STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <View style={[stepStyles.node, i <= idx && stepStyles.nodeActive]}>
            <Text style={stepStyles.nodeText}>{i + 1}</Text>
          </View>
          {i < STATUS_STEPS.length - 1 && (
            <View style={[stepStyles.line, i < idx && stepStyles.lineActive]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

const stepStyles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  node: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  nodeActive: { borderColor: colors.gold, backgroundColor: 'rgba(139,111,58,0.15)' },
  nodeText: { ...typography.label, color: colors.neutralMuted, fontSize: 8 },
  line: { flex: 1, height: 1.5, backgroundColor: colors.border },
  lineActive: { backgroundColor: colors.gold },
});

export function IncidentDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { incidentId } = route.params;
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  // Whether the user has a linked partner — gates the "Reassign to Partner"
  // action so we don't offer a call that would 409 for a solo user.
  const [partnerLinked, setPartnerLinked] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    settingsService
      .getPartnerStatus()
      .then(status => { if (active) setPartnerLinked(status.isLinked); })
      .catch(() => { if (active) setPartnerLinked(false); });
    return () => { active = false; };
  }, []);

  const { incident, loading, error, refresh } = useIncidentDetail(incidentId);
  const { sla, remainingSeconds } = useIncidentSla(incidentId);
  const { items: convItems, refresh: refreshConv } = useIncidentConversation(incidentId);
  const { entries: histEntries, refresh: refreshHist } = useIncidentHistory(incidentId);

  // Same mood-driven image as the rest of the Desk stack, Check-in and Together.
  const backgroundImage = useMoodBackground();

  // Re-fetch conversation + history whenever the screen regains focus, e.g. after
  // returning from the Add Note / Add Response screens, so new items show up.
  useFocusEffect(
    useCallback(() => {
      refreshConv();
      refreshHist();
    }, [refreshConv, refreshHist]),
  );

  const doAction = useCallback(async (fn: () => Promise<unknown>) => {
    setActionLoading(true);
    setActionError(null);
    try {
      await fn();
      refresh();
      refreshHist();
      showSuccess('Saved!');
    } catch (err) {
      setActionError(friendlyError(err));
      showError('Sorry that failed :(');
    } finally {
      setActionLoading(false);
    }
  }, [refresh, refreshHist]);

  if (loading && !incident) {
    return (
      <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
        <View style={styles.scrim} />
        <SafeAreaView style={styles.safe} edges={['top']}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent={false} />
          <AppHeader title="Incident" onBack={() => navigation.goBack()} />
          <View style={styles.center}><ActivityIndicator color={colors.gold} size="large" /></View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  if (error && !incident) {
    return (
      <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
        <View style={styles.scrim} />
        <SafeAreaView style={styles.safe} edges={['top']}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent={false} />
          <AppHeader title="Incident" onBack={() => navigation.goBack()} />
          <EmptyState icon="⚠" title="Couldn't load incident" message={friendlyError(error)} ctaLabel="Retry" onCta={refresh} />
        </SafeAreaView>
      </ImageBackground>
    );
  }

  if (!incident) return null;

  const incNum = `#${incident.id.slice(0, 8).toUpperCase()}`;
  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'conversation', label: `Chat` },
    { key: 'details', label: 'Details' },
    { key: 'history', label: 'History' },
    ...(incident.status === 'Resolved' || incident.status === 'Closed'
      ? [{ key: 'resolution' as TabKey, label: 'Resolution' }]
      : []),
  ];

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <View style={styles.scrim} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent={false} />
        <AppHeader
          title="Ticket detail"
          onBack={() => navigation.goBack()}
        />

      {/* Top badges */}
      <View style={styles.topBadges}>
        <Text style={styles.incNum}>{incNum}</Text>
        <StatusBadge status={incident.status} />
        <PriorityBadge priority={incident.priority} />
      </View>

      {/* Title */}
      <View style={styles.titleRow}>
        <Text style={styles.incTitle}>{incident.title}</Text>
      </View>

      {/* Assigned / Due row */}
      <View style={styles.metaRow}>
        <Text style={styles.metaText}>
          {incident.assignedTo ? `${incident.assignedTo.name}` : 'Unassigned'}
        </Text>
        {incident.dueAt ? (
          <>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{formatDateTime(incident.dueAt)}</Text>
          </>
        ) : null}
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {tabs.map(t => (
          <Pressable
            key={t.key}
            style={[styles.tabBtn, activeTab === t.key && styles.tabBtnActive]}
            onPress={() => setActiveTab(t.key)}
            android_ripple={{ color: 'rgba(139,111,58,0.1)' }}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === t.key }}
          >
            <Text style={[styles.tabBtnText, activeTab === t.key && styles.tabBtnTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>

        {/* ── Overview tab ── */}
        {activeTab === 'overview' && (
          <View>
            {/* Description */}
            {incident.description ? (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Discrepancy Narrative</Text>
                <Text style={styles.cardBody}>{incident.description}</Text>
              </View>
            ) : null}

            {/* SLA */}
            {sla ? <SlaCard sla={sla} remainingSeconds={remainingSeconds} /> : null}

            {/* Incident matrix */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Incident Matrix</Text>
              <View style={styles.matrixGrid}>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixKey}>Reported By</Text>
                  <Text style={styles.matrixVal}>{incident.reportedBy.name}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixKey}>Assigned To</Text>
                  <Text style={styles.matrixVal}>{incident.assignedTo?.name ?? '—'}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixKey}>Impact</Text>
                  <Text style={[styles.matrixVal, { color: colors.gold }]}>{incident.impact}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixKey}>Urgency</Text>
                  <Text style={[styles.matrixVal, { color: colors.gold }]}>{incident.urgency}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.sm }}>
                <CategoryBadge category={incident.category} />
                {incident.subCategory ? <CategoryBadge category={'Other'} /> : null}
              </View>
            </View>

            {/* Status stepper */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Relationship Lifecycle State</Text>
              <StatusStepper current={incident.status} />
            </View>

            {/* Action error */}
            {actionError ? <Text style={styles.errorText}>{actionError}</Text> : null}

            {/* Action buttons */}
            <ActionButtons
              status={incident.status}
              incidentId={incidentId}
              loading={actionLoading}
              partnerLinked={partnerLinked}
              onDoAction={doAction}
              navigation={navigation}
              refresh={refresh}
            />
          </View>
        )}

        {/* ── Conversation tab ── */}
        {activeTab === 'conversation' && (
          <View>
            {convItems.length === 0 ? (
              <EmptyState icon="💬" title="No conversation yet" message="Add a response or investigation note to start the thread." />
            ) : (
              convItems.map(item => (
                <View
                  key={item.data.id}
                  style={[styles.bubble, item.type === 'note' && styles.bubbleNote]}
                >
                  <View style={styles.bubbleHeader}>
                    <Text style={styles.bubbleAuthor}>{item.data.author.name}</Text>
                    <Text style={styles.bubbleType}>{item.type === 'note' ? '📝 Note' : '💬 Response'}</Text>
                    <Text style={styles.bubbleTime}>{formatRelativeDate(item.data.createdAt)}</Text>
                  </View>
                  <Text style={styles.bubbleText}>
                    {item.type === 'response' ? item.data.message : item.data.content}
                  </Text>
                </View>
              ))
            )}
            <View style={styles.addBtnRow}>
              <Button
                title="Add response"
                variant="primary"
                size="medium"
                onPress={() => navigation.navigate('AddResponse', { incidentId })}
                style={{ flex: 1 }}
              />
              <Button
                title="Add note"
                variant="secondary"
                size="medium"
                onPress={() => navigation.navigate('AddNote', { incidentId })}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}

        {/* ── Details tab ── */}
        {activeTab === 'details' && (
          <View style={styles.card}>
            {[
              { label: 'ID', value: incident.id },
              { label: 'Category', value: `${incident.category}${incident.subCategory ? ` · ${incident.subCategory}` : ''}` },
              { label: 'Priority', value: incident.priority },
              { label: 'Impact', value: incident.impact },
              { label: 'Urgency', value: incident.urgency },
              { label: 'Reported By', value: incident.reportedBy.name },
              { label: 'Assigned To', value: incident.assignedTo?.name ?? '—' },
              { label: 'Created', value: formatDateTime(incident.createdAt) },
              { label: 'Updated', value: incident.updatedAt ? formatDateTime(incident.updatedAt) : '—' },
              { label: 'Assigned At', value: incident.assignedAt ? formatDateTime(incident.assignedAt) : '—' },
              { label: 'Investigation Started', value: incident.investigatedAt ? formatDateTime(incident.investigatedAt) : '—' },
              { label: 'Resolved At', value: incident.resolvedAt ? formatDateTime(incident.resolvedAt) : '—' },
              { label: 'Closed At', value: incident.closedAt ? formatDateTime(incident.closedAt) : '—' },
              { label: 'Due At', value: incident.dueAt ? formatDateTime(incident.dueAt) : '—' },
            ].map(row => (
              <View key={row.label} style={styles.detailRow}>
                <Text style={styles.detailKey}>{row.label}</Text>
                <Text style={styles.detailVal}>{row.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── History tab ── */}
        {activeTab === 'history' && (
          <View>
            {histEntries.length === 0 ? (
              <EmptyState icon="📜" title="No history yet" />
            ) : (
              histEntries.map((entry, idx) => (
                <View key={entry.id} style={styles.historyEntry}>
                  <View style={styles.historyLeft}>
                    <View style={[styles.historyDot, { backgroundColor: idx === 0 ? colors.gold : colors.rhythmComplete }]} />
                    {idx < histEntries.length - 1 && <View style={styles.historyLine} />}
                  </View>
                  <View style={styles.historyBody}>
                    <Text style={styles.historyAction}>{entry.action}</Text>
                    <Text style={styles.historyActor}>{entry.actor.name} · {formatRelativeDate(entry.createdAt)}</Text>
                    {entry.oldValue || entry.newValue ? (
                      <Text style={styles.historyChange}>
                        {entry.oldValue ? `${entry.oldValue} → ` : ''}{entry.newValue ?? ''}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* ── Resolution tab ── */}
        {activeTab === 'resolution' && (
          <View>
            {incident.resolution ? (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Resolution Agreement</Text>
                <Text style={styles.cardBody}>{incident.resolution}</Text>
                {incident.resolutionNotes ? (
                  <>
                    <Text style={[styles.cardLabel, { marginTop: spacing.md }]}>Notes</Text>
                    <Text style={styles.cardBody}>{incident.resolutionNotes}</Text>
                  </>
                ) : null}
              </View>
            ) : (
              <EmptyState icon="✅" title="Not yet resolved" />
            )}
            <View style={styles.addBtnRow}>
              <Button
                title="Write review"
                variant="primary"
                size="medium"
                onPress={() => navigation.navigate('IncidentReview', { incidentId })}
                style={{ flex: 1 }}
              />
              <Button
                title="Lessons learned"
                variant="secondary"
                size="medium"
                onPress={() => navigation.navigate('IncidentLessons', { incidentId })}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

// ─── Action Buttons ───────────────────────────────────────────────────────────

function ActionButtons({
  status,
  incidentId,
  loading,
  partnerLinked,
  onDoAction,
  navigation,
  refresh,
}: {
  status: IncidentStatus;
  incidentId: string;
  loading: boolean;
  partnerLinked: boolean;
  onDoAction: (fn: () => Promise<unknown>) => Promise<void>;
  navigation: Nav;
  refresh: () => void;
}) {
  const handleAssignSelf = useCallback(async () => {
    try {
      const me = await authService.getMe();
      await onDoAction(() => incidentService.assignIncident(incidentId, me.id));
    } catch {
      Alert.alert('Error', 'Could not assign incident.');
    }
  }, [incidentId, onDoAction]);

  const handleReassignToPartner = useCallback(() => {
    Alert.alert(
      'Reassign to partner?',
      'This hands the ticket over to your partner and lets them know.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reassign',
          onPress: () => onDoAction(() => incidentService.reassignIncident(incidentId)),
        },
      ],
    );
  }, [incidentId, onDoAction]);

  type ButtonConfig = { label: string; variant?: 'primary' | 'secondary' | 'ghost'; onPress: () => void };
  const buttons: ButtonConfig[] = [];

  if (status === 'Open') {
    buttons.push({ label: 'Assign to me', variant: 'primary', onPress: handleAssignSelf });
    if (partnerLinked) {
      buttons.push({ label: 'Assign to partner', variant: 'secondary', onPress: handleReassignToPartner });
    }
  }
  if (status === 'Assigned') {
    buttons.push({ label: 'Start investigation', variant: 'primary', onPress: () => onDoAction(() => incidentService.investigateIncident(incidentId)) });
    if (partnerLinked) {
      buttons.push({ label: 'Reassign to partner', variant: 'secondary', onPress: handleReassignToPartner });
    }
  }
  if (status === 'Reopened') {
    buttons.push({ label: 'Restart investigation', variant: 'primary', onPress: () => onDoAction(() => incidentService.investigateIncident(incidentId)) });
    buttons.push({ label: 'Add response', variant: 'secondary', onPress: () => navigation.navigate('AddResponse', { incidentId }) });
    buttons.push({ label: 'Add note', variant: 'ghost', onPress: () => navigation.navigate('AddNote', { incidentId }) });
    if (partnerLinked) {
      buttons.push({ label: 'Reassign to partner', variant: 'ghost', onPress: handleReassignToPartner });
    }
  }
  if (status === 'Investigating') {
    buttons.push({ label: 'Add response', variant: 'primary', onPress: () => navigation.navigate('AddResponse', { incidentId }) });
    buttons.push({ label: 'Add note', variant: 'secondary', onPress: () => navigation.navigate('AddNote', { incidentId }) });
    buttons.push({ label: 'Mark awaiting response', variant: 'ghost', onPress: () => onDoAction(() => incidentService.awaitResponse(incidentId)) });
    if (partnerLinked) {
      buttons.push({ label: 'Reassign to partner', variant: 'ghost', onPress: handleReassignToPartner });
    }
    buttons.push({ label: 'Resolve incident', variant: 'primary', onPress: () => navigation.navigate('ResolveIncident', { incidentId }) });
  }
  if (status === 'AwaitingResponse') {
    buttons.push({ label: 'Add response', variant: 'primary', onPress: () => navigation.navigate('AddResponse', { incidentId }) });
    buttons.push({ label: 'Resume investigation', variant: 'secondary', onPress: () => onDoAction(() => incidentService.investigateIncident(incidentId)) });
    if (partnerLinked) {
      buttons.push({ label: 'Reassign to partner', variant: 'ghost', onPress: handleReassignToPartner });
    }
  }
  if (status === 'Resolved') {
    buttons.push({ label: 'Close incident', variant: 'primary', onPress: () => navigation.navigate('CloseIncident', { incidentId }) });
    buttons.push({ label: 'Write review', variant: 'secondary', onPress: () => navigation.navigate('IncidentReview', { incidentId }) });
    buttons.push({ label: 'Reopen', variant: 'ghost', onPress: () => navigation.navigate('ReopenIncident', { incidentId }) });
  }
  if (status === 'Closed') {
    buttons.push({ label: 'View lessons learned', variant: 'secondary', onPress: () => navigation.navigate('IncidentLessons', { incidentId }) });
    buttons.push({ label: 'Write review', variant: 'secondary', onPress: () => navigation.navigate('IncidentReview', { incidentId }) });
    buttons.push({ label: 'Reopen', variant: 'ghost', onPress: () => navigation.navigate('ReopenIncident', { incidentId }) });
  }

  if (buttons.length === 0) return null;

  return (
    <View style={actionStyles.root}>
      {loading && <ActivityIndicator color={colors.gold} style={{ marginBottom: spacing.sm }} />}
      {buttons.map(btn => (
        <Button
          key={btn.label}
          title={btn.label}
          variant={btn.variant || 'primary'}
          size="medium"
          onPress={btn.onPress}
          disabled={loading}
          style={actionStyles.button}
        />
      ))}
    </View>
  );
}

const actionStyles = StyleSheet.create({
  root: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  button: {
    flexBasis: '48%',
    flexGrow: 1,
  },
});

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: colors.background,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  safe: { flex: 1, backgroundColor: 'transparent' },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.emeraldDeep,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  tabContent: { padding: spacing.md, paddingBottom: 60 },

  topBadges: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  incNum: { ...typography.label, color: colors.neutralMuted, fontSize: 10 },
  titleRow: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  incTitle: { ...typography.headline, color: colors.gold, fontSize: 22, lineHeight: 28 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  metaText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 11 },
  metaDot: { color: colors.neutralMuted, fontSize: 10 },

  tabBar: { 
    flexDirection: 'row',
    gap: spacing.xs, 
    paddingHorizontal: spacing.md, 
    paddingVertical: spacing.sm,
  },
  tabBtn: { 
    flex: 1,
    paddingVertical: 7,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(6,18,10,0.6)',
  },
  tabBtnActive: { 
    borderColor: colors.gold, 
    backgroundColor: 'rgba(139,111,58,0.08)',
  },
  tabBtnText: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 10 },
  tabBtnTextActive: { color: colors.gold, fontFamily: typography.bodySemiBold.fontFamily },

  card: { backgroundColor: 'rgba(6,18,10,0.75)', borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: 11, marginBottom: spacing.md },
  cardLabel: { ...typography.label, color: colors.neutralMuted, marginBottom: 8 },
  cardBody: { ...typography.body, color: colors.neutral, lineHeight: 22 },

  matrixGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  matrixCell: { width: '45%' },
  matrixKey: { ...typography.bodySm, color: colors.neutralMuted, marginBottom: 2 },
  matrixVal: { ...typography.bodyMedium, color: colors.neutral },

  errorText: { ...typography.bodySm, color: '#8B5050', textAlign: 'center', marginBottom: spacing.sm },

  bubble: { backgroundColor: 'rgba(6,18,10,0.75)', borderRadius: 12, padding: 11, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  bubbleNote: { backgroundColor: 'rgba(139,111,58,0.06)', borderColor: 'rgba(139,111,58,0.2)' },
  bubbleHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 6 },
  bubbleAuthor: { ...typography.bodySemiBold, color: colors.neutral, fontSize: 12, flex: 1 },
  bubbleType: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 10 },
  bubbleTime: { ...typography.bodySm, color: colors.neutralMuted, fontSize: 10 },
  bubbleText: { ...typography.body, color: colors.neutral, lineHeight: 20 },

  addBtnRow: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },

  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  detailKey: { ...typography.bodySm, color: colors.neutralMuted, flex: 0.45 },
  detailVal: { ...typography.bodyMedium, color: colors.neutral, flex: 0.55, textAlign: 'right' },

  historyEntry: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  historyLeft: { alignItems: 'center', width: 20 },
  historyDot: { width: 12, height: 12, borderRadius: 6 },
  historyLine: { flex: 1, width: 1.5, backgroundColor: colors.border, marginTop: 4 },
  historyBody: { flex: 1 },
  historyAction: { ...typography.bodyMedium, color: colors.neutral, marginBottom: 2 },
  historyActor: { ...typography.bodySm, color: colors.neutralMuted },
  historyChange: { ...typography.bodySm, color: colors.gold, marginTop: 2 },
});
