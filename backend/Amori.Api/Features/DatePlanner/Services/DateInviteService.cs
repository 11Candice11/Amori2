using Amori.Api.Common.Exceptions;
using Amori.Api.Data.Context;
using Amori.Api.Domain.Entities;
using Amori.Api.Domain.Enums;
using Amori.Api.Features.DatePlanner.DTOs;
using Amori.Api.Features.Notifications.Services;
using Amori.Api.Infrastructure.Relationships;
using Amori.Api.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;

namespace Amori.Api.Features.DatePlanner.Services;

public sealed class DateInviteService(
    AmoriDbContext db,
    IRelationshipAccessService relAccess,
    INotificationService notifications,
    IFileStorageService storage) : IDateInviteService
{
    // ── Mapping ───────────────────────────────────────────────────────────────

    private DateIdeaResponse MapIdea(DateIdea d) => new()
    {
        Id = d.Id, RelationshipId = d.RelationshipId,
        CreatedByUserId = d.CreatedByUserId, CreatedByName = d.CreatedBy?.DisplayName ?? string.Empty,
        Title = d.Title, Description = d.Description,
        ImageKey = d.ImageKey,
        ImageUrl = string.IsNullOrWhiteSpace(d.ImageKey) ? null : storage.GetPublicUrl(d.ImageKey),
        Url = d.Url, Category = d.Category,
        Location = d.Location, EstimatedCost = d.EstimatedCost, DurationMinutes = d.DurationMinutes,
        Notes = d.Notes, IsFavorite = d.IsFavorite, IsCompleted = d.IsCompleted,
        CompletedAt = d.CompletedAt, CreatedAt = d.CreatedAt, UpdatedAt = d.UpdatedAt,
        VibeCategory = d.VibeCategory, Atmosphere = d.Atmosphere,
        ConnectionCircle = d.ConnectionCircle, BudgetTier = d.BudgetTier,
        DurationBucket = d.DurationBucket, TimeOfDay = d.TimeOfDay,
        TravelDistance = d.TravelDistance,
        IsSurpriseMode = d.IsSurpriseMode, SyncToBucketList = d.SyncToBucketList,
    };

    private DateInviteResponse Map(DateInvite i) => new()
    {
        Id = i.Id, RelationshipId = i.RelationshipId,
        DateIdeaId = i.DateIdeaId, DateIdea = MapIdea(i.DateIdea),
        SentByUserId = i.SentByUserId, SentByName = i.SentBy?.DisplayName ?? string.Empty,
        RecipientUserId = i.RecipientUserId, RecipientName = i.Recipient?.DisplayName ?? string.Empty,
        ScheduledAt = i.ScheduledAt, Status = i.Status,
        SecretNote = i.SecretNote, PlaylistUrl = i.PlaylistUrl,
        SuggestedAt = i.SuggestedAt, RescheduleMessage = i.RescheduleMessage,
        CalendarEventId = i.CalendarEventId,
        CreatedAt = i.CreatedAt, UpdatedAt = i.UpdatedAt,
    };

    private IQueryable<DateInvite> InviteQuery() =>
        db.DateInvites
            .Include(i => i.SentBy)
            .Include(i => i.Recipient)
            .Include(i => i.DateIdea).ThenInclude(d => d.CreatedBy);

    private async Task<(Guid relId, DateInvite invite)> LoadAsync(Guid userId, Guid inviteId, CancellationToken ct)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var invite = await InviteQuery()
            .FirstOrDefaultAsync(i => i.Id == inviteId, ct)
            ?? throw new NotFoundException("Date invite", inviteId);
        if (invite.RelationshipId != rel.Id) throw new ForbiddenException();
        return (rel.Id, invite);
    }

    // ── Public API ────────────────────────────────────────────────────────────

    public async Task<IReadOnlyList<DateInviteResponse>> GetAllAsync(Guid userId, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var invites = await InviteQuery()
            .Where(i => i.RelationshipId == rel.Id)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(ct);
        return invites.Select(Map).ToList();
    }

    public async Task<DateInviteResponse> GetByIdAsync(Guid userId, Guid inviteId, CancellationToken ct = default)
    {
        var (_, invite) = await LoadAsync(userId, inviteId, ct);
        return Map(invite);
    }

    public async Task<DateInviteResponse?> GetPendingForMeAsync(Guid userId, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var invite = await InviteQuery()
            .Where(i => i.RelationshipId == rel.Id
                     && i.RecipientUserId == userId
                     && i.Status == DateInviteStatus.Pending)
            .OrderByDescending(i => i.CreatedAt)
            .FirstOrDefaultAsync(ct);
        return invite is null ? null : Map(invite);
    }

    public async Task<DateInviteResponse> SendAsync(Guid userId, SendDateInviteRequest request, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");

        // Find the partner (the other member of the relationship).
        var members = await db.RelationshipMembers
            .Where(m => m.RelationshipId == rel.Id)
            .ToListAsync(ct);
        var partnerMember = members.FirstOrDefault(m => m.UserId != userId)
            ?? throw new ValidationException("No partner linked yet.");

        // Validate the idea belongs to this relationship.
        var idea = await db.DateIdeas.Include(d => d.CreatedBy)
            .FirstOrDefaultAsync(d => d.Id == request.DateIdeaId, ct)
            ?? throw new NotFoundException("Date idea", request.DateIdeaId);
        if (idea.RelationshipId != rel.Id) throw new ForbiddenException();

        if (request.ScheduledAt <= DateTime.UtcNow.AddMinutes(5))
            throw new ValidationException("Scheduled time must be at least 5 minutes in the future.");

        var invite = new DateInvite
        {
            RelationshipId = rel.Id,
            DateIdeaId = idea.Id,
            SentByUserId = userId,
            RecipientUserId = partnerMember.UserId,
            ScheduledAt = request.ScheduledAt,
            Status = DateInviteStatus.Pending,
            SecretNote = string.IsNullOrWhiteSpace(request.SecretNote) ? null : request.SecretNote.Trim(),
            PlaylistUrl = string.IsNullOrWhiteSpace(request.PlaylistUrl) ? null : request.PlaylistUrl.Trim(),
        };
        db.DateInvites.Add(invite);
        await db.SaveChangesAsync(ct);

        // Load navigation properties for the response.
        invite.SentBy = (await db.Users.FindAsync([userId], ct))!;
        invite.Recipient = (await db.Users.FindAsync([partnerMember.UserId], ct))!;
        invite.DateIdea = idea;

        // Notify the recipient.
        await notifications.CreateAsync(
            partnerMember.UserId,
            $"{invite.SentBy.DisplayName} sent you a date invite!",
            $"\"{idea.Title}\" — tap to see the invitation.",
            notificationType: "DateInviteReceived",
            referenceId: invite.Id.ToString(),
            ct: ct);

        return Map(invite);
    }

    public async Task<DateInviteResponse> RespondAsync(
        Guid userId, Guid inviteId, RespondDateInviteRequest request, CancellationToken ct = default)
    {
        var (_, invite) = await LoadAsync(userId, inviteId, ct);

        if (invite.RecipientUserId != userId)
            throw new ForbiddenException("Only the recipient can respond to an invite.");
        if (invite.Status != DateInviteStatus.Pending && invite.Status != DateInviteStatus.RescheduleRequested)
            throw new ConflictException("This invite is no longer open for a response.");

        if (request.Status == DateInviteStatus.Accepted)
        {
            invite.Status = DateInviteStatus.Accepted;

            // Create the shared calendar event.
            var eventDate = DateOnly.FromDateTime(invite.ScheduledAt.ToLocalTime());
            var startTime = TimeOnly.FromDateTime(invite.ScheduledAt.ToLocalTime());
            var calEvent = new CalendarEvent
            {
                RelationshipId = invite.RelationshipId,
                CreatedByUserId = userId,
                Title = invite.DateIdea.Title,
                Description = invite.DateIdea.Description,
                EventDate = eventDate,
                StartTime = startTime,
                Location = invite.DateIdea.Location,
                ReminderEnabled = true,
                ReminderMinutesBefore = 60,
                IsShared = true,
                Recurrence = CalendarRecurrence.None,
            };
            db.CalendarEvents.Add(calEvent);
            await db.SaveChangesAsync(ct);
            invite.CalendarEventId = calEvent.Id;

            // Notify the sender their invite was accepted.
            await notifications.CreateAsync(
                invite.SentByUserId,
                $"{invite.Recipient!.DisplayName} accepted your date invite!",
                $"\"{invite.DateIdea.Title}\" is confirmed.",
                notificationType: "DateInviteAccepted",
                referenceId: invite.Id.ToString(),
                ct: ct);
        }
        else if (request.Status == DateInviteStatus.RescheduleRequested)
        {
            if (request.SuggestedAt == null)
                throw new ValidationException("SuggestedAt is required when requesting a reschedule.");
            if (request.SuggestedAt <= DateTime.UtcNow.AddMinutes(5))
                throw new ValidationException("Suggested time must be at least 5 minutes in the future.");

            invite.Status = DateInviteStatus.RescheduleRequested;
            invite.SuggestedAt = request.SuggestedAt;
            invite.RescheduleMessage = string.IsNullOrWhiteSpace(request.RescheduleMessage)
                ? null : request.RescheduleMessage.Trim();

            // Notify the original sender of the counter-proposal.
            await notifications.CreateAsync(
                invite.SentByUserId,
                $"{invite.Recipient!.DisplayName} suggested a new time",
                $"For \"{invite.DateIdea.Title}\".",
                notificationType: "DateInviteRescheduled",
                referenceId: invite.Id.ToString(),
                ct: ct);
        }
        else
        {
            throw new ValidationException("Status must be Accepted or RescheduleRequested.");
        }

        await db.SaveChangesAsync(ct);
        return Map(invite);
    }

    public async Task<DateInviteResponse> CancelAsync(Guid userId, Guid inviteId, CancellationToken ct = default)
    {
        var (_, invite) = await LoadAsync(userId, inviteId, ct);

        if (invite.SentByUserId != userId)
            throw new ForbiddenException("Only the sender can cancel an invite.");
        if (invite.Status == DateInviteStatus.Accepted)
            throw new ConflictException("Cannot cancel an accepted invite. Remove the calendar event instead.");

        invite.Status = DateInviteStatus.Cancelled;
        await db.SaveChangesAsync(ct);
        return Map(invite);
    }
}
