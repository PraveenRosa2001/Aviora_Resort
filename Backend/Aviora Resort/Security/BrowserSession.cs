using System.Data;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using AvioraResort.Models.DTOs;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Options;

namespace AvioraResort.Security;

// Only the opaque secret is in the browser. The database receives a one-way digest.
public sealed class BrowserSession
{
    public const string Scheme = "AvioraSession";
    private const string CookieName = "__Host-AvioraSession";
    private readonly string _database;
    private readonly bool _development;
    public BrowserSession(IConfiguration config, IWebHostEnvironment environment)
    {
        _database = config.GetConnectionString("AvioraDB")!;
        _development = environment.IsDevelopment();
    }

    private CookieOptions Options() => new()
    {
        HttpOnly = true,
        Secure = true,
        IsEssential = true,
        Path = "/",
        // Supports the original HTTP Vite + HTTPS localhost API in development.
        SameSite = _development ? SameSiteMode.None : SameSiteMode.Lax
    };

    internal static byte[]? Digest(HttpRequest request)
    {
        var value = request.Cookies[CookieName];
        if (value is not { Length: 64 } || !value.All(Uri.IsHexDigit)) return null;
        return SHA256.HashData(Convert.FromHexString(value));
    }

    private static SqlCommand Command(SqlConnection db, string name, byte[] digest)
    {
        var sql = new SqlCommand("dbo.usp_AvioraSession_" + name, db)
        { CommandType = CommandType.StoredProcedure, CommandTimeout = 10 };
        sql.Parameters.Add("@SessionHash", SqlDbType.Binary, 32).Value = digest;
        return sql;
    }

    public async Task<bool> StartAsync(HttpContext context, AuthResponseDto principal)
    {
        var staff = string.Equals(principal.User.Role, "admin", StringComparison.OrdinalIgnoreCase);
        var guest = string.Equals(principal.User.Role, "guest", StringComparison.OrdinalIgnoreCase);
        if (!guest && !(staff && principal.PasswordLogin)) return false;
        var secret = RandomNumberGenerator.GetBytes(32);
        var minutes = staff ? 30 : 480;
        var ct = context.RequestAborted;
        await using var db = new SqlConnection(_database);
        await db.OpenAsync(ct);
        await using var command = Command(db, "Start", SHA256.HashData(secret));
        var p = command.Parameters;
        p.Add("@Previous", SqlDbType.Binary, 32).Value = (object?)Digest(context.Request) ?? DBNull.Value;
        p.Add("@UserId", SqlDbType.Int).Value = principal.AccountId;
        p.Add("@ExpectedRole", SqlDbType.NVarChar, 20).Value = principal.User.Role;
        p.Add("@PasswordStamp", SqlDbType.Binary, 32).Value = principal.PasswordStamp;
        p.Add("@PasswordLogin", SqlDbType.Bit).Value = principal.PasswordLogin;
        p.Add("@IpAddress", SqlDbType.NVarChar, 45).Value =
            (object?)context.Connection.RemoteIpAddress?.ToString() ?? DBNull.Value;
        p.Add("@Minutes", SqlDbType.Int).Value = minutes;
        if (await command.ExecuteScalarAsync(ct) is not int count || count != 1) return false;
        var options = Options();
        // A session cookie. SQL enforces the absolute lifetime even after browser session restore.
        context.Response.Cookies.Append(CookieName, Convert.ToHexString(secret), options);
        return true;
    }

    public async Task<ClaimsPrincipal?> ResolveAsync(HttpContext context)
    {
        if (Digest(context.Request) is not { } digest) return null;
        var ct = context.RequestAborted;
        await using var db = new SqlConnection(_database);
        await db.OpenAsync(ct);
        await using var command = Command(db, "Resolve", digest);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.SingleRow, ct);
        if (!await reader.ReadAsync(ct)) return null;
        var role = reader.GetString(3);
        var passwordLogin = reader.GetBoolean(6);
        if (role != "guest" && !(role == "admin" && passwordLogin)) return null;
        var claims = new List<Claim>
        {
            new Claim("uid", reader.GetInt32(0).ToString(System.Globalization.CultureInfo.InvariantCulture)),
            new Claim("userCode", reader.GetString(1)),
            new Claim(ClaimTypes.Name, reader.GetString(2)),
            new Claim(ClaimTypes.Role, role),
            new Claim("viewId", reader.GetGuid(5).ToString("N")),
            new Claim("secondsLeft", reader.GetInt32(4).ToString(System.Globalization.CultureInfo.InvariantCulture))
        };
        if (passwordLogin) claims.Add(new Claim("amr", "pwd"));
        return new ClaimsPrincipal(new ClaimsIdentity(claims, Scheme));
    }

    // Use the same staff boundary in the HTTP and SQL layers.
    public static bool IsStaff(ClaimsPrincipal principal) =>
        principal.Identity is { IsAuthenticated: true, AuthenticationType: Scheme } &&
        principal.IsInRole("admin") && principal.HasClaim("amr", "pwd");

    public async Task EndAsync(HttpContext context)
    {
        if (Digest(context.Request) is not { } digest)
        {
            context.Response.Cookies.Delete(CookieName, Options());
            return;
        }
        // Finish revocation even if the tab closes while signing out.
        using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(12));
        await using var db = new SqlConnection(_database);
        await db.OpenAsync(limit.Token);
        await using var command = Command(db, "End", digest);
        await command.ExecuteNonQueryAsync(limit.Token);
        // Keep the cookie on failure so the retry can revoke the same server-side session.
        context.Response.Cookies.Delete(CookieName, Options());
    }
}

public sealed class BrowserSessionHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    private readonly BrowserSession _sessions;
    public BrowserSessionHandler(IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger, UrlEncoder encoder, BrowserSession sessions)
        : base(options, logger, encoder) => _sessions = sessions;

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var principal = await _sessions.ResolveAsync(Context);
        return principal is null ? AuthenticateResult.NoResult()
            : AuthenticateResult.Success(new AuthenticationTicket(principal, Scheme.Name));
    }
}
