
using System.ComponentModel.DataAnnotations;

namespace EventSphere.API.DTOs;

public class UpdateUserRoleRequest
{
    [Required]
    public string Role { get; set; } = string.Empty;
}
