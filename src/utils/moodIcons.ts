/**
 * Mood icon helper — maps mood quadrants to their corresponding icon assets.
 */
import type { ImageSourcePropType } from 'react-native';
import type { MoodQuadrant } from '../features/mood/types/mood.types';
import { quadrantFromCheckIn } from '../features/mood/types/mood.types';

/** Mood icon assets keyed by quadrant. */
export const MOOD_ICON_SOURCES = {
  HIGH_PLEASANT: require('../../images/icons/mood_high_pleasant.png'),
  LOW_PLEASANT: require('../../images/icons/mood_low_pleasant.png'),
  HIGH_UNPLEASANT: require('../../images/icons/mood_high_unpleasant.png'),
  LOW_UNPLEASANT: require('../../images/icons/mood_low_unpleasant.png'),
} satisfies Record<MoodQuadrant, ImageSourcePropType>;

/** Fallback icon when no mood is available. */
export const MOOD_ICON_DEFAULT = require('../../images/icons/mood.png');

/**
 * Get the appropriate mood icon source for a given mood check-in.
 * Returns the quadrant-specific icon, or a default icon if the quadrant
 * cannot be determined.
 */
export function getMoodIconSource(mood: {
  mood: string;
  feelings: string | null;
} | null): ImageSourcePropType {
  if (!mood) return MOOD_ICON_DEFAULT;

  const quadrant = quadrantFromCheckIn(mood.feelings, mood.mood);
  if (!quadrant) return MOOD_ICON_DEFAULT;

  return MOOD_ICON_SOURCES[quadrant];
}
