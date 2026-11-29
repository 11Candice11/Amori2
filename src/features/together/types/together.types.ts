/**
 * Together feature types — mirror the backend C# DTOs exactly.
 * Do not invent fields here; they must match the API responses.
 *
 * Sources:
 *   Calendar        → backend/Amori.Api/Features/Calendar/DTOs
 *   ImportantDates  → backend/Amori.Api/Features/ImportantDates/DTOs
 *   BucketList      → backend/Amori.Api/Features/BucketList/DTOs
 *   Wishlist        → backend/Amori.Api/Features/Wishlist/DTOs
 *
 * C# `DateOnly` serializes as "YYYY-MM-DD", `DateTime` as ISO 8601,
 * integer enums as their numeric value.
 */

// ─── Calendar ─────────────────────────────────────────────────────────────────

/**
 * Backend CalendarRecurrence. The API serializes enums as their string names,
 * so responses carry the name (e.g. "Weekly"); on write the API accepts either
 * the name or the numeric value.
 */
export type CalendarRecurrence = 'None' | 'Weekly' | 'Monthly' | 'Yearly'; // 0 | 1 | 2 | 3

export const CALENDAR_RECURRENCE_VALUES: Record<CalendarRecurrence, number> = {
  None: 0,
  Weekly: 1,
  Monthly: 2,
  Yearly: 3,
};

/** The options in display order for the repeat picker. */
export const CALENDAR_RECURRENCE_ORDER: CalendarRecurrence[] = [
  'None',
  'Weekly',
  'Monthly',
  'Yearly',
];

/** Human-friendly labels for the repeat picker and event cards. */
export const CALENDAR_RECURRENCE_LABELS: Record<CalendarRecurrence, string> = {
  None: 'Does not repeat',
  Weekly: 'Weekly',
  Monthly: 'Monthly',
  Yearly: 'Yearly',
};

/**
 * Decode a `recurrence` value from an API response. Accepts the enum name (the
 * common case), its integer, or a numeric string; falls back to None.
 */
export function decodeCalendarRecurrence(value: number | string): CalendarRecurrence {
  if (typeof value === 'number') {
    return CALENDAR_RECURRENCE_ORDER.find((r) => CALENDAR_RECURRENCE_VALUES[r] === value) ?? 'None';
  }
  if (value in CALENDAR_RECURRENCE_VALUES) return value as CalendarRecurrence;
  const asNum = Number(value);
  if (!Number.isNaN(asNum)) {
    return CALENDAR_RECURRENCE_ORDER.find((r) => CALENDAR_RECURRENCE_VALUES[r] === asNum) ?? 'None';
  }
  return 'None';
}

export interface CalendarEventResponse {
  id: string;
  relationshipId: string;
  createdByUserId: string;
  createdByName: string;
  title: string;
  description: string | null;
  /** "YYYY-MM-DD" */
  eventDate: string;
  /** "HH:mm:ss" */
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  reminderEnabled: boolean;
  reminderMinutesBefore: number | null;
  isCompleted: boolean;
  completedAt: string | null;
  isShared: boolean;
  /** Serialized as the string enum name (e.g. "Weekly"). Decode with decodeCalendarRecurrence. */
  recurrence: number | string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateCalendarEventRequest {
  title: string;
  description?: string | null;
  /** "YYYY-MM-DD" */
  eventDate: string;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  reminderEnabled?: boolean;
  reminderMinutesBefore?: number | null;
  isShared?: boolean;
  /** Integer enum value or name (see CALENDAR_RECURRENCE_VALUES). */
  recurrence?: number;
}

export interface UpdateCalendarEventRequest {
  title?: string | null;
  description?: string | null;
  /** "YYYY-MM-DD" */
  eventDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  reminderEnabled?: boolean | null;
  reminderMinutesBefore?: number | null;
  isShared?: boolean | null;
  recurrence?: number | null;
}

// ─── Important dates ────────────────────────────────────────────────────────

export interface ImportantDateResponse {
  id: string;
  relationshipId: string;
  createdByUserId: string;
  createdByName: string;
  name: string;
  /** "YYYY-MM-DD" */
  date: string;
  isRecurring: boolean;
  reminderEnabled: boolean;
  reminderDaysBefore: number | null;
  notes: string | null;
  imageKey: string | null;
  /** Server-computed countdown to the next occurrence. */
  daysUntilNext: number | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateImportantDateRequest {
  name: string;
  /** "YYYY-MM-DD" */
  date: string;
  isRecurring?: boolean;
  reminderEnabled?: boolean;
  reminderDaysBefore?: number | null;
  notes?: string | null;
  imageKey?: string | null;
}

export interface UpdateImportantDateRequest {
  name?: string | null;
  /** "YYYY-MM-DD" */
  date?: string | null;
  isRecurring?: boolean | null;
  reminderEnabled?: boolean | null;
  reminderDaysBefore?: number | null;
  notes?: string | null;
  imageKey?: string | null;
}

// ─── Bucket list ──────────────────────────────────────────────────────────────

/**
 * Backend BucketListCategory. The API serializes enums as their string names
 * (JsonStringEnumConverter is registered globally), so responses carry the
 * name, e.g. "ToDoList". On write the API accepts either the name or the
 * numeric value.
 */
export type BucketListCategory =
  | 'Travel'    // 1
  | 'Adventure' // 2
  | 'Food'      // 3
  | 'Romantic'  // 4
  | 'Personal'  // 5
  | 'Fun'       // 6
  | 'ToDoList'; // 7

export const BUCKET_LIST_CATEGORY_VALUES: Record<BucketListCategory, number> = {
  Travel: 1,
  Adventure: 2,
  Food: 3,
  Romantic: 4,
  Personal: 5,
  Fun: 6,
  ToDoList: 7,
};

export interface BucketListItemResponse {
  id: string;
  relationshipId: string;
  addedByUserId: string;
  addedByName: string;
  title: string;
  description: string | null;
  location: string | null;
  /** Serialized as the string enum name, e.g. "ToDoList". */
  category: BucketListCategory;
  /** "YYYY-MM-DD" */
  targetDate: string | null;
  notes: string | null;
  isFavorite: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateBucketListItemRequest {
  title: string;
  description?: string | null;
  location?: string | null;
  category: number;
  targetDate?: string | null;
  notes?: string | null;
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────

/** Backend WishlistPriority (integer enum). */
export type WishlistPriority = 'Low' | 'Medium' | 'High'; // 1 | 2 | 3

export const WISHLIST_PRIORITY_VALUES: Record<WishlistPriority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

export interface WishlistItemResponse {
  id: string;
  relationshipId: string;
  addedByUserId: string;
  addedByName: string;
  name: string;
  description: string | null;
  imageKey: string | null;
  /** Loadable URL resolved from `imageKey`; null when the item has no photo. */
  imageUrl: string | null;
  price: number | null;
  url: string | null;
  /** Serialized as the integer enum value. */
  priority: number;
  notes: string | null;
  /**
   * True once the wish is closed as "fulfilled". Named `isPurchased` for
   * historical reasons; wishes are not always purchases (a date, a trip).
   */
  isPurchased: boolean;
  isFavorite: boolean;
  /** When the wish was marked fulfilled; null while it is open. */
  purchasedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateWishlistItemRequest {
  name: string;
  description?: string | null;
  imageKey?: string | null;
  price?: number | null;
  url?: string | null;
  priority?: number;
  notes?: string | null;
}

export interface UpdateWishlistItemRequest {
  name?: string | null;
  description?: string | null;
  imageKey?: string | null;
  /** null / omitted leaves the price unchanged (see clearPrice). 0 means free. */
  price?: number | null;
  /** true removes the price. */
  clearPrice?: boolean;
  url?: string | null;
  priority?: number;
  notes?: string | null;
  isPurchased?: boolean;
  isFavorite?: boolean;
}

// ─── Date ideas (Date Planner) ────────────────────────────────────────────────
//
// Backed by the dedicated Date Planner API (/api/dates), which stores a richer
// DateIdea entity than the bucket list (category, estimated cost, duration).
// Source: backend/Amori.Api/Features/DatePlanner/DTOs

/** Backend DateCategory (integer enum). */
export type DateCategory =
  | 'Romantic'    // 1
  | 'AtHome'      // 2
  | 'GoingOut'    // 3
  | 'Adventure'   // 4
  | 'Food'        // 5
  | 'CheapOrFree' // 6
  | 'Weekend'     // 7
  | 'Holiday';    // 8

export const DATE_CATEGORY_VALUES: Record<DateCategory, number> = {
  Romantic: 1,
  AtHome: 2,
  GoingOut: 3,
  Adventure: 4,
  Food: 5,
  CheapOrFree: 6,
  Weekend: 7,
  Holiday: 8,
};

/** Numeric → label, for decoding responses (backend serializes enums as ints). */
export const DATE_CATEGORY_LABELS: Record<number, DateCategory> = {
  1: 'Romantic',
  2: 'AtHome',
  3: 'GoingOut',
  4: 'Adventure',
  5: 'Food',
  6: 'CheapOrFree',
  7: 'Weekend',
  8: 'Holiday',
};

/** Human-friendly category labels for display. */
export const DATE_CATEGORY_DISPLAY: Record<DateCategory, string> = {
  Romantic: 'Romantic',
  AtHome: 'At home',
  GoingOut: 'Going out',
  Adventure: 'Adventure',
  Food: 'Food',
  CheapOrFree: 'Cheap or free',
  Weekend: 'Weekend',
  Holiday: 'Holiday',
};

// ─── Date Planner rich-field enums ────────────────────────────────────────────

export type DateVibeCategory =
  | 'FoodAndSavor'    // 1
  | 'OutdoorsAndWild' // 2
  | 'CozySanctuary'   // 3
  | 'CultureAndArt'   // 4
  | 'Movement'        // 5
  | 'AdventureTrip';  // 6

export const DATE_VIBE_CATEGORY_VALUES: Record<DateVibeCategory, number> = {
  FoodAndSavor: 1,
  OutdoorsAndWild: 2,
  CozySanctuary: 3,
  CultureAndArt: 4,
  Movement: 5,
  AdventureTrip: 6,
};

export const DATE_VIBE_CATEGORY_LABELS: Record<number, DateVibeCategory> = {
  1: 'FoodAndSavor',
  2: 'OutdoorsAndWild',
  3: 'CozySanctuary',
  4: 'CultureAndArt',
  5: 'Movement',
  6: 'AdventureTrip',
};

export const DATE_VIBE_CATEGORY_DISPLAY: Record<DateVibeCategory, string> = {
  FoodAndSavor: 'Food & Savor',
  OutdoorsAndWild: 'Outdoors & Wild',
  CozySanctuary: 'Cozy Sanctuary',
  CultureAndArt: 'Culture & Art',
  Movement: 'Movement',
  AdventureTrip: 'Adventure Trip',
};

/** @deprecated Emojis removed — use DATE_VIBE_CATEGORY_DISPLAY only. */
export const DATE_VIBE_CATEGORY_EMOJI: Record<DateVibeCategory, string> = {
  FoodAndSavor: '',
  OutdoorsAndWild: '',
  CozySanctuary: '',
  CultureAndArt: '',
  Movement: '',
  AdventureTrip: '',
};

export type DateAtmosphere = 'Indoors' | 'Outdoors' | 'Both'; // 1 | 2 | 3

export const DATE_ATMOSPHERE_VALUES: Record<DateAtmosphere, number> = {
  Indoors: 1,
  Outdoors: 2,
  Both: 3,
};

export const DATE_ATMOSPHERE_LABELS: Record<number, DateAtmosphere> = {
  1: 'Indoors',
  2: 'Outdoors',
  3: 'Both',
};

export const DATE_ATMOSPHERE_DISPLAY: Record<DateAtmosphere, string> = {
  Indoors: 'Indoors',
  Outdoors: 'Outdoors',
  Both: 'Both',
};

export type DateConnectionCircle = 'JustUsTwo' | 'GroupFriendly'; // 1 | 2

export const DATE_CONNECTION_CIRCLE_VALUES: Record<DateConnectionCircle, number> = {
  JustUsTwo: 1,
  GroupFriendly: 2,
};

export const DATE_CONNECTION_CIRCLE_LABELS: Record<number, DateConnectionCircle> = {
  1: 'JustUsTwo',
  2: 'GroupFriendly',
};

export const DATE_CONNECTION_CIRCLE_DISPLAY: Record<DateConnectionCircle, string> = {
  JustUsTwo: 'Just Us Two',
  GroupFriendly: 'Group Friendly',
};

export type DateBudgetTier = 'Free' | 'Budget' | 'Standard' | 'Special'; // 1 | 2 | 3 | 4

export const DATE_BUDGET_TIER_VALUES: Record<DateBudgetTier, number> = {
  Free: 1,
  Budget: 2,
  Standard: 3,
  Special: 4,
};

export const DATE_BUDGET_TIER_LABELS: Record<number, DateBudgetTier> = {
  1: 'Free',
  2: 'Budget',
  3: 'Standard',
  4: 'Special',
};

export const DATE_BUDGET_TIER_DISPLAY: Record<DateBudgetTier, string> = {
  Free: 'Free ($)',
  Budget: 'Budget ($$)',
  Standard: 'Standard ($$$)',
  Special: 'Special (Splurge)',
};

export const DATE_BUDGET_TIER_SHORT: Record<DateBudgetTier, string> = {
  Free: '$0',
  Budget: '$',
  Standard: '$$',
  Special: '$$$',
};

export type DateDurationBucket =
  | 'QuickSpark'     // 1
  | 'OneToTwoHours'  // 2
  | 'HalfDay'        // 3
  | 'FullDayEscape'; // 4

export const DATE_DURATION_BUCKET_VALUES: Record<DateDurationBucket, number> = {
  QuickSpark: 1,
  OneToTwoHours: 2,
  HalfDay: 3,
  FullDayEscape: 4,
};

export const DATE_DURATION_BUCKET_LABELS: Record<number, DateDurationBucket> = {
  1: 'QuickSpark',
  2: 'OneToTwoHours',
  3: 'HalfDay',
  4: 'FullDayEscape',
};

export const DATE_DURATION_BUCKET_DISPLAY: Record<DateDurationBucket, string> = {
  QuickSpark: '30m Quick Spark',
  OneToTwoHours: '1–2 Hours',
  HalfDay: 'Half Day (3–4h)',
  FullDayEscape: 'Full Day Escape',
};

export const DATE_DURATION_BUCKET_SHORT: Record<DateDurationBucket, string> = {
  QuickSpark: '~30min',
  OneToTwoHours: '1–2h',
  HalfDay: '3–4h',
  FullDayEscape: 'Full day',
};

export type DateTimeOfDay = 'Morning' | 'Midday' | 'Sunset' | 'Night'; // 1 | 2 | 3 | 4

export const DATE_TIME_OF_DAY_VALUES: Record<DateTimeOfDay, number> = {
  Morning: 1,
  Midday: 2,
  Sunset: 3,
  Night: 4,
};

export const DATE_TIME_OF_DAY_LABELS: Record<number, DateTimeOfDay> = {
  1: 'Morning',
  2: 'Midday',
  3: 'Sunset',
  4: 'Night',
};

export const DATE_TIME_OF_DAY_DISPLAY: Record<DateTimeOfDay, string> = {
  Morning: 'Morning',
  Midday: 'Midday',
  Sunset: 'Sunset',
  Night: 'Night',
};

export type DateTravelDistance =
  | 'StrollWalk'   // 1
  | 'Within15Min'  // 2
  | 'Within30Min'  // 3
  | 'AnyDistance'  // 4
  | 'Home';        // 5

export const DATE_TRAVEL_DISTANCE_VALUES: Record<DateTravelDistance, number> = {
  StrollWalk: 1,
  Within15Min: 2,
  Within30Min: 3,
  AnyDistance: 4,
  Home: 5,
};

export const DATE_TRAVEL_DISTANCE_LABELS: Record<number, DateTravelDistance> = {
  1: 'StrollWalk',
  2: 'Within15Min',
  3: 'Within30Min',
  4: 'AnyDistance',
  5: 'Home',
};

export const DATE_TRAVEL_DISTANCE_DISPLAY: Record<DateTravelDistance, string> = {
  StrollWalk: 'Stroll/Walk',
  Within15Min: 'Within 15min',
  Within30Min: 'Within 30min',
  AnyDistance: 'Any Distance',
  Home: 'Home',
};

// ─── Date Planner interfaces ──────────────────────────────────────────────────

export interface DateIdeaResponse {
  id: string;
  relationshipId: string;
  createdByUserId: string;
  createdByName: string;
  title: string;
  description: string | null;
  imageKey: string | null;
  /** Loadable URL resolved from `imageKey`; null when the idea has no photo. */
  imageUrl: string | null;
  /** An http(s) web page for the idea; null when none. */
  url: string | null;
  /** Serialized as the integer enum value. */
  category: number;
  location: string | null;
  estimatedCost: number | null;
  durationMinutes: number | null;
  notes: string | null;
  isFavorite: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
  // Rich fields (nullable — not all ideas are tagged)
  /** Serialized as integer enum value. */
  vibeCategory: number | null;
  atmosphere: number | null;
  connectionCircle: number | null;
  budgetTier: number | null;
  durationBucket: number | null;
  timeOfDay: number | null;
  travelDistance: number | null;
  isSurpriseMode: boolean;
  syncToBucketList: boolean;
}

export interface CreateDateIdeaRequest {
  title: string;
  description?: string | null;
  imageKey?: string | null;
  url?: string | null;
  category: number;
  location?: string | null;
  estimatedCost?: number | null;
  durationMinutes?: number | null;
  notes?: string | null;
  // Rich fields
  vibeCategory?: number | null;
  atmosphere?: number | null;
  connectionCircle?: number | null;
  budgetTier?: number | null;
  durationBucket?: number | null;
  timeOfDay?: number | null;
  travelDistance?: number | null;
  isSurpriseMode?: boolean;
  syncToBucketList?: boolean;
}

export interface UpdateDateIdeaRequest {
  title?: string | null;
  description?: string | null;
  /** null leaves the photo unchanged; '' removes it. */
  imageKey?: string | null;
  /** null leaves the link unchanged; '' removes it. */
  url?: string | null;
  category?: number;
  /** null leaves the location unchanged; '' removes it. */
  location?: string | null;
  /** null / omitted leaves the cost unchanged (see clearEstimatedCost). 0 means free. */
  estimatedCost?: number | null;
  /** true removes the estimated cost. */
  clearEstimatedCost?: boolean;
  durationMinutes?: number | null;
  notes?: string | null;
  isFavorite?: boolean;
  isCompleted?: boolean;
  // Rich fields
  vibeCategory?: number | null;
  atmosphere?: number | null;
  connectionCircle?: number | null;
  budgetTier?: number | null;
  durationBucket?: number | null;
  timeOfDay?: number | null;
  travelDistance?: number | null;
  isSurpriseMode?: boolean;
  syncToBucketList?: boolean;
}

export interface SpinDateIdeaRequest {
  vibeCategory?: number | null;
  atmosphere?: number | null;
  connectionCircle?: number | null;
  budgetTier?: number | null;
  durationBucket?: number | null;
  timeOfDay?: number | null;
  travelDistance?: number | null;
  excludeCompleted?: boolean;
}

// ─── Date Invites ─────────────────────────────────────────────────────────────
//
// A date invite is sent by one partner to the other, proposing a specific date
// idea at a scheduled time. The recipient can accept (which creates a calendar
// event) or suggest a new time (which sends a counter-proposal back).
//
// Source: backend/Amori.Api/Features/DatePlanner/DTOs/DateInvite*

export type DateInviteStatus = 'Pending' | 'Accepted' | 'RescheduleRequested' | 'Cancelled';

export interface DateInviteResponse {
  id: string;
  relationshipId: string;
  dateIdeaId: string;
  /** Full date idea snapshot for display on the invite scroll. */
  dateIdea: DateIdeaResponse;
  sentByUserId: string;
  sentByName: string;
  recipientUserId: string;
  recipientName: string;
  /** ISO 8601 — when the date is scheduled to start. */
  scheduledAt: string;
  status: DateInviteStatus;
  /** Secret note revealed to the recipient only at start time. Null when no note. */
  secretNote: string | null;
  /** Playlist URL (Spotify / Apple Music / YouTube). Null when none. */
  playlistUrl: string | null;
  /** If the recipient suggested a new time, this is the ISO 8601 timestamp they proposed. */
  suggestedAt: string | null;
  /** Free-text message accompanying a reschedule suggestion. */
  rescheduleMessage: string | null;
  /** Set when the invite is accepted — the calendar event id. */
  calendarEventId: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface SendDateInviteRequest {
  dateIdeaId: string;
  /** ISO 8601 datetime — when the date starts. */
  scheduledAt: string;
  /** Optional message revealed to the recipient at start time. */
  secretNote?: string | null;
  /** Optional playlist URL. */
  playlistUrl?: string | null;
}

export interface RespondDateInviteRequest {
  /** 'Accepted' or 'RescheduleRequested'. */
  status: 'Accepted' | 'RescheduleRequested';
  /** Required when status is RescheduleRequested. ISO 8601. */
  suggestedAt?: string | null;
  /** Optional message with the reschedule request. */
  rescheduleMessage?: string | null;
}
