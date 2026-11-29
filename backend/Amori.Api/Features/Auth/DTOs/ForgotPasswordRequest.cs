namespace Amori.Api.Features.Auth.DTOs;

public sealed class ForgotPasswordRequest
{
    public string Email { get; init; } = string.Empty;
}
