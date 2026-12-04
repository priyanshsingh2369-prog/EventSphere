using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using EventSphere.API.Enums;

namespace EventSphere.API.Models;

[Table("users")]
public class User
{
    [Key]
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public UserRole Role { get; set; } = UserRole.PARTICIPANT;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Existing accounts remain verified through the migration default.
    // New registrations explicitly set this to false.
    public bool IsEmailVerified { get; set; } = true;

    [MaxLength(100)]
    public string? EmailVerificationCodeHash { get; set; }

    public DateTime? EmailVerificationCodeExpiresAt { get; set; }

    public DateTime? LastVerificationEmailSentAt { get; set; }

    public int EmailVerificationAttempts { get; set; } = 0;

    [MaxLength(150)]
    public string? OrganisationName { get; set; }

    [MaxLength(30)]
    public string? OrganisationContactNumber { get; set; }

    [MaxLength(80)]
    public string? OrganisationType { get; set; }
	// Password reset security fields
[MaxLength(100)]
public string? PasswordResetCodeHash { get; set; }

public DateTime? PasswordResetCodeExpiresAt { get; set; }

public DateTime? LastPasswordResetEmailSentAt { get; set; }

public int PasswordResetAttempts { get; set; } = 0;

[MaxLength(100)]
public string? PasswordResetTokenHash { get; set; }

public DateTime? PasswordResetTokenExpiresAt { get; set; }

}
