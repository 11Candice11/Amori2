using Amori.Api.Domain.Enums;
using Amori.Api.Features.DatePlanner.DTOs;

namespace Amori.Api.Features.DatePlanner.Services;

/// <summary>
/// Business logic for relationship date ideas and planning.
/// </summary>
public interface IDatePlannerService
{
    Task<IReadOnlyList<DateIdeaResponse>> GetAllAsync(Guid userId, DateCategory? category, CancellationToken ct = default);
    Task<DateIdeaResponse> GetByIdAsync(Guid userId, Guid dateId, CancellationToken ct = default);
    Task<DateIdeaResponse> CreateAsync(Guid userId, CreateDateIdeaRequest request, CancellationToken ct = default);
    Task<DateIdeaResponse> UpdateAsync(Guid userId, Guid dateId, UpdateDateIdeaRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid userId, Guid dateId, CancellationToken ct = default);
    Task<DateIdeaResponse> CompleteAsync(Guid userId, Guid dateId, CancellationToken ct = default);
    Task<DateIdeaResponse?> GetRandomAsync(Guid userId, CancellationToken ct = default);

    /// <summary>Return a random date idea matching the supplied filters (204 / null if none match).</summary>
    Task<DateIdeaResponse?> SpinAsync(Guid userId, SpinDateIdeaRequest request, CancellationToken ct = default);

    /// <summary>Return the most recently completed date idea for the relationship (204 / null if none).</summary>
    Task<DateIdeaResponse?> GetLastSpunAsync(Guid userId, CancellationToken ct = default);
}
