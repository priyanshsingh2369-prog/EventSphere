
namespace EventSphere.API.DTOs;

public class EventResponse
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string Venue { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public int Capacity { get; set; }

    public string Status { get; set; } = string.Empty;

    public int OrganiserId { get; set; }

    public DateTime CreatedAt { get; set; }
}
