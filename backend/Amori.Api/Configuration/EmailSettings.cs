namespace Amori.Api.Configuration;

public sealed class EmailSettings
{
    public const string SectionName = "Email";

    /// <summary>SMTP server hostname, e.g. "smtp.gmail.com".</summary>
    public string SmtpHost { get; init; } = string.Empty;

    /// <summary>SMTP port. 587 for STARTTLS (most providers), 465 for implicit TLS.</summary>
    public int SmtpPort { get; init; } = 587;

    /// <summary>SMTP login username (usually the full email address).</summary>
    public string SmtpUsername { get; init; } = string.Empty;

    /// <summary>SMTP login password or app-specific password.</summary>
    public string SmtpPassword { get; init; } = string.Empty;

    /// <summary>The address that appears in the From: field.</summary>
    public string FromAddress { get; init; } = string.Empty;

    /// <summary>Display name shown alongside the from address.</summary>
    public string FromName { get; init; } = "Amori";
}
