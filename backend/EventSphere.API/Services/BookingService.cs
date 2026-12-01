
using EventSphere.API.Data;
using EventSphere.API.DTOs;
using EventSphere.API.Enums;
using EventSphere.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Services;

public class BookingService
{
    private readonly ApplicationDbContext _context;

    public BookingService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Booking> CreateAsync(
        CreateBookingRequest request,
        int participantId)
    {
        // Use a transaction to protect capacity from concurrent bookings.
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            // Lock the event row until this transaction completes.
            var eventItem = await _context.Events
                .FromSqlInterpolated(
                    $"SELECT * FROM events WHERE Id = {request.EventId} FOR UPDATE")
                .FirstOrDefaultAsync();

            if (eventItem == null)
                throw new KeyNotFoundException("Event not found.");

            if (eventItem.Status != EventStatus.PUBLISHED)
                throw new InvalidOperationException(
                    "This event is not available for booking.");

            if (eventItem.StartDate <= DateTime.UtcNow)
                throw new InvalidOperationException(
                    "Booking is closed because the event has started.");

            // Prevent duplicate active bookings.
            bool alreadyBooked = await _context.Bookings.AnyAsync(b =>
                b.EventId == request.EventId &&
                b.ParticipantId == participantId &&
                b.Status == "CONFIRMED");

            if (alreadyBooked)
                throw new InvalidOperationException(
                    "You have already booked this event.");

            // Count currently confirmed bookings.
            int confirmedBookings = await _context.Bookings.CountAsync(b =>
                b.EventId == request.EventId &&
                b.Status == "CONFIRMED");

            if (confirmedBookings >= eventItem.Capacity)
                throw new InvalidOperationException(
                    "Sorry, this event is fully booked.");

            var booking = new Booking
            {
                EventId = request.EventId,
                ParticipantId = participantId,
                BookingDate = DateTime.UtcNow,
                Status = "CONFIRMED"
            };

            _context.Bookings.Add(booking);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return booking;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
public async Task<List<Booking>> GetMyBookingsAsync(int participantId)
{
    return await _context.Bookings
        .AsNoTracking()
        .Include(b => b.Event)
        .Where(b => b.ParticipantId == participantId)
        .OrderByDescending(b => b.BookingDate)
        .ToListAsync();
}
public async Task<Booking?> CancelAsync(
    int bookingId,
    int participantId)
{
    var booking = await _context.Bookings
        .FirstOrDefaultAsync(b =>
            b.Id == bookingId &&
            b.ParticipantId == participantId);

    if (booking == null)
        return null;

    if (booking.Status == "CANCELLED")
        throw new InvalidOperationException(
            "This booking is already cancelled.");

    booking.Status = "CANCELLED";

    await _context.SaveChangesAsync();

    return booking;
}
}
