using System.ComponentModel.DataAnnotations;

namespace EventSphere.API.DTOs;

public class RegisterRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(8), StringLength(72)]
    public string Password { get; set; } = string.Empty;

    // Only PARTICIPANT or ORGANISER are accepted. SUPER_ADMIN is never public.
    [Required]
    public string AccountType { get; set; } = "PARTICIPANT";

    [StringLength(150)]
    public string? OrganisationName { get; set; }

    [Phone, StringLength(30)]
    public string? OrganisationContactNumber { get; set; }

    [StringLength(80)]
    public string? OrganisationType { get; set; }
}
