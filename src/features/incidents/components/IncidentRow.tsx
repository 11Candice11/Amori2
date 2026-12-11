/**
 * IncidentRow — row-based list item with divider.
 * ID and title on the left, status and date on the right.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatRelativeDate } from '../../../utils/dateUtils';
import { StatusBadge } from './IncidentBadges';
import type { IncidentSummaryItem } from '../types/incident.types';

type IncidentRowProps = {
  incident: IncidentSummaryItem;
  onPress: (id: string) => void;
};

export function IncidentRow({ incident, onPress }: IncidentRowProps) {
  return (
    <Pressable
      style={styles.row}
      onPress={() => onPress(incident.id)}
      android_ripple={{ color: colors.goldTint08 }}
      accessibilityRole="button"
      accessibilityLabel={`Incident: ${incident.title}`}
    >
      <View style={styles.left}>
        <Text style={styles.id}>#{incident.id.slice(0, 8).toUpperCase()}</Text>
        <Text style={styles.title} numberOfLines={1}>{incident.title}</Text>
      </View>
      <View style={styles.right}>
        <StatusBadge status={incident.status} />
        <Text style={styles.date}>{formatRelativeDate(incident.createdAt)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  left: {
    flex: 1,
    marginRight: spacing.md,
  },
  id: {
    ...typography.label,
    color: colors.neutralMuted,
    fontSize: 10,
    marginBottom: 2,
  },
  title: {
    ...typography.bodySemiBold,
    color: colors.neutral,
    fontSize: 14,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  date: {
    ...typography.bodySm,
    color: colors.neutralMuted,
    fontSize: 10,
  },
});
