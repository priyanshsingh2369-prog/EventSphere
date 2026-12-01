
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using EventSphere.API.Enums;

namespace EventSphere.API.Models;

[Table("events")]
public class Event
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [MaxLength(250)]
    public string Venue { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    [Range(1, 100000)]
    public int Capacity { get; set; }

    [Required]
    public EventStatus Status { get; set; } = EventStatus.DRAFT;

    [Required]
    public int OrganiserId { get; set; }

    [ForeignKey(nameof(OrganiserId))]
    public User? Organiser { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
