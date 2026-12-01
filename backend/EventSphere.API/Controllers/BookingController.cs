
using EventSphere.API.DTOs;
using EventSphere.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EventSphere.API.Controllers;

[ApiController]
[Route("api/bookings")]
[Authorize(Roles = "PARTICIPANT")]
public class BookingController : ControllerBase
{
    private readonly BookingService _bookingService;

    public BookingController(BookingService bookingService)
    {
        _bookingService = bookingService;
    }

    // Book an event - Participants only
    [HttpPost]
    public async Task<IActionResult> CreateBooking(
        CreateBookingRequest request)
    {
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out int participantId))
            return Unauthorized();

        try
        {
            var booking = await _bookingService.CreateAsync(
                request, participantId);

            return StatusCode(201, new
            {
                message = "Event booked successfully!",
                bookingId = booking.Id,
                eventId = booking.EventId,
                participantId = booking.ParticipantId,
                bookingDate = booking.BookingDate,
                status = booking.Status
            });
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
// View my bookings - Participants only
[HttpGet("my")]
public async Task<IActionResult> GetMyBookings()
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int participantId))
        return Unauthorized();

    var bookings = await _bookingService.GetMyBookingsAsync(
        participantId);

    var response = bookings.Select(b => new
    {
        bookingId = b.Id,
        eventId = b.EventId,
        eventTitle = b.Event.Title,
        venue = b.Event.Venue,
        startDate = b.Event.StartDate,
        endDate = b.Event.EndDate,
        bookingDate = b.BookingDate,
        status = b.Status
    });

    return Ok(response);
}
// Cancel booking - Participants only
[HttpPatch("{id:int}/cancel")]
public async Task<IActionResult> CancelBooking(int id)
{
    var userIdValue = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (!int.TryParse(userIdValue, out int participantId))
        return Unauthorized();

    try
    {
        var booking = await _bookingService.CancelAsync(
            id, participantId);

        if (booking == null)
            return NotFound(new
            {
                message = "Booking not found."
            });

        return Ok(new
        {
            message = "Booking cancelled successfully!",
            bookingId = booking.Id,
            eventId = booking.EventId,
            status = booking.Status
        });
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
}
