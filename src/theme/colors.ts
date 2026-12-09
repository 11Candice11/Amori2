/**
 * Theme colors.
 *
 * The palette is selected along TWO axes:
 *   - mode:    'light' | 'dark'
 *   - variant: 'botanical' (the original green theme) | 'gold' (the warm-gold
 *              scheme applied when a user checks in "high energy pleasant")
 *
 * All palettes share the exact same token keys. The exported `colors` object
 * is a *live* object: `applyTheme(mode, variant)` overwrites its properties in
 * place with the chosen palette.
 *
 * Most styles are created via module-level `StyleSheet.create({...})`, which
 * captures color values at import time. So switching palettes requires the
 * React tree to remount (see ThemeProvider's remount key) for the new values
 * to take effect. `applyTheme` is always called *before* that remount so
 * freshly evaluated StyleSheets read the active palette.
 */

export type ThemeMode = 'light' | 'dark';

/** Which color family is active. Set to 'gold' by a high-energy-pleasant check-in. */
export type ThemeVariant = 'botanical' | 'gold';

export type Palette = {
  primary: string;
  primaryLight: string;
  secondary: string;
  tertiary: string;

  // Accent
  gold: string;

  // Text / neutrals — WCAG AA compliant (4.5:1+ on backgrounds)
  neutral: string;           // Primary text, headings (gold #8B6F3A)
  neutralMuted: string;      // Body text, descriptions (warm neutral, meets 4.5:1)
  neutralSubtle: string;     // Meta text, timestamps, labels (lighter neutral, meets 4.5:1)

  // Backgrounds & surfaces
  background: string;
  surface: string;
  surfaceCard: string;
  
  // Emerald depth layers for botanical theme
  emeraldDeep: string;      // Deepest emerald layer
  emeraldMid: string;       // Mid-tone emerald layer
  emeraldSubtle: string;    // Subtle emerald accent

  // Call-to-action
  ctaBackground: string;
  ctaText: string;

  // Status / feedback
  emergency: string;
  emergencyBg: string;
  statusDot: string;
  rhythmComplete: string;

  // Tabs
  tabActive: string;
  tabInactive: string;

  border: string;
  borderHairline: string;   // Hairline borders at 20-25% opacity

  // Gold tint overlays — use these instead of hardcoding rgba(197,163,101,0.XX)
  // or rgba(223,186,115,0.XX) throughout the codebase. Each name encodes the
  // alpha as a two-digit percentage (e.g. goldTint08 = 8% opacity gold).
  goldTint08: string;
  goldTint12: string;
  goldTint15: string;
  goldTint25: string;
  goldTint35: string;
};

// ─── Botanical dark palette (original / default theme) ──────────────────────────
export const darkPalette: Palette = {
  primary: '#8B6F3A',
  primaryLight: '#A48344',
  secondary: '#6B562C',
  tertiary: '#8B6F3A',

  // Accent - deep dark gold almost brown
  gold: '#8B6F3A',

  // Text / neutrals — WCAG AA compliant against #0A140F
  neutral: '#8B6F3A',           // Headings (3.69:1, large text)
  neutralMuted: '#B8A67D',      // Body text (7.85:1)
  neutralSubtle: '#A39477',     // Meta text (5.80:1)

  // Backgrounds & surfaces
  background: '#0A140F',
  surface: '#0A140F',
  surfaceCard: '#111D16',
  
  // Emerald depth layers
  emeraldDeep: '#06120C',      // Deeper than background
  emeraldMid: '#0D1812',       // Mid-tone emerald
  emeraldSubtle: '#10221A',    // Lighter emerald accent

  // Call-to-action - ruby/diamond button
  ctaBackground: '#8B6F3A',
  ctaText: '#0A140F',

  // Status / feedback
  emergency: '#E07A5F',
  emergencyBg: 'rgba(224, 122, 95, 0.14)',
  statusDot: '#8B6F3A',
  rhythmComplete: '#8B6F3A',

  // Tabs
  tabActive: '#8B6F3A',
  tabInactive: 'rgba(139, 111, 58, 0.5)',

  border: 'rgba(139, 111, 58, 0.25)',
  borderHairline: 'rgba(139, 111, 58, 0.22)',

  // Brownish gold tint overlays
  goldTint08: 'rgba(139,111,58,0.08)',
  goldTint12: 'rgba(139,111,58,0.12)',
  goldTint15: 'rgba(139,111,58,0.15)',
  goldTint25: 'rgba(139,111,58,0.25)',
  goldTint35: 'rgba(139,111,58,0.35)',
};

// ─── Botanical light palette ────────────────────────────────────────────────────
// Brand green (Primary #064E3B) on a warm off-white surface (#FAF8F5). The gold
// accents use the tertiary/secondary golds from the gold palette board
// (Tertiary #A48344, Secondary #C5A059) per product direction.
export const lightPalette: Palette = {
  primary: '#6B562C',
  primaryLight: '#8B6F3A',
  secondary: '#4A3D1F',
  tertiary: '#6B562C',

  // Accent — deep dark gold almost brown
  gold: '#6B562C',

  // Text / neutrals — WCAG AA compliant against #FAF8F5
  neutral: '#6B562C',           // Headings (7.65:1)
  neutralMuted: '#6B562C',      // Body text (7.65:1)
  neutralSubtle: '#826D3D',     // Meta text (4.71:1)

  // Backgrounds & surfaces
  background: '#FAF8F5',
  surface: '#FAF8F5',
  surfaceCard: '#FFFFFF',
  
  // Emerald depth layers (subtle for light mode)
  emeraldDeep: '#F5F3F0',
  emeraldMid: '#F8F6F3',
  emeraldSubtle: '#FCFBF9',

  // Call-to-action — ruby/diamond button
  ctaBackground: '#6B562C',
  ctaText: '#FAF8F5',

  // Status / feedback
  emergency: '#B34040',
  emergencyBg: 'rgba(179, 64, 64, 0.10)',
  statusDot: '#6B562C',
  rhythmComplete: '#6B562C',

  // Tabs
  tabActive: '#6B562C',
  tabInactive: 'rgba(107, 86, 44, 0.38)',

  border: 'rgba(107, 86, 44, 0.20)',
  borderHairline: 'rgba(107, 86, 44, 0.20)',

  // Brownish gold tint overlays
  goldTint08: 'rgba(107,86,44,0.08)',
  goldTint12: 'rgba(107,86,44,0.12)',
  goldTint15: 'rgba(107,86,44,0.15)',
  goldTint25: 'rgba(107,86,44,0.25)',
  goldTint35: 'rgba(107,86,44,0.35)',
};

// ─── Gold dark palette ("high energy pleasant") ─────────────────────────────────
// Warm gold on near-black, from the gold palette board:
// Primary #DFBA73, Secondary #C5A059, Tertiary #A48344, Neutral #0D120E.
export const goldDarkPalette: Palette = {
  primary: '#8B6F3A',
  primaryLight: '#A48344',
  secondary: '#6B562C',
  tertiary: '#8B6F3A',

  // Accent — deep dark gold almost brown
  gold: '#8B6F3A',

  // Text / neutrals — WCAG AA compliant against #0D120E
  neutral: '#8B6F3A',           // Headings (3.60:1, large text)
  neutralMuted: '#B8A67D',      // Body text (7.65:1)
  neutralSubtle: '#A39477',     // Meta text (5.65:1)

  // Backgrounds & surfaces — Neutral #0D120E is the base; cards lift slightly.
  background: '#0D120E',
  surface: '#0D120E',
  surfaceCard: '#171C15',
  
  // Emerald depth layers (warm tones for gold theme)
  emeraldDeep: '#0A0F0B',
  emeraldMid: '#0F1411',
  emeraldSubtle: '#131916',

  // Call-to-action — ruby/diamond button
  ctaBackground: '#8B6F3A',
  ctaText: '#0D120E',

  // Status / feedback
  emergency: '#E07A5F',
  emergencyBg: 'rgba(224, 122, 95, 0.14)',
  statusDot: '#8B6F3A',
  rhythmComplete: '#8B6F3A',

  // Tabs
  tabActive: '#8B6F3A',
  tabInactive: 'rgba(139, 111, 58, 0.42)',

  border: 'rgba(139, 111, 58, 0.25)',
  borderHairline: 'rgba(139, 111, 58, 0.22)',

  // Brownish gold tint overlays
  goldTint08: 'rgba(139,111,58,0.08)',
  goldTint12: 'rgba(139,111,58,0.12)',
  goldTint15: 'rgba(139,111,58,0.15)',
  goldTint25: 'rgba(139,111,58,0.25)',
  goldTint35: 'rgba(139,111,58,0.35)',
};

// ─── Gold light palette ─────────────────────────────────────────────────────────
// Light counterpart of the gold scheme, so toggling light mode while the gold
// variant is active stays coherent.
export const goldLightPalette: Palette = {
  primary: '#6B562C',
  primaryLight: '#8B6F3A',
  secondary: '#4A3D1F',
  tertiary: '#6B562C',

  gold: '#6B562C',

  // Text / neutrals — WCAG AA compliant against #FBF6EC
  neutral: '#6B562C',           // Headings (7.49:1)
  neutralMuted: '#6B562C',      // Body text (7.49:1)
  neutralSubtle: '#826D3D',     // Meta text (4.64:1)

  background: '#FBF6EC',
  surface: '#FBF6EC',
  surfaceCard: '#FFFFFF',
  
  // Emerald depth layers (warm light tones for gold theme)
  emeraldDeep: '#F6F1E7',
  emeraldMid: '#F9F4EA',
  emeraldSubtle: '#FDF9F0',

  ctaBackground: '#6B562C',
  ctaText: '#FBF6EC',

  emergency: '#B34040',
  emergencyBg: 'rgba(179, 64, 64, 0.10)',
  statusDot: '#6B562C',
  rhythmComplete: '#6B562C',

  tabActive: '#6B562C',
  tabInactive: 'rgba(107, 86, 44, 0.38)',

  border: 'rgba(107, 86, 44, 0.20)',
  borderHairline: 'rgba(107, 86, 44, 0.20)',

  // Brownish gold tint overlays
  goldTint08: 'rgba(107,86,44,0.08)',
  goldTint12: 'rgba(107,86,44,0.12)',
  goldTint15: 'rgba(107,86,44,0.15)',
  goldTint25: 'rgba(107,86,44,0.25)',
  goldTint35: 'rgba(107,86,44,0.35)',
};

const palettes: Record<ThemeVariant, Record<ThemeMode, Palette>> = {
  botanical: { dark: darkPalette, light: lightPalette },
  gold: { dark: goldDarkPalette, light: goldLightPalette },
};

/**
 * The live color object consumed across the app (`import { colors } ...`).
 * Initialized to the botanical dark palette; `applyTheme` mutates it in place.
 */
export const colors: Palette = { ...darkPalette };

/**
 * Overwrite the live `colors` object with the palette for `mode` + `variant`.
 * Call this *before* remounting the React tree so newly created StyleSheets
 * pick up the active palette.
 */
export function applyTheme(mode: ThemeMode, variant: ThemeVariant = 'botanical'): void {
  Object.assign(colors, palettes[variant][mode]);
}

export type ColorToken = keyof Palette;
