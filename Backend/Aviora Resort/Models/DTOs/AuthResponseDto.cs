//namespace AvioraResort.Models.DTOs;

///// <summary>Body returned by a successful login or registration.</summary>
//public class AuthResponseDto
//{
//    public string Token { get; set; } = string.Empty;
//    public DateTime ExpiresAt { get; set; }
//    public UserDto User { get; set; } = new();
//}

using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using AvioraResort.Models.Entities;

namespace AvioraResort.Models.DTOs;

public sealed class AuthResponseDto
{
    public UserDto User { get; }
    [JsonIgnore] internal int AccountId { get; }
    [JsonIgnore] internal byte[] PasswordStamp { get; }

    // Set only by the password sign-in path. Registration and Google use the guest default.
    [JsonIgnore] internal bool PasswordLogin { get; }

    internal AuthResponseDto(User account, UserDto user, bool passwordLogin = false)
    {
        PasswordLogin = passwordLogin;
        AccountId = account.UserId;
        // SQL Server nvarchar uses the same little-endian UTF-16 representation.
        PasswordStamp = SHA256.HashData(Encoding.Unicode.GetBytes(account.PasswordHash));
        User = user;
    }
}