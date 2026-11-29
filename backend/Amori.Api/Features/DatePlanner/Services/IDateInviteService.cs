using Amori.Api.Features.DatePlanner.DTOs;

namespace Amori.Api.Features.DatePlanner.Services;

/// <summary>
/// Business logic for date invites — sending, responding and monitoring.
/// </summary>
public interface IDateInviteService
{
    /// <summary>Get all invites for the caller's relationship (sent and received).</summary>
    Task<IReadOnlyList<DateInviteResponse>> GetAllAsync(Guid userId, CancellationToken ct = default);

    /// <summary>Get a single invite by id.</summary>
    Task<DateInviteResponse> GetByIdAsync(Guid userId, Guid inviteId, CancellationToken ct = default);

    /// <summary>Get the pending invite for the caller (the most recent Pending one addressed to them).</summary>
    Task<DateInviteResponse?> GetPendingForMeAsync(Guid userId, CancellationToken ct = default);

    /// <summary>Send a new date invite to the partner.</summary>
    Task<DateInviteResponse> SendAsync(Guid userId, SendDateInviteRequest request, CancellationToken ct = default);

    /// <summary>Accept or request a reschedule. Accepting creates a calendar event.</summary>
    Task<DateInviteResponse> RespondAsync(Guid userId, Guid inviteId, RespondDateInviteRequest request, CancellationToken ct = default);

    /// <summary>Cancel a pending invite (sender only).</summary>
    Task<DateInviteResponse> CancelAsync(Guid userId, Guid inviteId, CancellationToken ct = default);
}
