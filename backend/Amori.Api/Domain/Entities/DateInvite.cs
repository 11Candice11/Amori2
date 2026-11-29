using Amori.Api.Domain.Enums;

namespace Amori.Api.Domain.Entities;

/// <summary>
/// A date invite sent by one partner to the other, proposing a specific date
/// idea at a scheduled time.
///
/// State machine: Pending → Accepted (recipient accepts, calendar event created)
///                         → RescheduleRequested (recipient suggests a new time)
///                         → Cancelled (sender cancels)
///
/// A RescheduleRequested invite can be re-sent as a new Pending invite by the
/// original sender.
/// </summary>
public sealed class DateInvite : BaseEntity
{
    public Guid RelationshipId { get; set; }
    public Guid DateIdeaId { get; set; }
    public Guid SentByUserId { get; set; }
    public Guid RecipientUserId { get; set; }

    /// <summary>When the date is scheduled to start (UTC).</summary>
    public DateTime ScheduledAt { get; set; }

    public DateInviteStatus Status { get; set; } = DateInviteStatus.Pending;

    /// <summary>
    /// Secret note revealed only to the recipient at <see cref="ScheduledAt"/>.
    /// Delivered via push notification from <see cref="DateInviteStartMonitor"/>.
    /// </summary>
    public string? SecretNote { get; set; }

    /// <summary>Playlist URL (Spotify / Apple Music / YouTube). Null when none.</summary>
    public string? PlaylistUrl { get; set; }

    /// <summary>True once the start-time notification has been dispatched.</summary>
    public bool StartNotificationSent { get; set; }

    /// <summary>When the recipient suggested a new time (RescheduleRequested path).</summary>
    public DateTime? SuggestedAt { get; set; }

    /// <summary>Free-text message accompanying a reschedule suggestion.</summary>
    public string? RescheduleMessage { get; set; }

    /// <summary>The calendar event created when this invite is accepted.</summary>
    public Guid? CalendarEventId { get; set; }

    // Navigation
    public Relationship Relationship { get; set; } = null!;
    public DateIdea DateIdea { get; set; } = null!;
    public User SentBy { get; set; } = null!;
    public User Recipient { get; set; } = null!;
}
