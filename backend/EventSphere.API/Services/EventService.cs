
using EventSphere.API.Data;
using EventSphere.API.DTOs;
using EventSphere.API.Enums;
using EventSphere.API.Models;
using Microsoft.EntityFrameworkCore;


namespace EventSphere.API.Services;

public class EventService
{
    private readonly ApplicationDbContext _context;

    public EventService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Event> CreateAsync(
        CreateEventRequest request,
        int organiserId)
    {
        if (request.StartDate <= DateTime.UtcNow)
            throw new ArgumentException("Event must start in the future.");

        if (request.EndDate <= request.StartDate)
            throw new ArgumentException("End date must be after start date.");

        var newEvent = new Event
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Venue = request.Venue.Trim(),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Capacity = request.Capacity,
            OrganiserId = organiserId,
            Status = EventStatus.DRAFT,
            CreatedAt = DateTime.UtcNow
        };

        _context.Events.Add(newEvent);

        await _context.SaveChangesAsync();

        return newEvent;
    }

    public async Task<List<Event>> GetPublishedEventsAsync()
    {
        return await _context.Events
            .AsNoTracking()
            .Where(e => e.Status == EventStatus.PUBLISHED)
            .OrderBy(e => e.StartDate)
            .ToListAsync();
    }

    public async Task<Event?> GetPublishedEventByIdAsync(int id)
    {
        return await _context.Events
            .AsNoTracking()
            .FirstOrDefaultAsync(e =>
                e.Id == id &&
                e.Status == EventStatus.PUBLISHED);
    }

public async Task<List<Event>> GetMyEventsAsync(
    int userId,
    bool isSuperAdmin)
{
    var query = _context.Events
        .AsNoTracking()
        .AsQueryable();

    // Super Admin can view all events.
    // Organisers can view only their own events.
    if (!isSuperAdmin)
    {
        query = query.Where(e => e.OrganiserId == userId);
    }

    return await query
        .OrderByDescending(e => e.CreatedAt)
        .ToListAsync();
}

	
public async Task<Event?> UpdateAsync(
    int id,
    UpdateEventRequest request,
    int userId,
    bool isSuperAdmin)
{
    // Find event
    var eventItem = await _context.Events.FindAsync(id);

    if (eventItem == null)
        return null;

    // Check event ownership
    if (!isSuperAdmin && eventItem.OrganiserId != userId)
        throw new UnauthorizedAccessException(
            "You cannot edit another organiser's event.");

    // Only draft events can be edited
    if (eventItem.Status != EventStatus.DRAFT)
        throw new InvalidOperationException(
            "Only draft events can be edited.");

    // Validate dates
    if (request.StartDate <= DateTime.UtcNow)
        throw new ArgumentException(
            "Event must start in the future.");

    if (request.EndDate <= request.StartDate)
        throw new ArgumentException(
            "End date must be after start date.");

    // Update event details
    eventItem.Title = request.Title.Trim();
    eventItem.Description = request.Description.Trim();
    eventItem.Venue = request.Venue.Trim();
    eventItem.StartDate = request.StartDate;
    eventItem.EndDate = request.EndDate;
    eventItem.Capacity = request.Capacity;

    await _context.SaveChangesAsync();

    return eventItem;
}
public async Task<EventSphere.API.Models.Event?> PublishAsync(
    int id,
    int userId,
    bool isSuperAdmin)
{
    var eventItem = await _context.Events.FindAsync(id);

    if (eventItem == null)
        return null;

    // Only the event owner or Super Admin can publish it.
    if (!isSuperAdmin && eventItem.OrganiserId != userId)
        throw new UnauthorizedAccessException(
            "You cannot publish another organiser's event.");

    // Only draft events can be published.
    if (eventItem.Status != EventStatus.DRAFT)
        throw new InvalidOperationException(
            "Only draft events can be published.");

    // Do not publish events whose start date has already passed.
    if (eventItem.StartDate <= DateTime.UtcNow)
        throw new ArgumentException(
            "Event start date must be in the future.");

    eventItem.Status = EventStatus.PUBLISHED;

    await _context.SaveChangesAsync();

    return eventItem;
}
public async Task<Event?> CancelAsync(
    int id,
    int userId,
    bool isSuperAdmin)
{
    // Find event
    var eventItem = await _context.Events.FindAsync(id);

    if (eventItem == null)
        return null;

    // Check ownership
    if (!isSuperAdmin && eventItem.OrganiserId != userId)
        throw new UnauthorizedAccessException(
            "You cannot cancel another organiser's event.");

    // Prevent cancelling an already cancelled event
    if (eventItem.Status == EventStatus.CANCELLED)
        throw new InvalidOperationException(
            "This event is already cancelled.");

    // Change status
    eventItem.Status = EventStatus.CANCELLED;

    await _context.SaveChangesAsync();

    return eventItem;
}

}
