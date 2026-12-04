using EventSphere.API.DTOs;
using EventSphere.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService) => _authService = authService;

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        try
        {
            var user = await _authService.RegisterAsync(request);
            if (user == null)
                return Conflict(new { message = "Email already registered." });

            return StatusCode(201, new
            {
                message = "Registration saved. A 6-digit verification code has been sent to your email.",
                email = user.Email,
                requiresVerification = true,
                expiresInMinutes = 10
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(503, new
            {
                message = "Your account was created, but the verification email could not be sent. Configure Gmail SMTP and use resend code.",
                detail = ex.Message,
                requiresVerification = true,
                email = request.Email.Trim().ToLowerInvariant()
            });
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "Unable to register with this email." });
        }
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail(VerifyEmailRequest request)
    {
        try
        {
            bool verified = await _authService.VerifyEmailAsync(request);
            if (!verified) return BadRequest(new { message = "Invalid email or verification request." });
            return Ok(new { message = "Email verified successfully. You can now log in." });
        }
        catch (InvalidOperationException ex)
{
    return StatusCode(503, new
    {
        message = "Unable to send verification email. Please try again later."
    });
}
    }

    [HttpPost("resend-code")]
    public async Task<IActionResult> ResendCode(ResendVerificationRequest request)
    {
        try
        {
            await _authService.ResendVerificationCodeAsync(request);
            return Ok(new { message = "A new verification code has been sent. It expires in 10 minutes." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
	[HttpPost("forgot-password")]
public async Task<IActionResult> ForgotPassword(
    ForgotPasswordRequest request)
{
    try
    {
        await _authService.RequestPasswordResetAsync(request.Email);

        return Ok(new
        {
            message = "If an eligible account exists for this email, a password reset code will be sent."
        });
    }
    catch (InvalidOperationException)
    {
        return StatusCode(503, new
        {
            message = "Unable to send the reset email right now. Please try again later."
        });
    }
}

[HttpPost("verify-reset-code")]
public async Task<IActionResult> VerifyPasswordResetCode(
    VerifyPasswordResetCodeRequest request)
{
    try
    {
        string? resetToken =
            await _authService.VerifyPasswordResetCodeAsync(request);

        if (resetToken == null)
            return BadRequest(new
            {
                message = "Invalid reset request or verification code."
            });

        return Ok(new
        {
            message = "Code verified. You can now reset your password.",
            resetToken
        });
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}

[HttpPost("reset-password")]
public async Task<IActionResult> ResetPassword(
    ResetPasswordRequest request)
{
    bool reset = await _authService.ResetPasswordAsync(request);

    if (!reset)
        return BadRequest(new
        {
            message = "Invalid or expired password reset session. Start again."
        });

    return Ok(new
    {
        message = "Password changed successfully. Please log in with your new password."
    });
}
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        try
        {
            var result = await _authService.LoginAsync(request);
            if (result == null)
                return Unauthorized(new { message = "Invalid email or password." });
            return Ok(result);
        }
        catch (EmailNotVerifiedException ex)
        {
            return StatusCode(403, new
            {
                code = "EMAIL_NOT_VERIFIED",
                message = ex.Message
            });
        }
    }
}
