using System.ComponentModel.DataAnnotations;

namespace EventSphere.API.DTOs;

public class ResetPasswordRequest
{
    [Required]
    public string ResetToken { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    [MaxLength(72)]
    public string NewPassword { get; set; } = string.Empty;
}