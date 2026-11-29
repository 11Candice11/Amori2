using Amori.Api.Domain.Enums;
using Amori.Api.Features.DatePlanner.DTOs;

namespace Amori.Api.Features.DatePlanner.DTOs;

// ─── Requests ─────────────────────────────────────────────────────────────────

public sealed class SendDateInviteRequest
{
    public Guid DateIdeaId { get; set; }

    /// <summary>When the date is scheduled to start (UTC).</summary>
    public DateTime ScheduledAt { get; set; }

    /// <summary>Secret note revealed to the recipient at start time. Null for no note.</summary>
    public string? SecretNote { get; set; }

    /// <summary>Playlist URL (Spotify / Apple Music / YouTube). Null for no playlist.</summary>
    public string? PlaylistUrl { get; set; }
}

public sealed class RespondDateInviteRequest
{
    /// <summary>Must be "Accepted" or "RescheduleRequested".</summary>
    public DateInviteStatus Status { get; set; }

    /// <summary>Required when Status is RescheduleRequested. UTC datetime.</summary>
    public DateTime? SuggestedAt { get; set; }

    /// <summary>Optional message accompanying a reschedule suggestion.</summary>
    public string? RescheduleMessage { get; set; }
}

// ─── Response ────────────────────────────────────────────────���────────────────

public sealed class DateInviteResponse
{
    public Guid Id { get; init; }
    public Guid RelationshipId { get; init; }
    public Guid DateIdeaId { get; init; }
    /// <summary>Full date idea snapshot for display on the invite scroll.</summary>
    public DateIdeaResponse DateIdea { get; init; } = null!;
    public Guid SentByUserId { get; init; }
    public string SentByName { get; init; } = string.Empty;
    public Guid RecipientUserId { get; init; }
    public string RecipientName { get; init; } = string.Empty;
    public DateTime ScheduledAt { get; init; }
    public DateInviteStatus Status { get; init; }
    public string? SecretNote { get; init; }
    public string? PlaylistUrl { get; init; }
    public DateTime? SuggestedAt { get; init; }
    public string? RescheduleMessage { get; init; }
    public Guid? CalendarEventId { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }
}
