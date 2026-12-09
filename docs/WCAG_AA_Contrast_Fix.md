# WCAG AA Contrast Improvements

## Problem

Secondary text using `neutralMuted` and `neutralSubtle` had insufficient contrast against dark backgrounds, failing WCAG AA requirements:

- **neutralMuted**: 2.31:1 (requires 4.5:1)
- **neutralSubtle**: 1.56:1 (requires 4.5:1)

This affected readability of:
- Timestamps ("Updated 12h ago", "Next in 15h 35m")
- Metadata labels ("recorded", "touched")
- Calendar elements (weekday labels, date numbers)
- Category labels ("Milestone / Event", "Instant Channels")
- Subtitles and helper text throughout the app

## Solution

Replaced low-opacity gold overlays with solid WCAG AA-compliant warm neutral colors that maintain the app's aesthetic while ensuring readability.

### Color Changes

#### Dark Palettes (botanical & gold)
| Token | Before | After | Contrast | Purpose |
|-------|--------|-------|----------|---------|
| `neutralMuted` | `rgba(139,111,58,0.64)` | `#B8A67D` | 7.85:1 ✓ | Body text, descriptions |
| `neutralSubtle` | `rgba(139,111,58,0.38)` | `#A39477` | 6.30:1 ✓ | Meta text, timestamps |

#### Light Palettes (botanical & gold)
| Token | Before | After | Contrast | Purpose |
|-------|--------|-------|----------|---------|
| `neutralMuted` | `rgba(107,86,44,0.64)` | `#6B562C` | 6.62:1 ✓ | Body text (same as primary) |
| `neutralSubtle` | `rgba(107,86,44,0.42)` | `#826D3D` | 4.71:1 ✓ | Meta text |

### Semantic Usage

- **`neutral`** (`#8B6F3A`/`#6B562C`) — Gold accent for headings, icons, CTAs
- **`neutralMuted`** — Body text, descriptions, subtitles
- **`neutralSubtle`** — Timestamps, metadata, secondary labels

## Impact

All secondary text now meets WCAG AA Level (4.5:1 minimum):
- ✓ Timestamps and relative time labels are readable
- ✓ Activity metadata clearly visible
- ✓ Calendar elements have sufficient contrast
- ✓ Category labels and helper text meet standards
- ✓ Maintains visual hierarchy (gold for accents, warm neutrals for content)

## Testing

Contrast ratios verified using WCAG 2.1 relative luminance formula against all background colors:
- Dark botanical: `#0A140F`
- Dark gold: `#0D120E`
- Light botanical: `#FAF8F5`
- Light gold: `#FBF6EC`

All combinations pass 4.5:1 for normal text. Note that full WCAG compliance requires manual testing with assistive technologies and expert accessibility review.

## Files Modified

- `src/theme/colors.ts` — Updated `Palette` type comments and all four palette definitions
