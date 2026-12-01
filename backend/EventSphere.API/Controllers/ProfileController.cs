
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/profile")]
[Authorize]
public class ProfileController : ControllerBase
{
    [HttpGet("me")]
    public IActionResult GetMyProfile()
    {
        var userId = User.FindFirst(
            ClaimTypes.NameIdentifier)?.Value;

        var name = User.FindFirst(
            ClaimTypes.Name)?.Value;

        var email = User.FindFirst(
            ClaimTypes.Email)?.Value;

        var role = User.FindFirst(
            ClaimTypes.Role)?.Value;

        return Ok(new
        {
            message = "Authenticated successfully!",
            userId,
            name,
            email,
            role
        });
    }
}
