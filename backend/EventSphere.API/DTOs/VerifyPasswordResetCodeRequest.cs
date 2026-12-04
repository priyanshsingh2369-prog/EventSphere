using System.ComponentModel.DataAnnotations;

namespace EventSphere.API.DTOs;

public class VerifyPasswordResetCodeRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{6}$")]
    public string Code { get; set; } = string.Empty;
}