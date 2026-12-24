//using System.ComponentModel.DataAnnotations;

//namespace AvioraResort.Models.DTOs;

//public class LoginRequestDto
//{
//    [Required(ErrorMessage = "Email address is required")]
//    [EmailAddress(ErrorMessage = "Please enter a valid email address")]
//    public string Email { get; set; } = string.Empty;

//    [Required(ErrorMessage = "Password is required")]
//    public string Password { get; set; } = string.Empty;
//}

using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace AvioraResort.Models.DTOs;

[JsonUnmappedMemberHandlingAttribute(JsonUnmappedMemberHandling.Disallow)]
public class LoginRequestDto
{
    [Required(ErrorMessage = "Email address is required")]
    [MaxLength(150)]
    [EmailAddress(ErrorMessage = "Please enter a valid email address")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required")]
    [MaxLength(512)]
    public string Password { get; set; } = string.Empty;
}