/**
 * IncidentCard — list item card for incidents.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatRelativeDate } from '../../../utils/dateUtils';
import { CategoryBadge, OverdueBadge, PriorityBadge, StatusBadge } from './IncidentBadges';
import type { IncidentSummaryItem } from '../types/incident.types';

function formatDueDate(iso: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = d.getTime() - now.getTime();
    const diffH = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffMs < 0) return 'Overdue';
    if (diffH < 1) return 'Due soon';
    if (diffH < 24) return `Due in ${diffH}h`;
    const diffD = Math.floor(diffH / 24);
    return `Due in ${diffD}d`;
  } catch {
    return null;
  }
}

function ChevronIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M9 6l6 6-6 6" stroke={colors.neutralMuted} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

type IncidentCardProps = {
  incident: IncidentSummaryItem;
  onPress: (id: string) => void;
};

export function IncidentCard({ incident, onPress }: IncidentCardProps) {
  const dueLabel = formatDueDate(incident.dueAt);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(incident.id)}
      android_ripple={{ color: colors.goldTint08 }}
      accessibilityRole="button"
      accessibilityLabel={`Incident: ${incident.title}`}
    >
      <View style={styles.cardPanel}>
        {/* Top row: incident number + priority + status */}
        <View style={styles.topRow}>
          <Text style={styles.incidentNumber}>#{incident.id.slice(0, 8).toUpperCase()}</Text>
          <View style={styles.badgeRow}>
            <PriorityBadge priority={incident.priority} />
            <StatusBadge status={incident.status} />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>{incident.title}</Text>

        {/* Category row */}
        <View style={styles.categoryRow}>
          <CategoryBadge category={incident.category} />
          {incident.isOverdue && <OverdueBadge />}
        </View>

        {/* Footer: assignee + created + due */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            {incident.assignedTo ? (
              <Text style={styles.assignee}>⚡ {incident.assignedTo.name}</Text>
            ) : (
              <Text style={styles.unassigned}>Unassigned</Text>
            )}
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.meta}>{formatRelativeDate(incident.createdAt)}</Text>
          </View>
          <View style={styles.footerRight}>
            {dueLabel ? (
              <Text style={[styles.due, incident.isOverdue && styles.dueOverdue]}>{dueLabel}</Text>
            ) : null}
            <ChevronIcon />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardPanel: {
    backgroundColor: 'rgba(6,18,10,0.75)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(139,111,58,0.08)',
    padding: 11,
    // Subtle shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  incidentNumber: {
    ...typography.label,
    color: colors.neutralMuted,
    fontSize: 9,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  title: {
    ...typography.bodySemiBold,
    color: colors.gold,
    fontSize: 16,
    marginBottom: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  assignee: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 10,
  },
  unassigned: {
    ...typography.bodySm,
    color: 'rgba(139,111,58,0.3)',
    fontSize: 10,
  },
  metaDot: {
    color: colors.neutralMuted,
    fontSize: 10,
  },
  meta: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 10,
  },
  due: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 10,
  },
  dueOverdue: {
    color: '#8B5050',
  },
});
