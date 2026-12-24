//using System.ComponentModel.DataAnnotations;

//namespace AvioraResort.Models.DTOs;

//public class ChangePasswordRequestDto
//{
//    [Required] public string CurrentPassword { get; set; } = string.Empty;
//    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
//}


using System.ComponentModel.DataAnnotations;

namespace AvioraResort.Models.DTOs;

public class ChangePasswordRequestDto
{
    [Required, MaxLength(512)] public string CurrentPassword { get; set; } = string.Empty;
    [Required, MinLength(15), MaxLength(128)] public string NewPassword { get; set; } = string.Empty;
}
