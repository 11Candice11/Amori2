# Helpdesk UI System — Design Specification

## Overview

Complete refinement of the helpdesk UI following a systematic design approach: unified button variants, consistent badge styling, row-based lists, subtle shadows, and calm language throughout.

---

## 1. Button System

**File:** `src/shared/components/buttons/Button.tsx`

### Three Variants

#### Primary (Filled Gold)
- **Background:** `colors.ctaBackground` (gold)
- **Text:** `colors.ctaText` (dark on gold)
- **Border:** None
- **Shadow:** None (flat design, no beveled edges)
- **Use:** Main action on each screen

#### Secondary (Outlined)
- **Background:** Transparent
- **Text:** `colors.gold`
- **Border:** 1px gold (`colors.gold`)
- **Shadow:** None
- **Use:** Important but not primary actions

#### Ghost (Text-only)
- **Background:** Transparent
- **Text:** `colors.neutral`
- **Border:** None
- **Shadow:** None
- **Use:** Tertiary actions, destructive actions (like "Reopen")

### Sizes
- **Small:** `paddingVertical: 8px`, `fontSize: 13px`
- **Medium:** `paddingVertical: 11px`, `fontSize: 14px`
- **Large:** `paddingVertical: 14px`, `fontSize: 15px`

### Props
```typescript
<Button
  title="Action text"          // sentence case
  variant="primary"             // primary | secondary | ghost
  size="medium"                 // small | medium | large
  onPress={() => {}}
  loading={false}
  disabled={false}
  fullWidth={false}
  icon={<SomeIcon />}          // optional
  style={{}}                    // optional additional styles
/>
```

### Key Improvements
- Removed 3D beveled border effects that clashed with flat cards
- Clean, modern flat design
- Consistent with rest of app's card/panel styling

---

## 2. Badge/Chip System

**File:** `src/features/incidents/components/IncidentBadges.tsx`

### Unified Specifications
- **Height:** 20px (fixed)
- **Corner radius:** 10px (perfect semicircle on ends)
- **Text size:** 10px
- **Letter spacing:** 0.3
- **Padding horizontal:** 8px
- **Typography:** Sentence case (not uppercase)

### Limited Color Palette

Three muted tones only:

#### Teal (`#5A9999`)
```typescript
{ bg: 'rgba(90,153,153,0.12)', text: '#5A9999' }
```
- Assigned
- Investigating
- Resolved
- Low priority

#### Amber (`#A48344`)
```typescript
{ bg: 'rgba(164,131,68,0.12)', text: '#A48344' }
```
- New
- Awaiting
- Medium / High priority
- Past due

#### Grey (`#8A8A78`)
```typescript
{ bg: 'rgba(139,139,120,0.12)', text: '#8A8A78' }
```
- Closed
- Needs attention (was "Critical")
- Category labels

### Status Labels (sentence case)
| Status | Label | Color |
|--------|-------|-------|
| Open | New | Amber |
| Assigned | Assigned | Teal |
| Investigating | Investigating | Teal |
| AwaitingResponse | Awaiting | Amber |
| Resolved | Resolved | Teal |
| Closed | Closed | Grey |
| Reopened | Reopened | Amber |

### Priority Labels
| Priority | Label | Color |
|----------|-------|-------|
| Low | Low | Teal |
| Medium | Medium | Amber |
| High | High | Amber |
| Critical | Needs attention | Grey |

### Design Rationale
- **System over rainbow:** Limited palette makes badges read as a cohesive system
- **Muted tones:** Appropriate for sensitive relationship context
- **No decoration:** Removed dots, check marks, and other visual noise
- **Consistent size:** Same height/radius/text across all types

---

## 3. List Layout System

### Row-Based Lists

**File:** `src/features/incidents/components/IncidentRow.tsx`

**Structure:**
```
┌────────────────────────────────────────┐
│ #ABCD1234          Status  10m ago     │
│ Ticket title text                      │
└────────────────────────────────────────┘
  ─────────────────────────── (divider)
```

**Left side:**
- ID: 10px, muted, label style
- Title: 14px, semibold, one line with ellipsis

**Right side:**
- Status badge (20px height)
- Relative date: 10px, muted

**Divider:** Hairline border between items

**When to use:**
- Main ticket lists (HelpDeskScreen)
- Search results
- History/archive views
- Any scannable list of incidents

### Card-Based Panels

**File:** `src/features/incidents/components/IncidentCard.tsx`

**Enhanced styling:**
```typescript
{
  backgroundColor: 'rgba(6,18,10,0.75)',
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(139,111,58,0.08)',  // low opacity
  padding: 11,
  // Subtle shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.12,
  shadowRadius: 4,
  elevation: 2,
}
```

**When to use:**
- Featured content (SLA summary, daily gift)
- Detail screen header
- Dashboard highlights
- Any content that needs visual elevation

### Design Principle
**Rows for lists, cards for featured content.**

---

## 4. Screen Implementation

### HelpDeskScreen

**Changes:**
1. Uses `<IncidentRow>` for list items (was IncidentCard)
2. Button: `<Button title="New ticket" variant="primary" size="small" />`
3. Stat tiles remain cards (featured content)
4. Tab labels: sentence case with icons

**Layout:**
```
Header: "Care tickets" | [New ticket button]
─────────────────────────────────────────
Tabs: 📊 Overview  📂 Open  ✓ Resolved  ⏰ Past due  🔒 Closed
─────────────────────────────────────────
Stats: [Open] [Resolved] [Past due] [Total]  (cards, tappable)
─────────────────────────────────────────
List:
  Row
  ─────
  Row
  ─────
  Row
```

### IncidentDetailScreen

**Changes:**
1. Header: "Ticket detail" (removed duplicate ID from subtitle)
2. All action buttons use new Button component:
   - Primary variant for main action
   - Secondary for important alternatives
   - Ghost for tertiary/destructive actions
3. Sentence case button labels:
   - "Assign to me" (was "Assign to Me")
   - "Start investigation" (was "Start Investigation")
   - "Add response", "Add note"
   - "Write review", "Lessons learned"

**Button Distribution Examples:**

**Open status:**
- Primary: "Assign to me"
- Secondary: "Assign to partner"

**Investigating status:**
- Primary: "Add response"
- Secondary: "Add note"
- Ghost: "Mark awaiting response", "Reassign to partner"
- Primary (at end): "Resolve incident"

**Resolved status:**
- Primary: "Close incident"
- Secondary: "Write review"
- Ghost: "Reopen"

---

## 5. Language Refinements

### Throughout All Files

#### Terminology Changes
| Old | New | Rationale |
|-----|-----|-----------|
| Overdue | Past due | Less blaming, gentler tone |
| Critical | Needs attention | Less alarming for relationship context |
| + New | New ticket | Full sentence, clearer |
| Ticket Detail | Ticket detail | Sentence case consistency |

#### Case Convention
- **Headers:** Sentence case ("Ticket detail", "Care tickets")
- **Button labels:** Sentence case ("Assign to me", "Write review")
- **Tab labels:** Sentence case ("Overview", "Past due")
- **Badge labels:** Sentence case ("Assigned", "Awaiting")

#### Tone
- Plain, calm wording appropriate for relationship app
- Avoid technical jargon where possible
- Use gentler alternatives for potentially stressful terms

---

## 6. Visual Specifications

### Cards and Panels

**Border:**
- Width: 1px
- Color: `rgba(139,111,58,0.08)` (8% opacity gold)
- Rationale: Low opacity adds subtle definition without heavy outlines

**Shadow (for elevated cards only):**
```typescript
{
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.12,
  shadowRadius: 4,
  elevation: 2,  // Android
}
```
- Subtle depth without excessive drama
- Consistent with modern flat design principles

**Background:**
- Cards: `rgba(6,18,10,0.75)` (75% emerald panel)
- Main background: `colors.emeraldDeep` scrim over mood image

### Typography Scale

**Within incident components:**
- **Titles:** 16px semibold (cards), 14px semibold (rows)
- **IDs:** 10px label style, muted
- **Meta text:** 10px, muted (dates, assignee)
- **Badge text:** 10px, 0.3 letter-spacing
- **Button text:** 13px (small), 14px (medium), 15px (large)

---

## 7. Files Modified

### New Files Created
1. `src/shared/components/buttons/Button.tsx` — Unified button system
2. `src/features/incidents/components/IncidentRow.tsx` — Row-based list item
3. `docs/helpdesk-ui-system.md` — This specification

### Files Modified
1. `src/features/incidents/components/IncidentBadges.tsx`
   - Unified size/radius/text
   - Limited to 3 muted colors
   - Sentence case labels
   
2. `src/features/incidents/components/IncidentCard.tsx`
   - Subtle shadow added
   - Low-opacity border
   - Reduced padding (11px)
   
3. `src/features/incidents/screens/HelpDeskScreen.tsx`
   - Uses IncidentRow for lists
   - New Button component
   - Sentence case throughout
   
4. `src/features/incidents/screens/IncidentDetailScreen.tsx`
   - New Button component for all actions
   - Simplified header (no duplicate ID)
   - Sentence case button labels
   - Three-tier button hierarchy (primary/secondary/ghost)

---

## 8. Design Principles Applied

### 1. Consistency
- Same height, corner radius, text size for all badges
- Identical button variants across all screens
- Uniform header structure

### 2. Restraint
- Limited to 2-3 muted tones instead of rainbow
- Subtle shadows (12% opacity) instead of heavy effects
- Minimal decoration (no dots, icons, check marks on badges)

### 3. Hierarchy
- **One filled gold primary** per screen section
- **One outlined secondary** for important alternatives
- **Text-only ghost** for tertiary/destructive actions
- **Cards for featured content, rows for lists**

### 4. Depth
- Subtle shadows on elevated content
- Low-opacity borders for definition
- No beveled 3D effects that clash with flat design

### 5. Clarity
- Sentence case throughout
- Calm, plain wording
- Gentler terms appropriate for relationship context
- No excessive punctuation or decoration

### 6. Flatness
- Removed beveled "ruby diamond" button
- Clean, modern flat design
- Consistent with card/panel styling

---

## 9. Usage Guidelines

### Button Selection

**Primary (filled gold):**
- Use for the one main action in each context
- Examples: "New ticket", "Save", "Submit", "Assign to me"
- Limit to 1-2 per screen section

**Secondary (outlined):**
- Use for important alternatives to primary action
- Examples: "Assign to partner", "Add note", "Write review"
- Can have multiple per section

**Ghost (text-only):**
- Use for tertiary actions, navigation, or destructive actions
- Examples: "Reopen", "Cancel", "Skip", "Reassign"
- Lower visual weight appropriate for less common actions

### Badge Colors

**Teal:** Positive/active states (Assigned, Investigating, Resolved, Low)
**Amber:** Attention states (New, Awaiting, Medium/High, Past due)
**Grey:** Closed/neutral states (Closed, Needs attention, Categories)

### List vs Card

**Use rows when:**
- Displaying multiple items for scanning/selection
- Order matters (chronological, priority-sorted)
- Space efficiency is important
- User needs to compare items

**Use cards when:**
- Highlighting featured/important content
- Displaying rich detail (SLA, daily gift)
- Drawing attention to specific item
- Content needs visual elevation

---

## 10. Testing Checklist

- [ ] All buttons render with correct variant styling
- [ ] All badges have uniform 20px height and 10px radius
- [ ] Badge colors limited to teal/amber/grey palette
- [ ] Row dividers show between list items
- [ ] Card shadows render subtly (not heavy)
- [ ] All text uses sentence case
- [ ] "Past due" replaces "Overdue" everywhere
- [ ] "Needs attention" replaces "Critical" everywhere
- [ ] Header heights identical across screens
- [ ] No type errors introduced
- [ ] Buttons work in loading/disabled states

---

## 11. Future Enhancements

### Not Yet Implemented
1. **Input forms:** Apply consistent pattern (labels above inputs, primary action at bottom)
   - LogIncidentScreen
   - AddNoteScreen
   - AddResponseScreen
   - ResolveIncidentScreen
   
2. **Other list screens:** Apply row-based layout
   - IncidentListScreen (full list view)
   
3. **System-wide:** Extend button/badge system to other features
   - Chat screens
   - Timeline/memories
   - Together features

### Recommended Next Steps
1. Update form screens with label-above-input pattern
2. Apply row layout to IncidentListScreen
3. Consider extending badge system to other features (chat status, memory tags, etc.)
4. Create Storybook/documentation for button and badge components

---

## Conclusion

This systematic refinement creates a cohesive, calm, and modern UI appropriate for a relationship app. The limited palette, consistent sizing, flat design, and gentle language work together to reduce visual noise and create a tool that feels supportive rather than alarming.

**Core achievement:** The helpdesk now reads as a unified system rather than a collection of disparate components.
