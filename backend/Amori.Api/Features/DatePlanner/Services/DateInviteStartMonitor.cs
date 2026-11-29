using Amori.Api.Data.Context;
using Amori.Api.Domain.Enums;
using Amori.Api.Features.Notifications.Services;
using Microsoft.EntityFrameworkCore;

namespace Amori.Api.Features.DatePlanner.Services;

/// <summary>
/// Background worker that fires start-time notifications for accepted date invites.
///
/// For each accepted invite whose <see cref="Domain.Entities.DateInvite.ScheduledAt"/>
/// has passed and whose <see cref="Domain.Entities.DateInvite.StartNotificationSent"/>
/// is false, it delivers:
///
///   - A notification to the recipient with the secret note (if any).
///   - A notification to the recipient with the playlist URL (if any, and no note).
///   - If neither is set, a simple "Your date has started" push to both partners.
///
/// A <see cref="Domain.Entities.DateInvite.StartNotificationSent"/> stamp ensures
/// each invite fires at most once, even across restarts.
/// </summary>
public sealed class DateInviteStartMonitor(
    IServiceScopeFactory scopeFactory,
    ILogger<DateInviteStartMonitor> logger) : BackgroundService
{
    private static readonly TimeSpan ScanInterval = TimeSpan.FromMinutes(1);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("DateInviteStartMonitor started.");

        // Brief initial delay so the app finishes starting before the first scan.
        try { await Task.Delay(TimeSpan.FromSeconds(20), stoppingToken); }
        catch (OperationCanceledException) { return; }

        using var timer = new PeriodicTimer(ScanInterval);
        do
        {
            try { await ScanOnceAsync(stoppingToken); }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                logger.LogError(ex, "DateInviteStartMonitor scan failed; will retry next interval.");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken).ConfigureAwait(false));
    }

    private async Task ScanOnceAsync(CancellationToken ct)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AmoriDbContext>();
        var notifications = scope.ServiceProvider.GetRequiredService<INotificationService>();

        var now = DateTime.UtcNow;

        // Find accepted invites whose scheduled time has passed and haven't been notified yet.
        var due = await db.DateInvites
            .Include(i => i.SentBy)
            .Include(i => i.Recipient)
            .Include(i => i.DateIdea)
            .Where(i => i.Status == DateInviteStatus.Accepted
                     && !i.StartNotificationSent
                     && i.ScheduledAt <= now)
            .ToListAsync(ct);

        if (due.Count == 0) return;

        logger.LogInformation("DateInviteStartMonitor: processing {Count} due invite(s).", due.Count);

        foreach (var invite in due)
        {
            try
            {
                var title = invite.DateIdea?.Title ?? "Date night";
                var senderName = invite.SentBy?.DisplayName ?? "Your partner";
                var recipientName = invite.Recipient?.DisplayName ?? "You";

                bool hasNote = !string.IsNullOrWhiteSpace(invite.SecretNote);
                bool hasPlaylist = !string.IsNullOrWhiteSpace(invite.PlaylistUrl);

                if (hasNote)
                {
                    // Secret note → reveal to recipient only.
                    await notifications.CreateAsync(
                        invite.RecipientUserId,
                        $"A message from {senderName} for tonight",
                        invite.SecretNote!,
                        notificationType: "DateInviteStartNote",
                        referenceId: invite.Id.ToString(),
                        ct: ct);

                    if (hasPlaylist)
                    {
                        // Also send the playlist alongside the note.
                        await notifications.CreateAsync(
                            invite.RecipientUserId,
                            $"Tonight's playlist from {senderName}",
                            invite.PlaylistUrl!,
                            notificationType: "DateInviteStartPlaylist",
                            referenceId: invite.Id.ToString(),
                            ct: ct);
                    }
                }
                else if (hasPlaylist)
                {
                    // Playlist only — no note.
                    await notifications.CreateAsync(
                        invite.RecipientUserId,
                        $"Tonight's playlist from {senderName}",
                        invite.PlaylistUrl!,
                        notificationType: "DateInviteStartPlaylist",
                        referenceId: invite.Id.ToString(),
                        ct: ct);
                }
                else
                {
                    // No note, no playlist — simple "it's starting" push to both.
                    await notifications.CreateAsync(
                        invite.RecipientUserId,
                        $"Your date night has started!",
                        $"\"{title}\" — enjoy every moment.",
                        notificationType: "DateInviteStarted",
                        referenceId: invite.Id.ToString(),
                        ct: ct);

                    await notifications.CreateAsync(
                        invite.SentByUserId,
                        $"Your date night has started!",
                        $"\"{title}\" — enjoy every moment.",
                        notificationType: "DateInviteStarted",
                        referenceId: invite.Id.ToString(),
                        ct: ct);
                }

                invite.StartNotificationSent = true;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to send start notification for invite {InviteId}.", invite.Id);
                // Continue processing the rest.
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
