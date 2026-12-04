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

    public async Task SendVerificationCodeAsync(string recipientEmail, string recipientName, string code)
    {
        string host = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";
        int port = int.TryParse(_configuration["Email:SmtpPort"], out int configuredPort)
            ? configuredPort : 587;
        string username = _configuration["Email:Username"] ?? string.Empty;
        string password = _configuration["Email:Password"] ?? string.Empty;
        string fromAddress = _configuration["Email:FromAddress"] ?? username;
        string fromName = _configuration["Email:FromName"] ?? "EventSphere";

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password) ||
            string.IsNullOrWhiteSpace(fromAddress))
        {
            throw new InvalidOperationException(
                "Gmail SMTP is not configured. Add Email:Username, Email:Password and Email:FromAddress settings.");
        }

        using var message = new MailMessage
        {
            From = new MailAddress(fromAddress, fromName),
            Subject = "Your EventSphere email verification code",
            IsBodyHtml = true,
            Body = $"""
                <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
                  <h2>Welcome to EventSphere, {WebUtility.HtmlEncode(recipientName)}!</h2>
                  <p>Use this verification code to confirm your email address:</p>
                  <div style="font-size:30px;font-weight:bold;letter-spacing:8px;padding:18px;background:#f2f4f7;text-align:center">{code}</div>
                  <p>This code expires in <b>10 minutes</b>. Do not share it with anyone.</p>
                  <p>If you did not create an EventSphere account, you can ignore this email.</p>
                </div>
                """
        };
        message.To.Add(new MailAddress(recipientEmail));

        using var client = new SmtpClient(host, port)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(username, password)
        };

        await client.SendMailAsync(message);
    }
}
