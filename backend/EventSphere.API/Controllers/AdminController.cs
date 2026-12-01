using EventSphere.API.DTOs;
using System.Security.Claims;
using EventSphere.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "SUPER_ADMIN")]
public class AdminController : ControllerBase
{
    private readonly AdminService _adminService;

    public AdminController(AdminService adminService)
    {
        _adminService = adminService;
    }

    // 1. Get all registered users
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _adminService.GetAllUsersAsync();

        return Ok(users);
    }

    // 2. Get all events
    [HttpGet("events")]
    public async Task<IActionResult> GetAllEvents()
    {
        var events = await _adminService.GetAllEventsAsync();

        var response = events.Select(e => new
        {
            id = e.Id,
            title = e.Title,
            description = e.Description,
            venue = e.Venue,
            startDate = e.StartDate,
            endDate = e.EndDate,
            capacity = e.Capacity,
            status = e.Status.ToString(),
            organiserId = e.OrganiserId,
            createdAt = e.CreatedAt
        });

        return Ok(response);
    }

    // 3. Get all bookings
    [HttpGet("bookings")]
    public async Task<IActionResult> GetAllBookings()
    {
        var bookings = await _adminService.GetAllBookingsAsync();

        return Ok(bookings);
    }

    // 4. Get dashboard statistics
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard()
    {
        var dashboard = await _adminService.GetDashboardAsync();

        return Ok(dashboard);
    }

    // 5. Change a user's role
    [HttpPut("users/{id:int}/role")]
    public async Task<IActionResult> UpdateUserRole(
        int id,
        UpdateUserRoleRequest request)
    {
        var adminIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(adminIdValue, out int adminId))
            return Unauthorized();

        try
        {
            var updatedUser =
                await _adminService.UpdateUserRoleAsync(
                    id, request.Role, adminId);

            if (updatedUser == null)
                return NotFound(new {
                    message = "User not found."
                });

            return Ok(new {
                message = "User role updated successfully.",
                user = updatedUser
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new {
                message = ex.Message
            });
        }
    }

    // 6. Delete a user
    [HttpDelete("users/{id:int}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var adminIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(adminIdValue, out int adminId))
            return Unauthorized();

        try
        {
            bool deleted = await _adminService.DeleteUserAsync(
                id, adminId);

            if (!deleted)
                return NotFound(new {
                    message = "User not found."
                });

            return Ok(new {
                message = "User deleted successfully."
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new {
                message = ex.Message
            });
        }
    }

}
