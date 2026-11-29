using Amori.Api.Common.Exceptions;
using static Amori.Api.Common.Text.UserInput;
using Amori.Api.Data.Context;
using Amori.Api.Domain.Entities;
using Amori.Api.Domain.Enums;
using Amori.Api.Infrastructure.Relationships;
using Amori.Api.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;
using Amori.Api.Features.DatePlanner.DTOs;

namespace Amori.Api.Features.DatePlanner.Services;

public sealed class DatePlannerService(
    AmoriDbContext db,
    IRelationshipAccessService relAccess,
    IFileStorageService storage) : IDatePlannerService
{
    private DateIdeaResponse Map(DateIdea d) => new()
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
        // Rich fields
        VibeCategory = d.VibeCategory, Atmosphere = d.Atmosphere,
        ConnectionCircle = d.ConnectionCircle, BudgetTier = d.BudgetTier,
        DurationBucket = d.DurationBucket, TimeOfDay = d.TimeOfDay,
        TravelDistance = d.TravelDistance, IsSurpriseMode = d.IsSurpriseMode,
        SyncToBucketList = d.SyncToBucketList,
    };

    private async Task<(Guid relId, DateIdea idea)> LoadAsync(Guid userId, Guid ideaId, CancellationToken ct)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var idea = await db.DateIdeas.Include(d => d.CreatedBy)
            .FirstOrDefaultAsync(d => d.Id == ideaId, ct)
            ?? throw new NotFoundException("Date idea", ideaId);
        if (idea.RelationshipId != rel.Id) throw new ForbiddenException();
        return (rel.Id, idea);
    }

    public async Task<IReadOnlyList<DateIdeaResponse>> GetAllAsync(Guid userId, DateCategory? category, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var query = db.DateIdeas.Include(d => d.CreatedBy).Where(d => d.RelationshipId == rel.Id);
        if (category.HasValue) query = query.Where(d => d.Category == category.Value);
        var ideas = await query.OrderByDescending(d => d.CreatedAt).ToListAsync(ct);
        return ideas.Select(Map).ToList();
    }

    public async Task<DateIdeaResponse> GetByIdAsync(Guid userId, Guid dateId, CancellationToken ct = default)
    {
        var (_, idea) = await LoadAsync(userId, dateId, ct);
        return Map(idea);
    }

    public async Task<DateIdeaResponse> CreateAsync(Guid userId, CreateDateIdeaRequest request, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        if (string.IsNullOrWhiteSpace(request.Title)) throw new ValidationException("Title is required.");

        var idea = new DateIdea
        {
            RelationshipId = rel.Id, CreatedByUserId = userId,
            Title = request.Title.Trim(), Description = NullIfBlank(request.Description),
            ImageKey = NullIfBlank(request.ImageKey), Url = NormalizeLink(request.Url),
            Category = request.Category, Location = NullIfBlank(request.Location),
            EstimatedCost = ValidMoney(request.EstimatedCost, "Estimated cost"), DurationMinutes = request.DurationMinutes,
            Notes = request.Notes,
            // Rich fields
            VibeCategory = request.VibeCategory, Atmosphere = request.Atmosphere,
            ConnectionCircle = request.ConnectionCircle, BudgetTier = request.BudgetTier,
            DurationBucket = request.DurationBucket, TimeOfDay = request.TimeOfDay,
            TravelDistance = request.TravelDistance, IsSurpriseMode = request.IsSurpriseMode,
            SyncToBucketList = request.SyncToBucketList,
        };
        db.DateIdeas.Add(idea);
        await db.SaveChangesAsync(ct);
        idea.CreatedBy = (await db.Users.FindAsync([userId], ct))!;
        return Map(idea);
    }

    public async Task<DateIdeaResponse> UpdateAsync(Guid userId, Guid dateId, UpdateDateIdeaRequest request, CancellationToken ct = default)
    {
        var (_, idea) = await LoadAsync(userId, dateId, ct);
        if (request.Title != null && string.IsNullOrWhiteSpace(request.Title))
            throw new ValidationException("Title is required.");

        if (request.Title != null) idea.Title = request.Title.Trim();
        if (request.Description != null) idea.Description = NullIfBlank(request.Description);
        if (request.ImageKey != null) idea.ImageKey = NullIfBlank(request.ImageKey);
        if (request.Url != null) idea.Url = NormalizeLink(request.Url);
        if (request.Category.HasValue) idea.Category = request.Category.Value;
        if (request.Location != null) idea.Location = NullIfBlank(request.Location);
        if (request.EstimatedCost.HasValue) idea.EstimatedCost = ValidMoney(request.EstimatedCost, "Estimated cost");
        else if (request.ClearEstimatedCost == true) idea.EstimatedCost = null;
        if (request.DurationMinutes.HasValue) idea.DurationMinutes = request.DurationMinutes;
        if (request.Notes != null) idea.Notes = request.Notes;
        if (request.IsFavorite.HasValue) idea.IsFavorite = request.IsFavorite.Value;
        if (request.IsCompleted.HasValue)
        {
            idea.IsCompleted = request.IsCompleted.Value;
            idea.CompletedAt = request.IsCompleted.Value ? (idea.CompletedAt ?? DateTime.UtcNow) : null;
        }
        // Rich fields
        if (request.VibeCategory.HasValue) idea.VibeCategory = request.VibeCategory.Value;
        if (request.Atmosphere.HasValue) idea.Atmosphere = request.Atmosphere.Value;
        if (request.ConnectionCircle.HasValue) idea.ConnectionCircle = request.ConnectionCircle.Value;
        if (request.BudgetTier.HasValue) idea.BudgetTier = request.BudgetTier.Value;
        if (request.DurationBucket.HasValue) idea.DurationBucket = request.DurationBucket.Value;
        if (request.TimeOfDay.HasValue) idea.TimeOfDay = request.TimeOfDay.Value;
        if (request.TravelDistance.HasValue) idea.TravelDistance = request.TravelDistance.Value;
        if (request.IsSurpriseMode.HasValue) idea.IsSurpriseMode = request.IsSurpriseMode.Value;
        if (request.SyncToBucketList.HasValue) idea.SyncToBucketList = request.SyncToBucketList.Value;

        await db.SaveChangesAsync(ct);
        return Map(idea);
    }

    public async Task DeleteAsync(Guid userId, Guid dateId, CancellationToken ct = default)
    {
        var (_, idea) = await LoadAsync(userId, dateId, ct);
        if (idea.CreatedByUserId != userId) throw new ForbiddenException("Only the creator can delete this.");
        db.DateIdeas.Remove(idea);
        await db.SaveChangesAsync(ct);
    }

    public async Task<DateIdeaResponse> CompleteAsync(Guid userId, Guid dateId, CancellationToken ct = default)
    {
        var (_, idea) = await LoadAsync(userId, dateId, ct);
        idea.IsCompleted = true;
        idea.CompletedAt ??= DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Map(idea);
    }

    public async Task<DateIdeaResponse?> GetRandomAsync(Guid userId, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");
        var ideas = await db.DateIdeas.Include(d => d.CreatedBy)
            .Where(d => d.RelationshipId == rel.Id && !d.IsCompleted)
            .ToListAsync(ct);
        if (ideas.Count == 0) return null;
        return Map(ideas[Random.Shared.Next(ideas.Count)]);
    }

    public async Task<DateIdeaResponse?> SpinAsync(Guid userId, SpinDateIdeaRequest request, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");

        var query = db.DateIdeas.Include(d => d.CreatedBy)
            .Where(d => d.RelationshipId == rel.Id);

        if (request.ExcludeCompleted) query = query.Where(d => !d.IsCompleted);

        // For each filter, an idea with a null value for that field is always
        // included — only tagged ideas that explicitly don't match are excluded.
        if (request.VibeCategory.HasValue)
            query = query.Where(d => d.VibeCategory == null || (int)d.VibeCategory == request.VibeCategory.Value);
        if (request.Atmosphere.HasValue)
            query = query.Where(d => d.Atmosphere == null || (int)d.Atmosphere == request.Atmosphere.Value);
        if (request.ConnectionCircle.HasValue)
            query = query.Where(d => d.ConnectionCircle == null || (int)d.ConnectionCircle == request.ConnectionCircle.Value);
        if (request.BudgetTier.HasValue)
            query = query.Where(d => d.BudgetTier == null || (int)d.BudgetTier == request.BudgetTier.Value);
        if (request.DurationBucket.HasValue)
            query = query.Where(d => d.DurationBucket == null || (int)d.DurationBucket == request.DurationBucket.Value);
        if (request.TimeOfDay.HasValue)
            query = query.Where(d => d.TimeOfDay == null || (int)d.TimeOfDay == request.TimeOfDay.Value);
        if (request.TravelDistance.HasValue)
            query = query.Where(d => d.TravelDistance == null || (int)d.TravelDistance == request.TravelDistance.Value);

        var ideas = await query.ToListAsync(ct);
        if (ideas.Count == 0) return null;
        return Map(ideas[Random.Shared.Next(ideas.Count)]);
    }

    public async Task<DateIdeaResponse?> GetLastSpunAsync(Guid userId, CancellationToken ct = default)
    {
        var rel = await relAccess.GetUserRelationshipAsync(userId)
            ?? throw new NotFoundException("You are not a member of any relationship.");

        var idea = await db.DateIdeas.Include(d => d.CreatedBy)
            .Where(d => d.RelationshipId == rel.Id && d.IsCompleted && d.CompletedAt != null)
            .OrderByDescending(d => d.CompletedAt)
            .FirstOrDefaultAsync(ct);

        return idea is null ? null : Map(idea);
    }
}
