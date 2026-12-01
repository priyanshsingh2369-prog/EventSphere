
using EventSphere.API.Data;
using EventSphere.API.DTOs;
using EventSphere.API.Enums;
using Microsoft.EntityFrameworkCore;

namespace EventSphere.API.Services;

public class AdminService
{
    private readonly ApplicationDbContext _context;

    public AdminService(ApplicationDbContext context)
    {
        _context = context;
    }

    // 1. Get all users (never return password hashes)
    public async Task<List<AdminUserResponse>> GetAllUsersAsync()
    {
        return await _context.Users
            .AsNoTracking()
            .OrderBy(u => u.Id)
            .Select(u => new AdminUserResponse
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Role = u.Role.ToString(),
                CreatedAt = u.CreatedAt
            })
            .ToListAsync();
    }

    // 2. Get all events, including drafts and cancelled events
    public async Task<List<EventSphere.API.Models.Event>>
        GetAllEventsAsync()
    {
        return await _context.Events
            .AsNoTracking()
            .OrderByDescending(e => e.CreatedAt)
            .ToListAsync();
    }

    // 3. Get all bookings
    public async Task<List<AdminBookingResponse>>
        GetAllBookingsAsync()
    {
        return await _context.Bookings
            .AsNoTracking()
            .OrderByDescending(b => b.BookingDate)
            .Select(b => new AdminBookingResponse
            {
                BookingId = b.Id,
                EventId = b.EventId,
                EventTitle = b.Event.Title,
                ParticipantId = b.ParticipantId,
                ParticipantName = b.Participant.Name,
                BookingDate = b.BookingDate,
                Status = b.Status
            })
            .ToListAsync();
    }

    // 4. Get dashboard statistics
    public async Task<AdminDashboardResponse>
        GetDashboardAsync()
    {
        return new AdminDashboardResponse
        {
            TotalUsers = await _context.Users.CountAsync(),

            TotalEvents = await _context.Events.CountAsync(),

            PublishedEvents = await _context.Events.CountAsync(
                e => e.Status == EventStatus.PUBLISHED),

            DraftEvents = await _context.Events.CountAsync(
                e => e.Status == EventStatus.DRAFT),

            CancelledEvents = await _context.Events.CountAsync(
                e => e.Status == EventStatus.CANCELLED),

            TotalBookings = await _context.Bookings.CountAsync(),

            ConfirmedBookings = await _context.Bookings.CountAsync(
                b => b.Status == "CONFIRMED"),

            CancelledBookings = await _context.Bookings.CountAsync(
                b => b.Status == "CANCELLED")
        };
    }

    // 5. Change a user's role
    public async Task<AdminUserResponse?> UpdateUserRoleAsync(
        int targetUserId,
        string requestedRole,
        int currentAdminId)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == targetUserId);

        if (user == null)
            return null;

        if (targetUserId == currentAdminId)
            throw new InvalidOperationException(
                "You cannot change your own role.");

        if (!Enum.TryParse<UserRole>(
                requestedRole, true, out var newRole) ||
            !Enum.IsDefined(typeof(UserRole), newRole))
        {
            throw new InvalidOperationException(
                "Invalid user role.");
        }

        if (user.Role == newRole)
            throw new InvalidOperationException(
                "The user already has this role.");

        // Protect the last Super Admin
        if (user.Role == UserRole.SUPER_ADMIN &&
            newRole != UserRole.SUPER_ADMIN)
        {
            int adminCount = await _context.Users.CountAsync(
                u => u.Role == UserRole.SUPER_ADMIN);

            if (adminCount <= 1)
                throw new InvalidOperationException(
                    "Cannot change the role of the last Super Admin.");
        }

        // An organiser who owns events cannot be demoted
        if (user.Role == UserRole.ORGANISER &&
            newRole != UserRole.ORGANISER)
        {
            bool hasEvents = await _context.Events
                .AnyAsync(e => e.OrganiserId == targetUserId);

            if (hasEvents)
                throw new InvalidOperationException(
                    "This organiser owns events. Reassign or remove those events first.");
        }

        user.Role = newRole;

        await _context.SaveChangesAsync();

        return new AdminUserResponse
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            CreatedAt = user.CreatedAt
        };
    }

    // 6. Delete a user safely
    public async Task<bool> DeleteUserAsync(
        int targetUserId,
        int currentAdminId)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == targetUserId);

        if (user == null)
            return false;

        if (targetUserId == currentAdminId)
            throw new InvalidOperationException(
                "You cannot delete your own account.");

        // Protect the last Super Admin
        if (user.Role == UserRole.SUPER_ADMIN)
        {
            int adminCount = await _context.Users.CountAsync(
                u => u.Role == UserRole.SUPER_ADMIN);

            if (adminCount <= 1)
                throw new InvalidOperationException(
                    "Cannot delete the last Super Admin.");
        }

        // Do not delete users who own events
        bool hasEvents = await _context.Events
            .AnyAsync(e => e.OrganiserId == targetUserId);

        if (hasEvents)
            throw new InvalidOperationException(
                "This user owns events. Reassign or remove those events first.");

        // Preserve booking history
        bool hasBookings = await _context.Bookings
            .AnyAsync(b => b.ParticipantId == targetUserId);

        if (hasBookings)
            throw new InvalidOperationException(
                "This user has booking history and cannot be deleted.");

        _context.Users.Remove(user);

        await _context.SaveChangesAsync();

        return true;
    }

}
