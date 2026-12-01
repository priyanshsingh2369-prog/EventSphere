
using EventSphere.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public HealthController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        bool connected =
            await _context.Database.CanConnectAsync();

        return Ok(new
        {
            application = "EventSphere",
            status = "Running",
            database = connected ? "Connected" : "Disconnected"
        });
    }
}
