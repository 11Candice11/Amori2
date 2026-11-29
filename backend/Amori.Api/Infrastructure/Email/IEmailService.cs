namespace Amori.Api.Infrastructure.Email;

/// <summary>Thin abstraction over transactional email delivery.</summary>
public interface IEmailService
{
    /// <summary>
    /// Sends a plain-text + HTML email. Best-effort: implementations should
    /// log and swallow delivery failures so callers are never blocked by an
    /// email outage.
    /// </summary>
    Task SendAsync(
        string toAddress,
        string subject,
        string textBody,
        string htmlBody,
        CancellationToken ct = default);
}
