
using System.Net;
using System.Net.Mail;

namespace EventSphere.API.Services;

public class GmailEmailService : IEmailService
{
    private readonly IConfiguration _configuration;

    public GmailEmailService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    private SmtpClient CreateSmtpClient()
    {
        string host = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";

        int port = int.TryParse(
            _configuration["Email:SmtpPort"], out int configuredPort)
            ? configuredPort : 587;

        string username = _configuration["Email:Username"] ?? "";
        string password = _configuration["Email:Password"] ?? "";

        if (string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException(
                "Gmail SMTP is not configured. Check Email:Username and Email:Password.");
        }

        return new SmtpClient(host, port)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(username, password)
        };
    }

    private MailMessage CreateEmailMessage(
        string recipientEmail,
        string recipientName,
        string subject,
        string heading,
        string description,
        string code)
    {
        string username = _configuration["Email:Username"] ?? "";
        string fromAddress = _configuration["Email:FromAddress"] ?? username;
        string fromName = _configuration["Email:FromName"] ?? "EventSphere";

        if (string.IsNullOrWhiteSpace(fromAddress))
        {
            throw new InvalidOperationException(
                "Email:FromAddress is not configured.");
        }

        return new MailMessage
        {
            From = new MailAddress(fromAddress, fromName),
            To = { new MailAddress(recipientEmail) },
            Subject = subject,
            IsBodyHtml = true,
            Body = $"""
                <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
                    <h2>{heading}</h2>
                    <p>Hello {WebUtility.HtmlEncode(recipientName)},</p>
                    <p>{description}</p>
                    <div style="font-size:30px;font-weight:bold;letter-spacing:8px;padding:18px;background:#f2f4f7;text-align:center">
                        {WebUtility.HtmlEncode(code)}
                    </div>
                    <p>This code expires in <b>10 minutes</b>.</p>
                    <p>Do not share this code with anyone.</p>
                    <p>If you did not request this, you can ignore this email.</p>
                    <p>Regards,<br/>EventSphere Team</p>
                </div>
                """
        };
    }

    public async Task SendVerificationCodeAsync(
        string recipientEmail,
        string recipientName,
        string code)
    {
        using var message = CreateEmailMessage(
            recipientEmail,
            recipientName,
            "Your EventSphere email verification code",
            $"Welcome to EventSphere, {WebUtility.HtmlEncode(recipientName)}!",
            "Use this verification code to confirm your email address:",
            code);

        using var client = CreateSmtpClient();

        await client.SendMailAsync(message);
    }

    public async Task SendPasswordResetCodeAsync(
        string recipientEmail,
        string recipientName,
        string code)
    {
        using var message = CreateEmailMessage(
            recipientEmail,
            recipientName,
            "EventSphere password reset code",
            "Password reset request",
            "Use this code to reset your EventSphere password:",
            code);

        using var client = CreateSmtpClient();

        await client.SendMailAsync(message);
    }
}
