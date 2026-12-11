/**
 * IncidentBadges — status, priority, and category pill components.
 * Unified system: same height (20px), corner radius (10px), text size (10px),
 * limited to 2-3 muted tones.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../../shared/theme';
import type { IncidentStatus, IncidentPriority, IncidentCategory } from '../types/incident.types';

// Unified color palette: emerald-teal, muted amber, muted grey
const BADGE_COLORS = {
  teal: { bg: 'rgba(90,153,153,0.12)', text: '#5A9999' },      // emerald-teal
  amber: { bg: 'rgba(164,131,68,0.12)', text: '#A48344' },     // muted amber
  grey: { bg: 'rgba(139,139,120,0.12)', text: '#8A8A78' },     // olive-grey
};

// ─── Status badge ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<IncidentStatus, { label: string; color: keyof typeof BADGE_COLORS }> = {
  Open:             { label: 'New',           color: 'amber' },
  Assigned:         { label: 'Assigned',      color: 'teal' },
  Investigating:    { label: 'Investigating', color: 'teal' },
  AwaitingResponse: { label: 'Awaiting',      color: 'amber' },
  Resolved:         { label: 'Resolved',      color: 'teal' },
  Closed:           { label: 'Closed',        color: 'grey' },
  Reopened:         { label: 'Reopened',      color: 'amber' },
};

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.Open;
  const colorCfg = BADGE_COLORS[cfg.color];
  return (
    <View style={[styles.badge, { backgroundColor: colorCfg.bg }]}>
      <Text style={[styles.badgeText, { color: colorCfg.text }]}>{cfg.label}</Text>
    </View>
  );
}

// ─── Priority badge ───────────────────────────────────────────────────────────

const PRIORITY_CONFIG: Record<IncidentPriority, { label: string; color: keyof typeof BADGE_COLORS }> = {
  Low:      { label: 'Low',             color: 'teal' },
  Medium:   { label: 'Medium',          color: 'amber' },
  High:     { label: 'High',            color: 'amber' },
  Critical: { label: 'Needs attention', color: 'grey' },
};

export function PriorityBadge({ priority }: { priority: IncidentPriority }) {
  const cfg = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.Low;
  const colorCfg = BADGE_COLORS[cfg.color];
  return (
    <View style={[styles.badge, { backgroundColor: colorCfg.bg }]}>
      <Text style={[styles.badgeText, { color: colorCfg.text }]}>{cfg.label}</Text>
    </View>
  );
}

// ─── Category badge ───────────────────────────────────────────────────────────

export function CategoryBadge({ category }: { category: IncidentCategory }) {
  const colorCfg = BADGE_COLORS.grey;
  return (
    <View style={[styles.badge, { backgroundColor: colorCfg.bg }]}>
      <Text style={[styles.badgeText, { color: colorCfg.text }]}>{category}</Text>
    </View>
  );
}

// ─── Overdue indicator ────────────────────────────────────────────────────────

export function OverdueBadge() {
  const colorCfg = BADGE_COLORS.amber;
  return (
    <View style={[styles.badge, { backgroundColor: colorCfg.bg }]}>
      <Text style={[styles.badgeText, { color: colorCfg.text }]}>Past due</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  badge: {
    height: 20,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.label,
    fontSize: 10,
    letterSpacing: 0.3,
  },
});
