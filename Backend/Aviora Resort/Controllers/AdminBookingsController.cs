//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// The reservations desk.
/////
///// [Authorize(Roles = "admin")] on the class. These routes read every guest's
///// personal details and can cancel a paid reservation, so a guest reaching any
///// of them would be a serious breach - which is why the boundary is here and
///// not in React.
///// </summary>
//[ApiController]
//[Route("api/admin/bookings")]
//[Authorize(Roles = "admin")]
//[Produces("application/json")]
//public class AdminBookingsController : ControllerBase
//{
//    private readonly IBookingService _bookings;

//    public AdminBookingsController(IBookingService bookings) => _bookings = bookings;

//    private int AdminUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private IActionResult FromMessage(ServiceResult<string> result) =>
//        result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    /// <summary>
//    /// GET /api/admin/bookings?search=&amp;status=&amp;from=&amp;to=&amp;page=&amp;pageSize=
//    /// Search matches the reference, guest name, email or villa name.
//    /// </summary>
//    [HttpGet]
//    public async Task<IActionResult> Search([FromQuery] BookingSearchDto filter)
//        => FromResult(await _bookings.SearchAsync(filter));

//    /// <summary>GET /api/admin/bookings/{referenceId} — the full voucher.</summary>
//    [HttpGet("{referenceId}")]
//    public async Task<IActionResult> GetByReference(string referenceId)
//        => FromResult(await _bookings.GetByReferenceAsync(referenceId, null, isAdmin: true));

//    /// <summary>
//    /// PUT /api/admin/bookings/{referenceId}/status
//    ///
//    /// Confirmed → Checked-In → Checked-Out, or Cancelled / No-Show. Setting
//    /// Cancelled here runs the same procedure a guest cancellation does, so the
//    /// inventory is released either way and a desk cancellation cannot leave
//    /// nights locked.
//    /// </summary>
//    [HttpPut("{referenceId}/status")]
//    public async Task<IActionResult> SetStatus(string referenceId,
//                                               [FromBody] UpdateBookingStatusDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(
//                ModelState.Values.SelectMany(v => v.Errors)
//                                 .Select(e => e.ErrorMessage)
//                                 .FirstOrDefault() ?? "Invalid request."));

//        return FromMessage(await _bookings.SetStatusAsync(referenceId, request, AdminUserId));
//    }

//    /// <summary>
//    /// GET /api/admin/bookings/dashboard/kpis
//    /// Business metrics and today's arrivals and departures for the desk.
//    /// </summary>
//    [HttpPost("{referenceId}/payment/record")]
//    public async Task<IActionResult> RecordPayment(string referenceId, [FromBody] RecordBookingPaymentDto request)
//        => FromMessage(await _bookings.RecordPaymentAsync(referenceId, request, AdminUserId));

//    [HttpGet("dashboard/kpis")]
//    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//    public async Task<IActionResult> Kpis()
//        => FromResult(await _bookings.GetKpisAsync());
//}



//using System.Data;
//using Microsoft.Data.SqlClient;
//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// The reservations desk.
/////
///// [Authorize(Roles = "admin")] on the class. These routes read every guest's
///// personal details and can cancel a paid reservation, so a guest reaching any
///// of them would be a serious breach - which is why the boundary is here and
///// not in React.
///// </summary>
//[ApiController]
//[Route("api/admin/bookings")]
//[Authorize(Roles = "admin")]
//[Produces("application/json")]
//public class AdminBookingsController : ControllerBase
//{
//    private readonly IBookingService _bookings;

//    private readonly string _database;
//    private readonly ILogger<AdminBookingsController> _log;

//    public AdminBookingsController(IBookingService bookings, IConfiguration config,
//        ILogger<AdminBookingsController> log)
//    {
//        _bookings = bookings;
//        _database = config.GetConnectionString("AvioraDB")!;
//        _log = log;
//    }

//    private async Task<HashSet<string>> ViewedByMeAsync(string references, bool mark)
//    {
//        var viewed = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
//        if (AdminUserId < 1 || string.IsNullOrWhiteSpace(references)) return viewed;
//        var ct = HttpContext.RequestAborted;
//        await using var db = new SqlConnection(_database);
//        await db.OpenAsync(ct);
//        await using var cmd = new SqlCommand("dbo.usp_Aviora_BookingViews", db)
//        { CommandType = CommandType.StoredProcedure, CommandTimeout = 5 };
//        cmd.Parameters.Add("@AdminId", SqlDbType.Int).Value = AdminUserId;
//        cmd.Parameters.Add("@ReferenceList", SqlDbType.NVarChar, -1).Value = references;
//        cmd.Parameters.Add("@Mark", SqlDbType.Bit).Value = mark;
//        await using var rows = await cmd.ExecuteReaderAsync(ct);
//        while (await rows.ReadAsync(ct)) viewed.Add(rows.GetString(0));
//        return viewed;
//    }

//    [HttpPost("{referenceId}/viewed")]
//    public async Task<IActionResult> MarkViewed(string referenceId)
//    {
//        if (string.IsNullOrWhiteSpace(referenceId) || referenceId.Length > 20 || referenceId.Contains(','))
//            return BadRequest(new ErrorResponseDto("Invalid booking reference."));
//        var seen = await ViewedByMeAsync(referenceId, true);
//        if (!seen.Contains(referenceId)) return NotFound();
//        return Ok(new { viewed = true });
//    }

//    private int AdminUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private IActionResult FromMessage(ServiceResult<string> result) =>
//        result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    /// <summary>
//    /// POST /api/admin/bookings/search. Private filters are sent in the request body.
//    /// Search matches the reference, guest name, email or villa name.
//    /// </summary>
//    [HttpPost("search")]
//    public async Task<IActionResult> Search([FromBody] BookingSearchDto filter)
//    {
//        var result = await _bookings.SearchAsync(filter);
//        if (!result.Success || result.Data is not { } data)
//            return StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//        // Only check the current page for this administrator, never the full read history.
//        HashSet<string> viewed;
//        try
//        {
//            viewed = await ViewedByMeAsync(string.Join(",", data.Items.Select(item => item.ReferenceId)), false);
//        }
//        catch (SqlException ex)
//        {
//            // A read marker is optional. It must not prevent desk operations or payment collection.
//            _log.LogWarning("Reservation markers unavailable (SQL {Number}).", ex.Number);
//            viewed = new HashSet<string>();
//        }
//        // Booking history, travel fields and payment details stay off the summary response.
//        return Ok(new
//        {
//            data.TotalCount,
//            data.TotalPages,
//            data.Page,
//            data.PageSize,
//            Items = data.Items.Select(b => new
//            {
//                b.ReferenceId,
//                b.Status,
//                b.VillaName,
//                b.CheckIn,
//                b.CheckOut,
//                Viewed = viewed.Contains(b.ReferenceId),
//                b.Nights,
//                b.Adults,
//                b.Children,
//                b.FinalTotal,
//                b.Currency,
//                Guest = b.Guest == null ? null : new
//                {
//                    b.Guest.FirstName,
//                    b.Guest.LastName,
//                    b.Guest.Email,
//                    b.Guest.Phone
//                },
//                Payment = b.Payment == null ? null : new { b.Payment.Method, b.Payment.Status }
//            })
//        });
//    }

//    /// <summary>GET /api/admin/bookings/{referenceId} — the full voucher.</summary>
//    [HttpGet("{referenceId}")]
//    public async Task<IActionResult> GetByReference(string referenceId)
//        => FromResult(await _bookings.GetByReferenceAsync(referenceId, null, isAdmin: true));

//    /// <summary>
//    /// PUT /api/admin/bookings/{referenceId}/status
//    ///
//    /// Confirmed → Checked-In → Checked-Out, or Cancelled / No-Show. Setting
//    /// Cancelled here runs the same procedure a guest cancellation does, so the
//    /// inventory is released either way and a desk cancellation cannot leave
//    /// nights locked.
//    /// </summary>
//    [HttpPut("{referenceId}/status")]
//    public async Task<IActionResult> SetStatus(string referenceId,
//                                               [FromBody] UpdateBookingStatusDto request)
//    {
//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(
//                ModelState.Values.SelectMany(v => v.Errors)
//                                 .Select(e => e.ErrorMessage)
//                                 .FirstOrDefault() ?? "Invalid request."));

//        return FromMessage(await _bookings.SetStatusAsync(referenceId, request, AdminUserId));
//    }

//    /// <summary>
//    /// GET /api/admin/bookings/dashboard/kpis
//    /// Business metrics and today's arrivals and departures for the desk.
//    /// </summary>
//    [HttpPost("{referenceId}/payment/record")]
//    public async Task<IActionResult> RecordPayment(string referenceId, [FromBody] RecordBookingPaymentDto request)
//        => FromMessage(await _bookings.RecordPaymentAsync(referenceId, request, AdminUserId));

//    [HttpGet("dashboard/kpis")]
//    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//    public async Task<IActionResult> Kpis()
//    {
//        var result = await _bookings.GetKpisAsync();
//        if (!result.Success || result.Data is not { } k)
//            return StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//        // The overview only shows aggregate figures. Never send guest movements with it.
//        return Ok(new
//        {
//            k.BusinessDate,
//            k.AsOfUtc,
//            k.Currency,
//            k.RecordedPaymentsToday,
//            k.RecordedPaymentsTotal,
//            k.GrossBookingValue,
//            k.GrossBookingValueToday,
//            k.GrossBookingValue30Days,
//            k.NewReservationsToday,
//            k.ActiveReservations,
//            k.ActiveReservationsToday,
//            k.TotalReservations,
//            k.CancellationsToday,
//            k.OutstandingBalance,
//            k.OutstandingBookingCount,
//            k.OtherCurrencyBookingCount,
//            k.OtherCurrencyPaymentCount,
//            k.ConfirmedCount,
//            k.InHouseCount,
//            k.ArrivalsToday,
//            k.DeparturesToday
//        });
//    }
//}



using System.Data;
using Microsoft.Data.SqlClient;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AvioraResort.Models.Common;
using AvioraResort.Models.DTOs;
using AvioraResort.Services;

namespace AvioraResort.Controllers;

/// <summary>
/// The reservations desk.
///
/// [Authorize(Roles = "admin")] on the class. These routes read every guest's
/// personal details and can cancel a paid reservation, so a guest reaching any
/// of them would be a serious breach - which is why the boundary is here and
/// not in React.
/// </summary>
[ApiController]
[Route("api/admin/bookings")]
[Authorize(Roles = "admin")]
[Produces("application/json")]
public class AdminBookingsController : ControllerBase
{
    private readonly IBookingService _bookings;

    private readonly string _database;
    private readonly ILogger<AdminBookingsController> _log;

    public AdminBookingsController(IBookingService bookings, IConfiguration config,
        ILogger<AdminBookingsController> log)
    {
        _bookings = bookings;
        _database = config.GetConnectionString("AvioraDB")!;
        _log = log;
    }

    private async Task<HashSet<string>> ViewedByMeAsync(string references, bool mark)
    {
        var viewed = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        if (AdminUserId < 1 || string.IsNullOrWhiteSpace(references)) return viewed;
        var ct = HttpContext.RequestAborted;
        await using var db = new SqlConnection(_database);
        await db.OpenAsync(ct);
        await using var cmd = new SqlCommand("dbo.usp_Aviora_BookingViews", db)
        { CommandType = CommandType.StoredProcedure, CommandTimeout = 5 };
        cmd.Parameters.Add("@AdminId", SqlDbType.Int).Value = AdminUserId;
        cmd.Parameters.Add("@ReferenceList", SqlDbType.NVarChar, -1).Value = references;
        cmd.Parameters.Add("@Mark", SqlDbType.Bit).Value = mark;
        await using var rows = await cmd.ExecuteReaderAsync(ct);
        while (await rows.ReadAsync(ct)) viewed.Add(rows.GetString(0));
        return viewed;
    }

    [HttpPost("{referenceId}/viewed")]
    public async Task<IActionResult> MarkViewed(string referenceId)
    {
        if (string.IsNullOrWhiteSpace(referenceId) || referenceId.Length > 20 || referenceId.Contains(','))
            return BadRequest(new ErrorResponseDto("Invalid booking reference."));
        var seen = await ViewedByMeAsync(referenceId, true);
        if (!seen.Contains(referenceId)) return NotFound();
        return Ok(new { viewed = true });
    }

    private int AdminUserId =>
        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

    private IActionResult FromResult<T>(ServiceResult<T> result) =>
        result.Success
            ? Ok(result.Data)
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

    private IActionResult FromMessage(ServiceResult<string> result) =>
        result.Success
            ? Ok(new { message = result.Data })
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

    /// <summary>
    /// POST /api/admin/bookings/search. Private filters are sent in the request body.
    /// Search matches the reference, guest name, email or villa name.
    /// </summary>
    [HttpPost("search")]
    public async Task<IActionResult> Search([FromBody] BookingSearchDto filter)
    {
        var result = await _bookings.SearchAsync(filter);
        if (!result.Success || result.Data is not { } data)
            return StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
        // Only check the current page for this administrator, never the full read history.
        HashSet<string> viewed;
        try
        {
            viewed = await ViewedByMeAsync(string.Join(",", data.Items.Select(item => item.ReferenceId)), false);
        }
        catch (SqlException ex)
        {
            // A read marker is optional. It must not prevent desk operations or payment collection.
            _log.LogWarning("Reservation markers unavailable (SQL {Number}).", ex.Number);
            viewed = new HashSet<string>();
        }
        // Booking history, travel fields and payment details stay off the summary response.
        return Ok(new
        {
            data.TotalCount,
            data.TotalPages,
            data.Page,
            data.PageSize,
            Items = data.Items.Select(b => new
            {
                b.ReferenceId,
                b.Status,
                b.VillaName,
                b.CheckIn,
                b.CheckOut,
                Viewed = viewed.Contains(b.ReferenceId),
                b.Nights,
                b.Adults,
                b.Children,
                b.FinalTotal,
                b.Currency,
                Guest = b.Guest == null ? null : new
                {
                    b.Guest.FirstName,
                    b.Guest.LastName,
                    b.Guest.Email,
                    b.Guest.Phone
                },
                Payment = b.Payment == null ? null : new { b.Payment.Method, b.Payment.Status }
            })
        });
    }

    /// <summary>GET /api/admin/bookings/{referenceId} — the full voucher.</summary>
    [HttpGet("{referenceId}")]
    public async Task<IActionResult> GetByReference(string referenceId)
        => FromResult(await _bookings.GetByReferenceAsync(referenceId, AdminUserId, isAdmin: true));

    /// <summary>
    /// PUT /api/admin/bookings/{referenceId}/status
    ///
    /// Confirmed → Checked-In → Checked-Out, or Cancelled / No-Show. Setting
    /// Cancelled here runs the same procedure a guest cancellation does, so the
    /// inventory is released either way and a desk cancellation cannot leave
    /// nights locked.
    /// </summary>
    [HttpPut("{referenceId}/status")]
    public async Task<IActionResult> SetStatus(string referenceId,
                                               [FromBody] UpdateBookingStatusDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(
                ModelState.Values.SelectMany(v => v.Errors)
                                 .Select(e => e.ErrorMessage)
                                 .FirstOrDefault() ?? "Invalid request."));

        return FromMessage(await _bookings.SetStatusAsync(referenceId, request, AdminUserId));
    }

    /// <summary>
    /// GET /api/admin/bookings/dashboard/kpis
    /// Business metrics and today's arrivals and departures for the desk.
    /// </summary>
    [HttpPost("{referenceId}/payment/record")]
    public async Task<IActionResult> RecordPayment(string referenceId, [FromBody] RecordBookingPaymentDto request)
        => FromMessage(await _bookings.RecordPaymentAsync(referenceId, request, AdminUserId));

    [HttpGet("dashboard/kpis")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Kpis()
    {
        var result = await _bookings.GetKpisAsync();
        if (!result.Success || result.Data is not { } k)
            return StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

        // The overview only shows aggregate figures. Never send guest movements with it.
        return Ok(new
        {
            k.BusinessDate,
            k.AsOfUtc,
            k.Currency,
            k.RecordedPaymentsToday,
            k.RecordedPaymentsTotal,
            k.GrossBookingValue,
            k.GrossBookingValueToday,
            k.GrossBookingValue30Days,
            k.NewReservationsToday,
            k.ActiveReservations,
            k.ActiveReservationsToday,
            k.TotalReservations,
            k.CancellationsToday,
            k.OutstandingBalance,
            k.OutstandingBookingCount,
            k.OtherCurrencyBookingCount,
            k.OtherCurrencyPaymentCount,
            k.ConfirmedCount,
            k.InHouseCount,
            k.ArrivalsToday,
            k.DeparturesToday
        });
    }
}
