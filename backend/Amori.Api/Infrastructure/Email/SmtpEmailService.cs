using System.Net;
using System.Net.Mail;
using Amori.Api.Configuration;
using Microsoft.Extensions.Options;

namespace Amori.Api.Infrastructure.Email;

/// <summary>
/// Sends transactional email via SMTP using .NET's built-in <see cref="SmtpClient"/>.
///
/// Works with any standard SMTP server — Gmail, Outlook, your own mail server, etc.
/// Set the credentials in user secrets (dev) or environment variables (prod):
///
///   Email__SmtpHost      e.g. smtp.gmail.com
///   Email__SmtpPort      587
///   Email__SmtpUsername  you@gmail.com
///   Email__SmtpPassword  your-app-password
///   Email__FromAddress   you@gmail.com
///   Email__FromName      Amori
///
/// For Gmail: generate an App Password at
/// https://myaccount.google.com/apppasswords (requires 2FA).
/// </summary>
public sealed class SmtpEmailService(
    IOptions<EmailSettings> emailOptions,
    ILogger<SmtpEmailService> logger) : IEmailService
{
    private readonly EmailSettings _email = emailOptions.Value;

    public async Task SendAsync(
        string toAddress,
        string subject,
        string textBody,
        string htmlBody,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_email.SmtpHost) ||
            string.IsNullOrWhiteSpace(_email.SmtpUsername) ||
            string.IsNullOrWhiteSpace(_email.SmtpPassword))
        {
            // SMTP not configured (e.g. local dev without secrets). Log and
            // skip so the endpoint still returns 204.
            logger.LogWarning(
                "SMTP email skipped — SmtpHost/Username/Password not configured. " +
                "To: {To} Subject: {Subject}", toAddress, subject);
            return;
        }

        try
        {
            using var message = new MailMessage
            {
                From = new MailAddress(_email.FromAddress, _email.FromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true,
            };
            message.To.Add(toAddress);

            // Plain-text alternate view for clients that don't render HTML.
            var plainView = AlternateView.CreateAlternateViewFromString(
                textBody, null, "text/plain");
            var htmlView = AlternateView.CreateAlternateViewFromString(
                htmlBody, null, "text/html");
            message.AlternateViews.Add(plainView);
            message.AlternateViews.Add(htmlView);
            // Clear the default body so it isn't sent as a third part.
            message.Body = string.Empty;
            message.IsBodyHtml = false;

            using var smtp = new SmtpClient(_email.SmtpHost, _email.SmtpPort)
            {
                Credentials = new NetworkCredential(_email.SmtpUsername, _email.SmtpPassword),
                EnableSsl = true,
            };

            await smtp.SendMailAsync(message, ct);

            logger.LogInformation("SMTP email sent. To: {To} Subject: {Subject}", toAddress, subject);
        }
        catch (Exception ex)
        {
            // Never let an email failure surface as a 500 to the caller.
            logger.LogError(ex, "SMTP email delivery failed. To: {To} Subject: {Subject}",
                toAddress, subject);
        }
    }
}
