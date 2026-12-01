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

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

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
                message = "Registration successful!",
                user = new
                {
                    user.Id,
                    user.Name,
                    user.Email,
                    role = user.Role.ToString(),
                    user.CreatedAt
                }
            });
        }
        catch (DbUpdateException)
        {
            return Conflict(new
            {
                message = "Unable to register with this email."
            });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);

        if (result == null)
        {
            return Unauthorized(new
            {
                message = "Invalid email or password."
            });
        }

        return Ok(result);
    }
}