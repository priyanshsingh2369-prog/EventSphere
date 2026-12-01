
using EventSphere.API.DTOs;
using EventSphere.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/events")]
public class EventController : ControllerBase
{
    private readonly EventService _eventService;

    public EventController(EventService eventService)
    {
        _eventService = eventService;
    }

    // Create event - Organiser and Super Admin
    [HttpPost]
    [Authorize(Roles = "SUPER_ADMIN,ORGANISER")]
    public async Task<IActionResult> CreateEvent(
        CreateEventRequest request)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userId, out int organiserId))
            return Unauthorized();

        try
        {
            var createdEvent = await _eventService.CreateAsync(
                request, organiserId);

            return StatusCode(201, MapResponse(createdEvent));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

	


// Update event - Organiser and Super Admin
[HttpPut("{id:int}")]
[Authorize(Roles = "SUPER_ADMIN,ORGANISER")]
public async Task<IActionResult> UpdateEvent(
    int id,
    UpdateEventRequest request)
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int userId))
        return Unauthorized();

    bool isSuperAdmin = User.IsInRole("SUPER_ADMIN");

    try
    {
        var updatedEvent = await _eventService.UpdateAsync(
            id, request, userId, isSuperAdmin);

        if (updatedEvent == null)
        {
            return NotFound(new
            {
                message = "Event not found."
            });
        }

        return Ok(new
        {
            message = "Event updated successfully!",
            id = updatedEvent.Id,
            title = updatedEvent.Title,
            status = updatedEvent.Status.ToString()
        });
    }
    catch (UnauthorizedAccessException)
    {
        return Forbid();
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
    catch (ArgumentException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}

	// Publish event - Organiser and Super Admin
[HttpPatch("{id:int}/publish")]
[Authorize(Roles = "SUPER_ADMIN,ORGANISER")]
public async Task<IActionResult> PublishEvent(int id)
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int userId))
        return Unauthorized();

    bool isSuperAdmin = User.IsInRole("SUPER_ADMIN");

    try
    {
        var publishedEvent = await _eventService.PublishAsync(
            id, userId, isSuperAdmin);

        if (publishedEvent == null)
            return NotFound(new
            {
                message = "Event not found."
            });

        return Ok(new
        {
            message = "Event published successfully!",
            id = publishedEvent.Id,
            title = publishedEvent.Title,
            status = publishedEvent.Status.ToString()
        });
    }
    catch (UnauthorizedAccessException)
    {
        return Forbid();
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
    catch (ArgumentException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}



// Cancel event - Organiser and Super Admin
[HttpPatch("{id:int}/cancel")]
[Authorize(Roles = "SUPER_ADMIN,ORGANISER")]
public async Task<IActionResult> CancelEvent(int id)
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int userId))
        return Unauthorized();

    bool isSuperAdmin = User.IsInRole("SUPER_ADMIN");

    try
    {
        var cancelledEvent = await _eventService.CancelAsync(
            id, userId, isSuperAdmin);

        if (cancelledEvent == null)
            return NotFound(new
            {
                message = "Event not found."
            });

        return Ok(new
        {
            message = "Event cancelled successfully!",
            id = cancelledEvent.Id,
            title = cancelledEvent.Title,
            status = cancelledEvent.Status.ToString()
        });
    }
    catch (UnauthorizedAccessException)
    {
        return Forbid();
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}


// View own events - Organiser and Super Admin
[HttpGet("my")]
[Authorize(Roles = "SUPER_ADMIN,ORGANISER")]
public async Task<IActionResult> GetMyEvents()
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int userId))
        return Unauthorized();

    bool isSuperAdmin = User.IsInRole("SUPER_ADMIN");

    var events = await _eventService.GetMyEventsAsync(
        userId, isSuperAdmin);

    return Ok(events.Select(MapResponse));
}


    // View all published events - Public
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetEvents()
    {
        var events = await _eventService.GetPublishedEventsAsync();

        return Ok(events.Select(MapResponse));
    }

    // View one published event - Public
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetEventById(int id)
    {
        var eventItem =
            await _eventService.GetPublishedEventByIdAsync(id);

        if (eventItem == null)
            return NotFound(new { message = "Event not found." });

        return Ok(MapResponse(eventItem));
    }

    private static EventResponse MapResponse(
        EventSphere.API.Models.Event eventItem)
    {
        return new EventResponse
        {
            Id = eventItem.Id,
            Title = eventItem.Title,
            Description = eventItem.Description,
            Venue = eventItem.Venue,
            StartDate = eventItem.StartDate,
            EndDate = eventItem.EndDate,
            Capacity = eventItem.Capacity,
            Status = eventItem.Status.ToString(),
            OrganiserId = eventItem.OrganiserId,
            CreatedAt = eventItem.CreatedAt
        };
    }
}
