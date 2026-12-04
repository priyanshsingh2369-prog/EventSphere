using System.Security.Cryptography;
using EventSphere.API.Data;
using EventSphere.API.DTOs;
using EventSphere.API.Enums;
using EventSphere.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Services;

public class AuthService
{
    private static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(10);
    private static readonly TimeSpan ResendCooldown = TimeSpan.FromSeconds(60);
    private const int MaximumVerificationAttempts = 5;

    private readonly ApplicationDbContext _context;
    private readonly JwtService _jwtService;
    private readonly IEmailService _emailService;
private static readonly TimeSpan PasswordResetTokenLifetime =
    TimeSpan.FromMinutes(10);

    public AuthService(ApplicationDbContext context, JwtService jwtService, IEmailService emailService)
    {
        _context = context;
        _jwtService = jwtService;
        _emailService = emailService;
    }

    public async Task<User?> RegisterAsync(RegisterRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        bool exists = await _context.Users.AnyAsync(u => u.Email == email);
        if (exists) return null;

        if (!Enum.TryParse<UserRole>(request.AccountType.Trim(), true, out var role) ||
            (role != UserRole.PARTICIPANT && role != UserRole.ORGANISER))
        {
            throw new ArgumentException("Account type must be PARTICIPANT or ORGANISER.");
        }

        if (role == UserRole.ORGANISER &&
            (string.IsNullOrWhiteSpace(request.OrganisationName) ||
             string.IsNullOrWhiteSpace(request.OrganisationContactNumber) ||
             string.IsNullOrWhiteSpace(request.OrganisationType)))
        {
            throw new ArgumentException("Organisation name, contact number and organisation type are required for organiser registration.");
        }

        string code = GenerateVerificationCode();
        var user = new User
        {
            Name = request.Name.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = role,
            CreatedAt = DateTime.UtcNow,
            IsEmailVerified = false,
            EmailVerificationCodeHash = BCrypt.Net.BCrypt.HashPassword(code),
            EmailVerificationCodeExpiresAt = DateTime.UtcNow.Add(CodeLifetime),
            LastVerificationEmailSentAt = DateTime.UtcNow,
            EmailVerificationAttempts = 0,
            OrganisationName = role == UserRole.ORGANISER ? request.OrganisationName!.Trim() : null,
            OrganisationContactNumber = role == UserRole.ORGANISER ? request.OrganisationContactNumber!.Trim() : null,
            OrganisationType = role == UserRole.ORGANISER ? request.OrganisationType!.Trim() : null
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Account remains saved but unverified if SMTP is temporarily unavailable.
        // The user can request another code using the resend endpoint.
        await _emailService.SendVerificationCodeAsync(user.Email, user.Name, code);
        return user;
    }

    public async Task<bool> VerifyEmailAsync(VerifyEmailRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return false;
        if (user.IsEmailVerified) return true;

        if (user.EmailVerificationAttempts >= MaximumVerificationAttempts)
            throw new InvalidOperationException("Too many incorrect attempts. Request a new verification code.");

        if (user.EmailVerificationCodeExpiresAt == null || user.EmailVerificationCodeExpiresAt <= DateTime.UtcNow)
            throw new InvalidOperationException("Verification code has expired. Request a new code.");

        if (string.IsNullOrWhiteSpace(user.EmailVerificationCodeHash) ||
            !BCrypt.Net.BCrypt.Verify(request.Code, user.EmailVerificationCodeHash))
        {
            user.EmailVerificationAttempts++;
            await _context.SaveChangesAsync();
            int remaining = MaximumVerificationAttempts - user.EmailVerificationAttempts;
            throw new InvalidOperationException($"Incorrect verification code. {remaining} attempt(s) remaining.");
        }

        user.IsEmailVerified = true;
        ClearVerificationCode(user);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task ResendVerificationCodeAsync(ResendVerificationRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) throw new KeyNotFoundException("No account was found for this email address.");
        if (user.IsEmailVerified) throw new InvalidOperationException("This email address is already verified.");

        DateTime now = DateTime.UtcNow;
        if (user.LastVerificationEmailSentAt.HasValue)
        {
            var nextAllowed = user.LastVerificationEmailSentAt.Value.Add(ResendCooldown);
            if (nextAllowed > now)
            {
                int seconds = (int)Math.Ceiling((nextAllowed - now).TotalSeconds);
                throw new InvalidOperationException($"Please wait {seconds} seconds before requesting another code.");
            }
        }

        string code = GenerateVerificationCode();
        user.EmailVerificationCodeHash = BCrypt.Net.BCrypt.HashPassword(code);
        user.EmailVerificationCodeExpiresAt = now.Add(CodeLifetime);
        user.LastVerificationEmailSentAt = now;
        user.EmailVerificationAttempts = 0;
        await _context.SaveChangesAsync();

        await _emailService.SendVerificationCodeAsync(user.Email, user.Name, code);
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return null;

        bool validPassword = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
        if (!validPassword) return null;
        if (!user.IsEmailVerified) throw new EmailNotVerifiedException();

        return _jwtService.GenerateToken(user);
    }

    private static string GenerateVerificationCode() =>
        RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

    private static void ClearVerificationCode(User user)
    {
        user.EmailVerificationCodeHash = null;
        user.EmailVerificationCodeExpiresAt = null;
        user.LastVerificationEmailSentAt = null;
        user.EmailVerificationAttempts = 0;
    }
public async Task RequestPasswordResetAsync(string email)
{
    email = email.Trim().ToLowerInvariant();

    var user = await _context.Users
        .FirstOrDefaultAsync(u => u.Email == email);

    // Do not reveal whether an email is registered.
    if (user == null || !user.IsEmailVerified)
        return;

    DateTime now = DateTime.UtcNow;

    if (user.LastPasswordResetEmailSentAt.HasValue)
    {
        DateTime nextAllowed =
            user.LastPasswordResetEmailSentAt.Value.Add(ResendCooldown);

        if (nextAllowed > now)
            return;
    }

    string code = GenerateVerificationCode();

    user.PasswordResetCodeHash =
        BCrypt.Net.BCrypt.HashPassword(code);

    user.PasswordResetCodeExpiresAt = now.Add(CodeLifetime);
    user.LastPasswordResetEmailSentAt = now;
    user.PasswordResetAttempts = 0;

    user.PasswordResetTokenHash = null;
    user.PasswordResetTokenExpiresAt = null;

    await _context.SaveChangesAsync();

    await _emailService.SendPasswordResetCodeAsync(
        user.Email,
        user.Name,
        code);
}

public async Task<string?> VerifyPasswordResetCodeAsync(
    VerifyPasswordResetCodeRequest request)
{
    string email = request.Email.Trim().ToLowerInvariant();

    var user = await _context.Users
        .FirstOrDefaultAsync(u => u.Email == email);

    if (user == null || !user.IsEmailVerified)
        return null;

    if (user.PasswordResetAttempts >= MaximumVerificationAttempts)
        throw new InvalidOperationException(
            "Too many incorrect attempts. Request a new reset code.");

    if (user.PasswordResetCodeExpiresAt == null ||
        user.PasswordResetCodeExpiresAt <= DateTime.UtcNow)
    {
        throw new InvalidOperationException(
            "Password reset code expired. Request a new code.");
    }

    if (string.IsNullOrWhiteSpace(user.PasswordResetCodeHash) ||
        !BCrypt.Net.BCrypt.Verify(
            request.Code,
            user.PasswordResetCodeHash))
    {
        user.PasswordResetAttempts++;
        await _context.SaveChangesAsync();

        int remaining =
            MaximumVerificationAttempts - user.PasswordResetAttempts;

        throw new InvalidOperationException(
            $"Incorrect code. {remaining} attempt(s) remaining.");
    }

    // Generate an unpredictable, one-time reset token.
    string resetToken =
        Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));

    user.PasswordResetTokenHash =
        BCrypt.Net.BCrypt.HashPassword(resetToken);

    user.PasswordResetTokenExpiresAt =
        DateTime.UtcNow.Add(PasswordResetTokenLifetime);

    // OTP cannot be reused after successful verification.
    user.PasswordResetCodeHash = null;
    user.PasswordResetCodeExpiresAt = null;
    user.LastPasswordResetEmailSentAt = null;
    user.PasswordResetAttempts = 0;

    await _context.SaveChangesAsync();

    return resetToken;
}

public async Task<bool> ResetPasswordAsync(
    ResetPasswordRequest request)
{
    var users = await _context.Users
        .Where(u => u.PasswordResetTokenHash != null &&
                    u.PasswordResetTokenExpiresAt > DateTime.UtcNow)
        .ToListAsync();

    var user = users.FirstOrDefault(u =>
        BCrypt.Net.BCrypt.Verify(
            request.ResetToken,
            u.PasswordResetTokenHash));

    if (user == null)
        return false;

    user.PasswordHash =
        BCrypt.Net.BCrypt.HashPassword(request.NewPassword);

    // Invalidate the reset token and all reset-code state.
    user.PasswordResetTokenHash = null;
    user.PasswordResetTokenExpiresAt = null;
    user.PasswordResetCodeHash = null;
    user.PasswordResetCodeExpiresAt = null;
    user.LastPasswordResetEmailSentAt = null;
    user.PasswordResetAttempts = 0;

    await _context.SaveChangesAsync();

    return true;
}
}
