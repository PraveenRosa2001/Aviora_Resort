//namespace AvioraResort.Security;

///// <summary>
///// BCrypt wrapper (NuGet: BCrypt.Net-Next).
///// The salt is generated per password and stored inside the hash string,
///// which is why dbo.Users has no separate salt column.
///// </summary>
//public class PasswordHasher : IPasswordHasher
//{
//    private const int WorkFactor = 11;

//    public string Hash(string plainPassword) =>
//        BCrypt.Net.BCrypt.HashPassword(plainPassword, WorkFactor);

//    public bool Verify(string plainPassword, string storedHash)
//    {
//        try
//        {
//            return BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
//        }
//        catch (BCrypt.Net.SaltParseException)
//        {
//            return false;   // corrupt or truncated hash in the database
//        }
//    }
//}

using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace AvioraResort.Security;

// Keep the project's interface. Only the ASP.NET Core Identity V3 format is written.
// Older BCrypt rows remain readable without changing them during a login.
public sealed class PasswordHasher : IPasswordHasher
{
    private const string Prefix = "AV4:";
    private static readonly object Subject = new();
    private readonly Microsoft.AspNetCore.Identity.PasswordHasher<object> _hasher =
        new(Options.Create(new PasswordHasherOptions
        {
            CompatibilityMode = PasswordHasherCompatibilityMode.IdentityV3,
            IterationCount = 220_000
        }));
    private readonly string _dummy;
    public PasswordHasher() => _dummy = Hash(Guid.NewGuid().ToString("N"));
    public string Hash(string plainPassword) => Prefix + _hasher.HashPassword(Subject, plainPassword);

    public bool Verify(string plainPassword, string storedHash)
    {
        if (string.IsNullOrEmpty(plainPassword) || plainPassword.Length > 512) return false;
        try
        {
            if (storedHash.StartsWith("$2", StringComparison.Ordinal) && storedHash.Length == 60)
                return BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
            var validFormat = storedHash.StartsWith(Prefix, StringComparison.Ordinal);
            var encoded = (validFormat ? storedHash : _dummy)[Prefix.Length..];
            var result = _hasher.VerifyHashedPassword(Subject, encoded, plainPassword);
            return validFormat && result != PasswordVerificationResult.Failed;
        }
        catch (Exception e) when (e is FormatException or ArgumentException or BCrypt.Net.SaltParseException)
        {
            return false;
        }
    }
}

