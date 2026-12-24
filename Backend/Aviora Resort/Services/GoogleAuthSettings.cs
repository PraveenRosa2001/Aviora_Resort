// Backend/Aviora Resort/Services/GoogleAuthSettings.cs
using System.Text.RegularExpressions;

namespace AvioraResort.Services;

/// <summary>One public Google web client ID for the config endpoint and token audience.</summary>
public class GoogleAuthSettings
{
    private string _clientId = string.Empty;

    public string ClientId
    {
        get => _clientId;
        set => _clientId = (value ?? string.Empty).Trim();
    }

    // Blank, partial, or malformed settings must never disable audience validation.
    // This is a format check. Ownership is verified by Google and the ID token validator.
    public bool IsConfigured =>
        ClientId.Length is > 0 and <= 256 &&
        Regex.IsMatch(ClientId, @"\A[A-Za-z0-9_-]+\.apps\.googleusercontent\.com\z",
            RegexOptions.CultureInvariant);
}