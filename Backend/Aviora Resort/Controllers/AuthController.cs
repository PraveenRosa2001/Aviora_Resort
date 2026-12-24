//using System.IdentityModel.Tokens.Jwt;
//using System.Security.Claims;
//using Microsoft.Extensions.Options;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.AspNetCore.RateLimiting;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;
//using AvioraResort.Models.DTOs;

//namespace AvioraResort.Controllers;

//[ApiController]
//[Route("api/auth")]
//[Produces("application/json")]
//public class AuthController : ControllerBase
//{
//    private readonly IAuthService _auth;
//    private readonly IGoogleAuthService _google;

//    public AuthController(IAuthService auth, IGoogleAuthService google)
//    {
//        _auth = auth;
//        _google = google;
//    }

//    private int? CurrentUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

//    /// <summary>
//    /// Collects request metadata so AuthService never touches HttpContext.
//    /// </summary>
//    private LoginContext BuildContext() => new()
//    {
//        IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
//        UserAgent = Request.Headers.UserAgent.ToString() is { Length: > 0 } ua
//                    ? (ua.Length > 400 ? ua[..400] : ua)
//                    : null
//    };

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private string FirstValidationError() =>
//        ModelState.Values.SelectMany(v => v.Errors)
//                         .Select(e => e.ErrorMessage)
//                         .FirstOrDefault() ?? "Invalid request.";

//    // POST /api/auth/register
//    [HttpPost("register")]
//    [AllowAnonymous]
//    [EnableRateLimiting("auth")]
//    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        return FromResult(await _auth.RegisterAsync(request, BuildContext()));
//    }

//    // POST /api/auth/login
//    [HttpPost("login")]
//    [AllowAnonymous]
//    [EnableRateLimiting("auth")]
//    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        return FromResult(await _auth.LoginAsync(request, BuildContext()));
//    }

//    // GET /api/auth/me
//    [HttpGet("me")]
//    [Authorize]
//    public async Task<IActionResult> Me()
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        return FromResult(await _auth.GetProfileAsync(CurrentUserId.Value));
//    }

//    // PUT /api/auth/profile
//    [HttpPut("profile")]
//    [Authorize]
//    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequestDto request)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        return FromResult(await _auth.UpdateProfileAsync(CurrentUserId.Value, request));
//    }

//    // POST /api/auth/change-password
//    [HttpPost("change-password")]
//    [Authorize]
//    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _auth.ChangePasswordAsync(CurrentUserId.Value, request);
//        return result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    // POST /api/auth/forgot-password
//    [HttpPost("forgot-password")]
//    [AllowAnonymous]
//    [EnableRateLimiting("auth")]
//    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        // Always 200. A 500 on an unknown address and a 200 on a known one
//        // is the enumeration leak the identical message exists to prevent.
//        var result = await _auth.ForgotPasswordAsync(request, BuildContext());
//        return Ok(new { message = result.Data });
//    }

//    // POST /api/auth/reset-password
//    [HttpPost("reset-password")]
//    [AllowAnonymous]
//    [EnableRateLimiting("auth")]
//    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _auth.ResetPasswordAsync(request, BuildContext());

//        // The body carries LockoutCleared as well as the message, so the page
//        // can tell a guest their account has been unlocked too.
//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    // POST /api/auth/logout
//    [HttpPost("logout")]
//    [Authorize]
//    public IActionResult Logout() => Ok(new { message = "Signed out." });

//    /* ---------- Google Sign-In ---------- */

//    /// <summary>
//    /// POST /api/auth/google
//    ///
//    /// Takes ONLY the Google ID token. The server validates it with Google -
//    /// signature, expiry, issuer and audience - and everything about who the
//    /// user is comes from that validated payload, never from the request.
//    ///
//    /// Returns the same AuthResponseDto as password sign-in, carrying our own
//    /// JWT. The frontend cannot tell the two apart, and should not need to.
//    ///
//    /// Rate limited on the same policy as the other credential endpoints: an
//    /// endpoint that can create accounts is worth protecting whether or not
//    /// the creation involves a password.
//    /// </summary>
//    [HttpPost("google")]
//    [AllowAnonymous]
//    [EnableRateLimiting("auth")]
//    public async Task<IActionResult> GoogleSignIn([FromBody] GoogleSignInRequestDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _google.SignInAsync(request, BuildContext());

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>
//    /// GET /api/auth/google/config
//    ///
//    /// Lets the sign-in page show the Google button only when the server can
//    /// actually handle it. The client id is public by design - it goes to
//    /// Google in the open on every sign-in - so serving it here is not a leak,
//    /// and it keeps the value in one place instead of two that drift.
//    /// </summary>
//    [HttpGet("google/config")]
//    [AllowAnonymous]
//    public IActionResult GoogleConfig([FromServices] IOptions<GoogleAuthSettings> settings)
//        => Ok(new GoogleAuthConfigDto
//        {
//            Enabled = settings.Value.IsConfigured,
//            ClientId = settings.Value.IsConfigured ? settings.Value.ClientId : null
//        });
//}


using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.ComponentModel.DataAnnotations;
using System.Data;
using AvioraResort.Data;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using AvioraResort.Models.Common;
using AvioraResort.Models.DTOs;
using AvioraResort.Services;
using AvioraResort.Security;

namespace AvioraResort.Controllers;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    private readonly IGoogleAuthService _google;

    private readonly BrowserSession _sessions;

    public AuthController(IAuthService auth, IGoogleAuthService google, BrowserSession sessions)
    {
        _auth = auth;
        _google = google;
        _sessions = sessions;
    }

    private int? CurrentUserId =>
        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

    /// <summary>
    /// Collects request metadata so AuthService never touches HttpContext.
    /// </summary>
    private LoginContext BuildContext() => new()
    {
        IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
        UserAgent = Request.Headers.UserAgent.ToString() is { Length: > 0 } ua
                    ? (ua.Length > 400 ? ua[..400] : ua)
                    : null
    };

    private IActionResult FromResult<T>(ServiceResult<T> result) =>
        result.Success
            ? Ok(result.Data)
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

    private string FirstValidationError() =>
        ModelState.Values.SelectMany(v => v.Errors)
                         .Select(e => e.ErrorMessage)
                         .FirstOrDefault() ?? "Invalid request.";

    private async Task<IActionResult> OpenAsync(ServiceResult<AuthResponseDto> result)
    {
        if (!result.Success || result.Data is not { } data)
            return StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
        if (!await _sessions.StartAsync(HttpContext, data))
            return Unauthorized(new ErrorResponseDto("Sign-in failed. Check your email and password."));
        return Ok(new { userId = data.User.Id });
    }

    [HttpGet("session")]
    [AllowAnonymous]
    public async Task<IActionResult> Session()
    {
        if (CurrentUserId is not int id) return Ok(new { user = (UserDto?)null });
        var result = await _auth.GetProfileAsync(id);
        var seconds = int.TryParse(User.FindFirstValue("secondsLeft"), out var remaining) ? remaining : 0;
        var viewId = User.FindFirstValue("viewId");
        if (seconds <= 0 || !result.Success || result.Data is null || viewId is null ||
            !User.IsInRole(result.Data.Role.ToLowerInvariant()))
            return Ok(new { user = (UserDto?)null });
        return Ok(new { user = result.Data, expiresIn = seconds, viewId });
    }

    [HttpGet("check")]
    [Authorize]
    public IActionResult Check()
    {
        // Revalidate a restored tab without downloading the account profile again.
        return NoContent();
    }

    public sealed class SignupCodeRequest
    {
        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = "";
    }

    private static string? SignupAddress(string input)
    {
        var value = input.Trim().ToLowerInvariant();
        if (value.Length is < 3 or > 150 || value.Any(char.IsControl) ||
            !System.Net.Mail.MailAddress.TryCreate(value, out var parsed) ||
            !string.Equals(parsed.Address, value, StringComparison.Ordinal)) return null;
        return value;
    }

    private static Task<int> SignupProofAsync(SqlHelper db, string email, string challenge, string code, bool verify)
    {
        static byte[] Hash(string text) => SHA256.HashData(Encoding.UTF8.GetBytes(text));
        return db.ExecuteScalarAsync<int>("dbo.usp_AvioraSignup_Code", p =>
        {
            p.Add("@AddressHash", SqlDbType.Binary, 32).Value = Hash(email);
            p.Add("@ChallengeHash", SqlDbType.Binary, 32).Value = Hash(challenge);
            p.Add("@ProofHash", SqlDbType.Binary, 32).Value = Hash(challenge + ":" + code + ":" + email);
            p.Add("@Verify", SqlDbType.Bit).Value = verify;
        });
    }

    [AllowAnonymous, HttpPost("signup-code"), EnableRateLimiting("auth")]
    public async Task<IActionResult> RequestSignupCode([FromBody] SignupCodeRequest request,
        [FromServices] SqlHelper db, [FromServices] IEmailSender mail)
    {
        var email = SignupAddress(request.Email);
        if (email is null) return BadRequest(new ErrorResponseDto("Enter a valid email address."));
        // The response does not disclose whether this address is registered.
        var challenge = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        var code = RandomNumberGenerator.GetInt32(100_000_000).ToString("D8", System.Globalization.CultureInfo.InvariantCulture);
        if (await SignupProofAsync(db, email, challenge, code, false) != 1)
            return StatusCode(429, new ErrorResponseDto("Wait a minute before requesting another code. Up to four per hour."));
        var body = $"Your Aviora sign-up code is {code}. It expires in 10 minutes. Do not share it. If you did not request this, ignore this message.";
        var result = await mail.SendAsync(email, "Guest", "Confirm your Aviora sign-up", "<p>" + body + "</p>", body);
        if (!result.Sent) return StatusCode(503, new ErrorResponseDto("Email could not be sent. Try again in a minute."));
        return Ok(new { challenge });
    }

    // POST /api/auth/register
    [HttpPost("register")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request, [FromServices] SqlHelper db)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        var email = SignupAddress(request.Email);
        if (email is null || await SignupProofAsync(db, email, request.Challenge, request.EmailCode, true) != 1)
            return BadRequest(new ErrorResponseDto("Invalid or expired sign-up code. Use the latest email in the same tab."));
        request.Email = email;
        return await OpenAsync(await _auth.RegisterAsync(request, BuildContext()));
    }

    // POST /api/auth/login
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        return await OpenAsync(await _auth.LoginAsync(request, BuildContext()));
    }

    // GET /api/auth/me
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Invalid session."));

        return FromResult(await _auth.GetProfileAsync(CurrentUserId.Value));
    }

    // PUT /api/auth/profile
    [HttpPut("profile")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequestDto request)
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Invalid session."));
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        return FromResult(await _auth.UpdateProfileAsync(CurrentUserId.Value, request));
    }

    // POST /api/auth/change-password
    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request)
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Invalid session."));
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        var result = await _auth.ChangePasswordAsync(CurrentUserId.Value, request);
        if (result.Success) await _sessions.EndAsync(HttpContext);
        return result.Success
            ? Ok(new { message = result.Data })
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }

    // POST /api/auth/forgot-password
    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        // Always 200. A 500 on an unknown address and a 200 on a known one
        // is the enumeration leak the identical message exists to prevent.
        var result = await _auth.ForgotPasswordAsync(request, BuildContext());
        return Ok(new { message = result.Data });
    }

    // POST /api/auth/reset-password
    [HttpPost("reset-password")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        var result = await _auth.ResetPasswordAsync(request, BuildContext());

        // The body carries LockoutCleared as well as the message, so the page
        // can tell a guest their account has been unlocked too.
        return result.Success
            ? Ok(result.Data)
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }

    // POST /api/auth/logout
    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout()
    {
        await _sessions.EndAsync(HttpContext);
        return Ok(new { message = "Signed out." });
    }

    [HttpPost("google")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> GoogleSignIn([FromBody] GoogleSignInRequestDto request)
        => await OpenAsync(await _google.SignInAsync(request, BuildContext()));

    [HttpGet("google/config")]
    [AllowAnonymous]
    public IActionResult GoogleConfig([FromServices] IOptions<GoogleAuthSettings> settings)
        => Ok(new GoogleAuthConfigDto
        {
            Enabled = settings.Value.IsConfigured,
            ClientId = settings.Value.IsConfigured ? settings.Value.ClientId : null
        });
}
