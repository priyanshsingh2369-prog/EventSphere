
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/role")]
public class RoleController : ControllerBase
{
    [HttpGet("admin")]
    [Authorize(Roles = "SUPER_ADMIN")]
    public IActionResult AdminAccess()
    {
        return Ok(new
        {
            message = "Super Admin access granted!"
        });
    }

    [HttpGet("organiser")]
    [Authorize(Roles = "ORGANISER")]
    public IActionResult OrganiserAccess()
    {
        return Ok(new
        {
            message = "Organiser access granted!"
        });
    }

    [HttpGet("participant")]
    [Authorize(Roles = "PARTICIPANT")]
    public IActionResult ParticipantAccess()
    {
        return Ok(new
        {
            message = "Participant access granted!"
        });
    }
}
