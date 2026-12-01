namespace EventSphere.API.DTOs;

public class AdminDashboardResponse
{
    public int TotalUsers { get; set; }

    public int TotalEvents { get; set; }
    public int PublishedEvents { get; set; }
    public int DraftEvents { get; set; }
    public int CancelledEvents { get; set; }

    public int TotalBookings { get; set; }
    public int ConfirmedBookings { get; set; }
    public int CancelledBookings { get; set; }
}