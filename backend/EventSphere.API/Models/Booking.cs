using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventSphere.API.Models;

[Table("bookings")]
public class Booking
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int EventId { get; set; }

    [Required]
    public int ParticipantId { get; set; }

    public DateTime BookingDate { get; set; } = DateTime.UtcNow;

    [Required]
    public string Status { get; set; } = "CONFIRMED";

    [ForeignKey(nameof(EventId))]
    public Event Event { get; set; } = null!;

    [ForeignKey(nameof(ParticipantId))]
    public User Participant { get; set; } = null!;
}