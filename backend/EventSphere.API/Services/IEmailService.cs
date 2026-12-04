namespace EventSphere.API.Services;

public interface IEmailService
{
    Task SendVerificationCodeAsync(
        string recipientEmail,
        string recipientName,
        string code);

    Task SendPasswordResetCodeAsync(
        string recipientEmail,
        string recipientName,
        string code);
}