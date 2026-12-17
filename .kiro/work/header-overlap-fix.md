# Header Overlap Fix

## Issue
The hero section at the top of the dashboard was overlapping with the notification bell and level icon (avatar ring) in the top bar. The hero's background elements (glow and scrim) were extending too far upward, covering the interactive UI elements.

## Root Cause
In `SanctuaryDashboard.tsx`, the hero container had:
- No top margin to separate it from the top bar
- `heroGlow` positioned at `top: -60` (extending way above the container)
- `heroScrim` positioned at `top: -spacing.lg * 2` (extending above the container)

## Solution
Adjusted the hero container and its background elements in `/Users/candiceyeatman/PrivateGit/Amori/src/features/home/components/SanctuaryDashboard.tsx`:

1. Added `marginTop: spacing.md` to `heroContainer` to push it down away from the top bar
2. Changed `heroGlow` from `top: -60` to `top: -20` (less aggressive upward extension)
3. Changed `heroScrim` from `top: -spacing.lg * 2` to `top: 0` (no longer extends above the container)

This ensures:
- The notification bell and avatar remain fully clickable
- The hero greeting maintains its visual impact with the glow effect
- The spacing is consistent and respects the top bar layout
- All interactive elements in the header are properly accessible

## Screens Checked
- ✅ Dashboard (HomeScreen) - Fixed
- ✅ Check-in screens - No hero overlap issue (uses different layout)
- ✅ Together tab - Uses TogetherHeader with contained image, no overlap
- ✅ Other tabs - Different layouts, no hero sections with this pattern

## Testing
Run the app and verify:
1. Dashboard loads without hero overlapping notification bell or level icon
2. Both notification bell and avatar ring are fully tappable
3. Hero greeting is still visually prominent with emerald glow effect
4. Layout is consistent on different screen sizes
