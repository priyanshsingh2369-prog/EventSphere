using System.ComponentModel.DataAnnotations;

namespace EventSphere.API.DTOs;

public class ResendVerificationRequest
{
    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = string.Empty;
}
