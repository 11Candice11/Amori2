using Amori.Api.Common.Exceptions;
using Amori.Api.Features.DatePlanner.DTOs;
using Amori.Api.Features.DatePlanner.Services;
using Amori.Api.Infrastructure.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Amori.Api.Features.DatePlanner.Controllers;

/// <summary>
/// Date invites — send, respond and cancel.
///
///   POST   /api/date-invites          → Send a new invite to your partner.
///   GET    /api/date-invites          → List all invites for the relationship.
///   GET    /api/date-invites/pending  → The most-recent pending invite addressed to me.
///   GET    /api/date-invites/{id}     → Get a single invite.
///   POST   /api/date-invites/{id}/respond → Accept or request a reschedule.
///   POST   /api/date-invites/{id}/cancel  → Cancel a pending invite (sender only).
/// </summary>
[ApiController]
[Route("api/date-invites")]
[Authorize]
public sealed class DateInviteController(
    IDateInviteService dateInviteService,
    ICurrentUserService currentUser) : ControllerBase
{
    private Guid RequireUserId() =>
        currentUser.UserId ?? throw new UnauthorizedException();

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<DateInviteResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await dateInviteService.GetAllAsync(RequireUserId(), ct));

    [HttpGet("pending")]
    [ProducesResponseType(typeof(DateInviteResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPending(CancellationToken ct)
    {
        var result = await dateInviteService.GetPendingForMeAsync(RequireUserId(), ct);
        return result is null ? NoContent() : Ok(result);
    }

    [HttpGet("{inviteId:guid}")]
    [ProducesResponseType(typeof(DateInviteResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetById(Guid inviteId, CancellationToken ct) =>
        Ok(await dateInviteService.GetByIdAsync(RequireUserId(), inviteId, ct));

    [HttpPost]
    [ProducesResponseType(typeof(DateInviteResponse), StatusCodes.Status201Created)]
    public async Task<IActionResult> Send([FromBody] SendDateInviteRequest req, CancellationToken ct)
    {
        var result = await dateInviteService.SendAsync(RequireUserId(), req, ct);
        return CreatedAtAction(nameof(GetById), new { inviteId = result.Id }, result);
    }

    [HttpPost("{inviteId:guid}/respond")]
    [ProducesResponseType(typeof(DateInviteResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Respond(Guid inviteId, [FromBody] RespondDateInviteRequest req, CancellationToken ct) =>
        Ok(await dateInviteService.RespondAsync(RequireUserId(), inviteId, req, ct));

    [HttpPost("{inviteId:guid}/cancel")]
    [ProducesResponseType(typeof(DateInviteResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Cancel(Guid inviteId, CancellationToken ct) =>
        Ok(await dateInviteService.CancelAsync(RequireUserId(), inviteId, ct));
}
