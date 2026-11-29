using Amori.Api.Domain.Enums;

namespace Amori.Api.Features.DatePlanner.DTOs;

public sealed class CreateDateIdeaRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ImageKey { get; set; }
    public string? Url { get; set; }
    public DateCategory Category { get; set; }
    public string? Location { get; set; }
    public decimal? EstimatedCost { get; set; }
    public int? DurationMinutes { get; set; }
    public string? Notes { get; set; }

    // ── Rich fields ────────────────────────────────────────────────────────────
    public DateVibeCategory? VibeCategory { get; set; }
    public DateAtmosphere? Atmosphere { get; set; }
    public DateConnectionCircle? ConnectionCircle { get; set; }
    public DateBudgetTier? BudgetTier { get; set; }
    public DateDurationBucket? DurationBucket { get; set; }
    public DateTimeOfDay? TimeOfDay { get; set; }
    public DateTravelDistance? TravelDistance { get; set; }
    public bool IsSurpriseMode { get; set; }
    public bool SyncToBucketList { get; set; }
}

public sealed class UpdateDateIdeaRequest
{
    public string? Title { get; set; }
    public string? Description { get; set; }

    /// <summary>Null leaves the photo unchanged; a blank value removes it.</summary>
    public string? ImageKey { get; set; }

    /// <summary>Null leaves the link unchanged; a blank value removes it.</summary>
    public string? Url { get; set; }
    public DateCategory? Category { get; set; }
    public string? Location { get; set; }

    /// <summary>Null leaves the cost unchanged (use <see cref="ClearEstimatedCost"/> to remove it). 0 means free.</summary>
    public decimal? EstimatedCost { get; set; }

    /// <summary>True removes the estimated cost. Ignored when <see cref="EstimatedCost"/> is also set.</summary>
    public bool? ClearEstimatedCost { get; set; }
    public int? DurationMinutes { get; set; }
    public string? Notes { get; set; }
    public bool? IsFavorite { get; set; }
    public bool? IsCompleted { get; set; }

    // ── Rich fields ────────────────────────────────────────────────────────────
    public DateVibeCategory? VibeCategory { get; set; }
    public DateAtmosphere? Atmosphere { get; set; }
    public DateConnectionCircle? ConnectionCircle { get; set; }
    public DateBudgetTier? BudgetTier { get; set; }
    public DateDurationBucket? DurationBucket { get; set; }
    public DateTimeOfDay? TimeOfDay { get; set; }
    public DateTravelDistance? TravelDistance { get; set; }
    public bool? IsSurpriseMode { get; set; }
    public bool? SyncToBucketList { get; set; }
}

public sealed class SpinDateIdeaRequest
{
    /// <summary>Filter by vibe category (integer enum value). Null = any.</summary>
    public int? VibeCategory { get; set; }

    /// <summary>Filter by atmosphere (integer enum value). Null = any.</summary>
    public int? Atmosphere { get; set; }

    /// <summary>Filter by connection circle (integer enum value). Null = any.</summary>
    public int? ConnectionCircle { get; set; }

    /// <summary>Filter by budget tier (integer enum value). Null = any.</summary>
    public int? BudgetTier { get; set; }

    /// <summary>Filter by duration bucket (integer enum value). Null = any.</summary>
    public int? DurationBucket { get; set; }

    /// <summary>Filter by time of day (integer enum value). Null = any.</summary>
    public int? TimeOfDay { get; set; }

    /// <summary>Filter by travel distance (integer enum value). Null = any.</summary>
    public int? TravelDistance { get; set; }

    /// <summary>When true (the default), only ideas that have not been completed are considered.</summary>
    public bool ExcludeCompleted { get; set; } = true;
}
