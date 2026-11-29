using Amori.Api.Domain.Enums;

namespace Amori.Api.Features.DatePlanner.DTOs;

public sealed class DateIdeaResponse
{
    public Guid Id { get; init; }
    public Guid RelationshipId { get; init; }
    public Guid CreatedByUserId { get; init; }
    public string CreatedByName { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string? Description { get; init; }
    public string? ImageKey { get; init; }

    /// <summary>A loadable URL resolved from <see cref="ImageKey"/>. Null when no photo.</summary>
    public string? ImageUrl { get; init; }
    public string? Url { get; init; }
    public DateCategory Category { get; init; }
    public string? Location { get; init; }
    public decimal? EstimatedCost { get; init; }
    public int? DurationMinutes { get; init; }
    public string? Notes { get; init; }
    public bool IsFavorite { get; init; }
    public bool IsCompleted { get; init; }
    public DateTime? CompletedAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }

    // ── Rich fields ────────────────────────────────────────────────────────────
    public DateVibeCategory? VibeCategory { get; init; }
    public DateAtmosphere? Atmosphere { get; init; }
    public DateConnectionCircle? ConnectionCircle { get; init; }
    public DateBudgetTier? BudgetTier { get; init; }
    public DateDurationBucket? DurationBucket { get; init; }
    public DateTimeOfDay? TimeOfDay { get; init; }
    public DateTravelDistance? TravelDistance { get; init; }
    public bool IsSurpriseMode { get; init; }
    public bool SyncToBucketList { get; init; }
}
