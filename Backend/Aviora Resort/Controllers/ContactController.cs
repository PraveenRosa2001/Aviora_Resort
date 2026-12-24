//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.AspNetCore.RateLimiting;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// The contact form.
/////
///// Anonymous, because requiring an account to ask a question would lose the
///// enquiries that matter most — the ones from people deciding whether to book
///// at all. A signed-in guest is recognised anyway and their inquiries appear
///// under their account.
///// </summary>
//[ApiController]
//[Route("api/contact")]
//[AllowAnonymous]
//[Produces("application/json")]
//public class ContactController : ControllerBase
//{
//    private readonly IInquiryService _inquiries;

//    public ContactController(IInquiryService inquiries) => _inquiries = inquiries;

//    private int? CurrentUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

//    private string FirstValidationError() =>
//        ModelState.Values.SelectMany(v => v.Errors)
//                         .Select(e => e.ErrorMessage)
//                         .FirstOrDefault() ?? "Invalid request.";

//    /// <summary>
//    /// POST /api/contact
//    ///
//    /// The inquiry is committed to SQL before this returns. Nothing is
//    /// emailed, so nothing can be lost by a mail server — the reference in the
//    /// response is the acknowledgement.
//    ///
//    /// Rate limited: an open endpoint that writes a row on every call is a
//    /// flooding target, and the desk's own screen is what would fill up.
//    /// </summary>
//    [HttpPost]
//    [EnableRateLimiting("contact")]
//    public async Task<IActionResult> Create([FromBody] CreateInquiryDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _inquiries.CreateAsync(request, CurrentUserId);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>
//    /// GET /api/contact/{referenceId}?email=...
//    ///
//    /// Reference AND email must match. The reference alone is guessable —
//    /// AVQ-3001, AVQ-3002 — and the messages hold names, telephone numbers and
//    /// travel plans.
//    /// </summary>
//    [HttpGet("{referenceId}")]
//    [EnableRateLimiting("contact")]
//    public async Task<IActionResult> Lookup(string referenceId, [FromQuery] InquiryLookupDto query)
//    {
//        var result = await _inquiries.LookupAsync(referenceId, query.Email);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>GET /api/contact/my — a signed-in guest's own inquiries.</summary>
//    [HttpGet("my")]
//    [Authorize]
//    public async Task<IActionResult> MyInquiries()
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        var result = await _inquiries.GetMyInquiriesAsync(CurrentUserId.Value);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }
//}


using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using AvioraResort.Models.Common;
using AvioraResort.Models.DTOs;
using AvioraResort.Services;
using AvioraResort.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;

namespace AvioraResort.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController : ControllerBase
{
    private readonly IInquiryService _inquiries;
    private readonly IEmailSender _mail;
    private readonly string _database;
    public ContactController(IInquiryService inquiries, IEmailSender mail, IConfiguration config)
    {
        _inquiries = inquiries;
        _mail = mail;
        _database = config.GetConnectionString("AvioraDB")!;
    }
    private int? CurrentUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

    [AllowAnonymous, HttpPost, EnableRateLimiting("contact")]
    public async Task<IActionResult> Create([FromBody] CreateInquiryDto request)
    {
        var result = await _inquiries.CreateAsync(request, CurrentUserId);
        return result.Success ? Ok(result.Data) : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }

    [Authorize, HttpGet("my")]
    public async Task<IActionResult> MyInquiries()
    {
        if (CurrentUserId is not int id) return Unauthorized();
        var result = await _inquiries.GetMyInquiriesAsync(id);
        return result.Success ? Ok(result.Data!.Select(GuestView)) : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }

    // Only the public conversation is displayed in My Inquiries.
    private static object GuestView(InquiryDto item) => new
    {
        item.ReferenceId,
        item.Subject,
        item.Status,
        item.CreatedAt,
        item.Message,
        Replies = item.Replies.Where(r => !r.IsInternalNote && r.Channel != "note")
            .Select(r => new { r.Body, r.CreatedAt, Author = "Aviora Concierge" })
    };

    public class InquiryLookupRequest
    {
        [Required, MaxLength(20)] public string ReferenceId { get; set; } = "";
        [Required, EmailAddress, MaxLength(150)] public string Email { get; set; } = "";
    }
    public sealed class VerifyRequest : InquiryLookupRequest
    {
        [Required, RegularExpression("^[0-9A-F]{32}$")] public string Challenge { get; set; } = "";
        [Required, RegularExpression("^[0-9]{8}$")] public string Code { get; set; } = "";
    }

    private async Task<string?> CheckAsync(InquiryLookupRequest request, string challenge, string code, bool verify)
    {
        var ct = HttpContext.RequestAborted;
        await using var db = new SqlConnection(_database);
        await db.OpenAsync(ct);
        await using var cmd = new SqlCommand("dbo.usp_AvioraInquiry_Code", db)
        { CommandType = CommandType.StoredProcedure };
        var args = cmd.Parameters;
        args.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = request.ReferenceId.Trim().ToUpperInvariant();
        args.Add("@Email", SqlDbType.NVarChar, 150).Value = request.Email.Trim().ToLowerInvariant();
        args.Add("@Challenge", SqlDbType.Binary, 16).Value = Convert.FromHexString(challenge);
        args.Add("@CodeHash", SqlDbType.Binary, 32).Value =
            SHA256.HashData(Encoding.ASCII.GetBytes(challenge + ":" + code));
        args.Add("@Verify", SqlDbType.Bit).Value = verify;
        return await cmd.ExecuteScalarAsync(ct) as string;
    }

    [AllowAnonymous, HttpPost("lookup/request"), EnableRateLimiting("contact")]
    public async Task<IActionResult> RequestCode([FromBody] InquiryLookupRequest request)
    {
        if (!_mail.IsConfigured)
            return StatusCode(503, new ErrorResponseDto("Email verification is temporarily unavailable."));
        var challenge = Convert.ToHexString(RandomNumberGenerator.GetBytes(16));
        var code = RandomNumberGenerator.GetInt32(100_000_000).ToString("D8", System.Globalization.CultureInfo.InvariantCulture);
        var recipient = await CheckAsync(request, challenge, code, false);
        if (recipient is not null)
        {
            var body = $"Your Aviora inquiry verification code is {code}. It expires in 10 minutes. Do not share this code.";
            // Use the stored delivery address, never an arbitrary address supplied by the caller.
            await _mail.SendAsync(recipient, "Guest", "Aviora inquiry verification", $"<p>{body}</p>", body);
        }
        return Ok(new { challenge, message = "If the details match, a code will arrive by email." });
    }

    [AllowAnonymous, HttpPost("lookup/verify"), EnableRateLimiting("inquiry-code")]
    public async Task<IActionResult> Verify([FromBody] VerifyRequest request)
    {
        var recipient = await CheckAsync(request, request.Challenge, request.Code, true);
        if (recipient is not null)
        {
            SqlHelper.PermitInquiry(HttpContext, request.ReferenceId, recipient);
            var result = await _inquiries.LookupAsync(request.ReferenceId, recipient);
            if (result.Success && result.Data is not null) return Ok(GuestView(result.Data));
        }
        return BadRequest(new ErrorResponseDto("Invalid or expired verification code."));
    }
}
