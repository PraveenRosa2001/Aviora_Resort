using System.Globalization;
using System.Security.Cryptography;
using OtpNet;

namespace AvioraResort.Security;

// Provision a different random 20-byte Base32 secret per administrator in the server vault.
// Neither the secret nor a provisioning URI is returned by an API.
public static class AdminSecondFactor
{
    internal static long? Verify(IConfiguration config, int userId, string? code)
    {
        if (userId <= 0 || code is not { Length: 6 } || !code.All(char.IsAsciiDigit)) return null;
        var encoded = config["AdminTotp:" + userId.ToString(CultureInfo.InvariantCulture)]?.Trim().ToUpperInvariant();
        if (encoded is not { Length: 32 } ||
            !encoded.All(c => c is >= 'A' and <= 'Z' or >= '2' and <= '7')) return null;
        var key = Base32Encoding.ToBytes(encoded);
        try
        {
            var verifier = new Totp(key);
            return verifier.VerifyTotp(code, out var counter, new VerificationWindow(previous: 1, future: 0))
                ? counter : null;
        }
        finally { CryptographicOperations.ZeroMemory(key); }
    }
}
