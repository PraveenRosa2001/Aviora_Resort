//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// Dining venues and table reservations.
/////
///// Reading venues and checking a sitting are anonymous - a visitor browses the
///// restaurants long before signing in. Booking a table requires an account, so
///// the reservation is attributable and appears under "my reservations".
///// </summary>
//[ApiController]
//[Route("api/dining")]
//[Produces("application/json")]
//public class DiningController : ControllerBase
//{
//    private readonly IDiningService _dining;

//    public DiningController(IDiningService dining) => _dining = dining;

//    private int? CurrentUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private string FirstValidationError() =>
//        ModelState.Values.SelectMany(v => v.Errors)
//                         .Select(e => e.ErrorMessage)
//                         .FirstOrDefault() ?? "Invalid request.";

//    /// <summary>
//    /// GET /api/dining/venues?type=restaurant
//    /// Every venue with its gallery, sourcing notes and menu.
//    /// </summary>
//    [HttpGet("venues")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenues([FromQuery] string? type)
//        => FromResult(await _dining.GetVenuesAsync(type));

//    /// <summary>GET /api/dining/venues/{slug}</summary>
//    [HttpGet("venues/{slug}")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenue(string slug)
//        => FromResult(await _dining.GetVenueAsync(slug));

//    /// <summary>
//    /// GET /api/dining/venues/{slug}/availability?date=&amp;time=19:30&amp;partySize=4
//    ///
//    /// Always 200 when the venue exists. A full sitting comes back as
//    /// available = false with a reason - that is an answer, not a failure.
//    /// </summary>
//    [HttpGet("venues/{slug}/availability")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetAvailability(string slug,
//                                                     [FromQuery] DiningAvailabilityRequestDto request)
//        => FromResult(await _dining.GetAvailabilityAsync(slug, request));

//    /// <summary>
//    /// POST /api/dining/reservations
//    ///
//    /// The capacity check runs under a range lock, so two parties going for
//    /// the last covers at the same sitting cannot both succeed.
//    /// </summary>
//    [HttpPost("reservations")]
//    [Authorize]
//    public async Task<IActionResult> CreateReservation([FromBody] CreateDiningReservationDto request)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Please sign in to reserve a table."));

//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _dining.CreateReservationAsync(CurrentUserId.Value, request);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>GET /api/dining/reservations/my</summary>
//    [HttpGet("reservations/my")]
//    [Authorize]
//    public async Task<IActionResult> MyReservations()
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        return FromResult(await _dining.GetMyReservationsAsync(CurrentUserId.Value));
//    }

//    /// <summary>
//    /// POST /api/dining/reservations/{referenceId}/cancel
//    /// Scoped to the signed-in guest, so guessing another reference returns
//    /// the same 404 as a made-up one.
//    /// </summary>
//    [HttpPost("reservations/{referenceId}/cancel")]
//    [Authorize]
//    public async Task<IActionResult> CancelReservation(string referenceId)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        var result = await _dining.CancelReservationAsync(
//            referenceId, CurrentUserId.Value, isAdmin: false);

//        return result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }
//}


//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// Dining venues and table reservations.
/////
///// Reading venues and checking a sitting are anonymous - a visitor browses the
///// restaurants long before signing in. Booking a table requires an account, so
///// the reservation is attributable and appears under "my reservations".
///// </summary>
//[ApiController]
//[Route("api/dining")]
//[Produces("application/json")]
//public class DiningController : ControllerBase
//{
//    private readonly IDiningService _dining;

//    public DiningController(IDiningService dining) => _dining = dining;

//    private int? CurrentUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private string FirstValidationError() =>
//        ModelState.Values.SelectMany(v => v.Errors)
//                         .Select(e => e.ErrorMessage)
//                         .FirstOrDefault() ?? "Invalid request.";

//    /// <summary>
//    /// GET /api/dining/venues?type=restaurant
//    /// Every venue with its gallery, sourcing notes and menu.
//    /// </summary>
//    [HttpGet("venues")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenues([FromQuery] string? type)
//        => FromResult(await _dining.GetVenuesAsync(type));

//    /// <summary>GET /api/dining/venues/{slug}</summary>
//    [HttpGet("venues/{slug}")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenue(string slug)
//        => FromResult(await _dining.GetVenueAsync(slug));

//    /// <summary>
//    /// GET /api/dining/venues/{slug}/availability?date=&amp;time=19:30&amp;partySize=4
//    ///
//    /// Always 200 when the venue exists. A full sitting comes back as
//    /// available = false with a reason - that is an answer, not a failure.
//    /// </summary>
//    [HttpGet("venues/{slug}/availability")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetAvailability(string slug,
//                                                     [FromQuery] DiningAvailabilityRequestDto request)
//        => FromResult(await _dining.GetAvailabilityAsync(slug, request));

//    /// <summary>
//    /// POST /api/dining/reservations
//    ///
//    /// The capacity check runs under a range lock, so two parties going for
//    /// the last covers at the same sitting cannot both succeed.
//    /// </summary>
//    [HttpPost("reservations")]
//    [Authorize]
//    public async Task<IActionResult> CreateReservation([FromBody] CreateDiningReservationDto request)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Please sign in to reserve a table."));

//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _dining.CreateReservationAsync(CurrentUserId.Value, request);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>GET /api/dining/reservations/my</summary>
//    [HttpGet("reservations/my")]
//    [Authorize]
//    public async Task<IActionResult> MyReservations()
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        return FromResult(await _dining.GetMyReservationsAsync(CurrentUserId.Value));
//    }

//    [HttpGet("reservations/{referenceId}/invoice/document")]
//    [Authorize]
//    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//    public async Task<IActionResult> FinalInvoice(string referenceId,
//        [FromServices] IWebHostEnvironment environment, [FromServices] IConfiguration configuration,
//        [FromServices] ILogger<DiningController> logger)
//    {
//        if (CurrentUserId is not int id || id <= 0) return Unauthorized();
//        if (!System.Text.RegularExpressions.Regex.IsMatch(referenceId, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z"))
//            return NotFound();
//        try
//        {
//            var pdf = await StayInvoicePdfRenderer.GetFinalDiningAsync(referenceId, id, false,
//                environment, configuration, logger);
//            if (pdf is null)
//                return NotFound(new ErrorResponseDto("A completed invoice is not available for this table."));
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{referenceId}.pdf" });
//        }
//        catch (Exception ex)
//        {
//            logger.LogError("Dining invoice preparation failed ({Error}).",
//                ex is StayInvoicePdfException failure ? failure.Code : ex.GetType().Name);
//            return StatusCode(503, new ErrorResponseDto("The dining invoice is temporarily unavailable. Please try again later."));
//        }
//    }

//    /// <summary>
//    /// POST /api/dining/reservations/{referenceId}/cancel
//    /// Scoped to the signed-in guest, so guessing another reference returns
//    /// the same 404 as a made-up one.
//    /// </summary>
//    [HttpPost("reservations/{referenceId}/cancel")]
//    [Authorize]
//    public async Task<IActionResult> CancelReservation(string referenceId)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        var result = await _dining.CancelReservationAsync(
//            referenceId, CurrentUserId.Value, isAdmin: false);

//        return result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }
//}


//using AvioraResort.Data;
//using System.Data;
//using System.Security.Claims;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using AvioraResort.Models.Common;
//using AvioraResort.Models.DTOs;
//using AvioraResort.Services;

//namespace AvioraResort.Controllers;

///// <summary>
///// Dining venues and table reservations.
/////
///// Reading venues and checking a sitting are anonymous - a visitor browses the
///// restaurants long before signing in. Booking a table requires an account, so
///// the reservation is attributable and appears under "my reservations".
///// </summary>
//[ApiController]
//[Route("api/dining")]
//[Produces("application/json")]
//public class DiningController : ControllerBase
//{
//    private readonly IDiningService _dining;

//    public DiningController(IDiningService dining) => _dining = dining;

//    private int? CurrentUserId =>
//        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

//    private IActionResult FromResult<T>(ServiceResult<T> result) =>
//        result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

//    private string FirstValidationError() =>
//        ModelState.Values.SelectMany(v => v.Errors)
//                         .Select(e => e.ErrorMessage)
//                         .FirstOrDefault() ?? "Invalid request.";

//    [AllowAnonymous]
//    [HttpGet("menu")]
//    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//    public async Task<IActionResult> GetMenuDay([FromQuery] DateOnly? date, [FromServices] SqlHelper db)
//    {
//        if (!date.HasValue) return BadRequest(new ErrorResponseDto("Select a dining date."));
//        var items = await db.QueryListAsync("dbo.usp_Dining_GetVenues",
//            p => {
//                p.Add("@IncludeInactive", SqlDbType.Bit).Value = false;
//                p.Add("@ServiceDate", SqlDbType.Date).Value = date.Value.ToDateTime(TimeOnly.MinValue);
//            },
//            r => new
//            {
//                itemId = (int)r["ItemId"],
//                section = (string)r["Title"],
//                subtitle = r["Subtitle"] as string,
//                name = (string)r["Name"],
//                description = r["Description"] as string,
//                price = (decimal)r["UnitPrice"],
//                isVegetarian = (bool)r["IsVegetarian"],
//                isVegan = (bool)r["IsVegan"],
//                isSignature = (bool)r["IsSignature"],
//                allergens = r["Allergens"] as string,
//                available = (bool)r["Available"]
//            });
//        return Ok(items);
//    }

//    [Authorize(Roles = "admin")]
//    [HttpPut("~/api/admin/dining/menu/availability")]
//    public async Task<IActionResult> SetMenuAvailability([FromBody] DiningDayChange request, [FromServices] SqlHelper db)
//    {
//        if (CurrentUserId is not int id || id <= 0) return Forbid();
//        if (request.Date is null || request.Available is null || request.ItemId < 1)
//            return BadRequest(new ErrorResponseDto("Choose a date and an item."));
//        var result = await db.ExecuteScalarAsync<int>("dbo.usp_Admin_Dining_SetAvailable", p =>
//        {
//            p.Add("@AdminUserId", SqlDbType.Int).Value = id;
//            p.Add("@ServiceDate", SqlDbType.Date).Value = request.Date.Value.ToDateTime(TimeOnly.MinValue);
//            p.Add("@ItemId", SqlDbType.Int).Value = request.ItemId;
//            p.Add("@Available", SqlDbType.Bit).Value = request.Available.Value;
//        });
//        if (result == -1) return Forbid();
//        if (result != 1) return Conflict(new ErrorResponseDto("The menu changed. Reload and try again."));
//        return Ok(new { available = request.Available.Value });
//    }

//    /// <summary>
//    /// GET /api/dining/venues?type=restaurant
//    /// Every venue with its gallery, sourcing notes and menu.
//    /// </summary>
//    [HttpGet("venues")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenues([FromQuery] string? type)
//        => FromResult(await _dining.GetVenuesAsync(type));

//    /// <summary>GET /api/dining/venues/{slug}</summary>
//    [HttpGet("venues/{slug}")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetVenue(string slug)
//        => FromResult(await _dining.GetVenueAsync(slug));

//    /// <summary>
//    /// GET /api/dining/venues/{slug}/availability?date=&amp;time=19:30&amp;partySize=4
//    ///
//    /// Always 200 when the venue exists. A full sitting comes back as
//    /// available = false with a reason - that is an answer, not a failure.
//    /// </summary>
//    [HttpGet("venues/{slug}/availability")]
//    [AllowAnonymous]
//    public async Task<IActionResult> GetAvailability(string slug,
//                                                     [FromQuery] DiningAvailabilityRequestDto request)
//        => FromResult(await _dining.GetAvailabilityAsync(slug, request));

//    /// <summary>
//    /// POST /api/dining/reservations
//    ///
//    /// The capacity check runs under a range lock, so two parties going for
//    /// the last covers at the same sitting cannot both succeed.
//    /// </summary>
//    [HttpPost("reservations")]
//    [Authorize]
//    public async Task<IActionResult> CreateReservation([FromBody] CreateDiningReservationDto request)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Please sign in to reserve a table."));

//        if (!ModelState.IsValid)
//            return BadRequest(new ErrorResponseDto(FirstValidationError()));

//        var result = await _dining.CreateReservationAsync(CurrentUserId.Value, request);

//        return result.Success
//            ? Ok(result.Data)
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }

//    /// <summary>GET /api/dining/reservations/my</summary>
//    [HttpGet("reservations/my")]
//    [Authorize]
//    public async Task<IActionResult> MyReservations()
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        return FromResult(await _dining.GetMyReservationsAsync(CurrentUserId.Value));
//    }

//    [HttpGet("reservations/{referenceId}/invoice/document")]
//    [Authorize]
//    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//    public async Task<IActionResult> FinalInvoice(string referenceId,
//        [FromServices] IWebHostEnvironment environment, [FromServices] IConfiguration configuration,
//        [FromServices] ILogger<DiningController> logger)
//    {
//        if (CurrentUserId is not int id || id <= 0) return Unauthorized();
//        if (!System.Text.RegularExpressions.Regex.IsMatch(referenceId, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z"))
//            return NotFound();
//        try
//        {
//            var pdf = await StayInvoicePdfRenderer.GetFinalDiningAsync(referenceId, id, false,
//                environment, configuration, logger);
//            if (pdf is null)
//                return NotFound(new ErrorResponseDto("A completed invoice is not available for this table."));
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{referenceId}.pdf" });
//        }
//        catch (Exception ex)
//        {
//            logger.LogError("Dining invoice preparation failed ({Error}).",
//                ex is StayInvoicePdfException failure ? failure.Code : ex.GetType().Name);
//            return StatusCode(503, new ErrorResponseDto("The dining invoice is temporarily unavailable. Please try again later."));
//        }
//    }

//    /// <summary>
//    /// POST /api/dining/reservations/{referenceId}/cancel
//    /// Scoped to the signed-in guest, so guessing another reference returns
//    /// the same 404 as a made-up one.
//    /// </summary>
//    [HttpPost("reservations/{referenceId}/cancel")]
//    [Authorize]
//    public async Task<IActionResult> CancelReservation(string referenceId)
//    {
//        if (CurrentUserId is null)
//            return Unauthorized(new ErrorResponseDto("Invalid session."));

//        var result = await _dining.CancelReservationAsync(
//            referenceId, CurrentUserId.Value, isAdmin: false);

//        return result.Success
//            ? Ok(new { message = result.Data })
//            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
//    }
//}


using AvioraResort.Data;
using System.Data;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AvioraResort.Models.Common;
using AvioraResort.Models.DTOs;
using AvioraResort.Services;

namespace AvioraResort.Controllers;

/// <summary>
/// Dining venues and table reservations.
///
/// Reading venues and checking a sitting are anonymous - a visitor browses the
/// restaurants long before signing in. Booking a table requires an account, so
/// the reservation is attributable and appears under "my reservations".
/// </summary>
[ApiController]
[Route("api/dining")]
[Produces("application/json")]
public class DiningController : ControllerBase
{
    private readonly IDiningService _dining;

    public DiningController(IDiningService dining) => _dining = dining;

    private int? CurrentUserId =>
        int.TryParse(User.FindFirstValue("uid"), out var id) ? id : null;

    private IActionResult FromResult<T>(ServiceResult<T> result) =>
        result.Success
            ? Ok(result.Data)
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));

    private string FirstValidationError() =>
        ModelState.Values.SelectMany(v => v.Errors)
                         .Select(e => e.ErrorMessage)
                         .FirstOrDefault() ?? "Invalid request.";

    [AllowAnonymous]
    [HttpGet("menu")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> GetMenuDay([FromQuery] DateOnly? date, [FromServices] SqlHelper db)
    {
        if (!date.HasValue) return BadRequest(new ErrorResponseDto("Select a dining date."));
        var items = await db.QueryListAsync("dbo.usp_Dining_GetVenues",
            p => {
                p.Add("@IncludeInactive", SqlDbType.Bit).Value = false;
                p.Add("@ServiceDate", SqlDbType.Date).Value = date.Value.ToDateTime(TimeOnly.MinValue);
            },
            r => new
            {
                itemId = (int)r["ItemId"],
                section = (string)r["Title"],
                subtitle = r["Subtitle"] as string,
                name = (string)r["Name"],
                description = r["Description"] as string,
                price = (decimal)r["UnitPrice"],
                isVegetarian = (bool)r["IsVegetarian"],
                isVegan = (bool)r["IsVegan"],
                isSignature = (bool)r["IsSignature"],
                allergens = r["Allergens"] as string,
                available = (bool)r["Available"]
            });
        return Ok(items);
    }

    // Prices are shared across service dates and venues. A sold-out day stays sold out.
    [Authorize(Roles = "admin")]
    [HttpPut("~/api/admin/dining/menu/{itemId:int}/price")]
    public async Task<IActionResult> UpdateMenuPrice([FromRoute] int itemId,
        [FromBody] DiningPriceChange request, [FromServices] SqlHelper db)
    {
        if (CurrentUserId is not int id || id <= 0) return Forbid();
        if (itemId < 1 || request.ExpectedPrice is not decimal expected ||
            request.NewPrice is not decimal price || !DiningPick.ValidPrice(expected) ||
            !DiningPick.ValidPrice(price) || price == expected)
            return BadRequest(new ErrorResponseDto(
                "Enter a different LKR price from 0 to 10,000,000 with up to two decimal places."));

        var result = await db.ExecuteScalarAsync<int>("dbo.usp_Admin_Dining_UpdatePrice", p =>
        {
            p.Add("@AdminUserId", SqlDbType.Int).Value = id;
            p.Add("@ItemId", SqlDbType.Int).Value = itemId;
            var previous = p.Add("@ExpectedPrice", SqlDbType.Decimal);
            previous.Precision = 18;
            previous.Scale = 2;
            previous.Value = expected;
            var next = p.Add("@NewPrice", SqlDbType.Decimal);
            next.Precision = 18;
            next.Scale = 2;
            next.Value = price;
        });
        if (result == -1) return Forbid();
        if (result == -3)
            return BadRequest(new ErrorResponseDto("Check the item and the new price."));
        if (result != 1)
            return Conflict(new ErrorResponseDto(
                "The item or price has changed. Review the current menu before updating."));
        return Ok(new { itemId, price });
    }

    [Authorize(Roles = "admin")]
    [HttpPut("~/api/admin/dining/menu/availability")]
    public async Task<IActionResult> SetMenuAvailability([FromBody] DiningDayChange request, [FromServices] SqlHelper db)
    {
        if (CurrentUserId is not int id || id <= 0) return Forbid();
        if (request.Date is null || request.Available is null || request.ItemId < 1)
            return BadRequest(new ErrorResponseDto("Choose a date and an item."));
        var result = await db.ExecuteScalarAsync<int>("dbo.usp_Admin_Dining_SetAvailable", p =>
        {
            p.Add("@AdminUserId", SqlDbType.Int).Value = id;
            p.Add("@ServiceDate", SqlDbType.Date).Value = request.Date.Value.ToDateTime(TimeOnly.MinValue);
            p.Add("@ItemId", SqlDbType.Int).Value = request.ItemId;
            p.Add("@Available", SqlDbType.Bit).Value = request.Available.Value;
        });
        if (result == -1) return Forbid();
        if (result != 1) return Conflict(new ErrorResponseDto("The menu changed. Reload and try again."));
        return Ok(new { available = request.Available.Value });
    }

    /// <summary>
    /// GET /api/dining/venues?type=restaurant
    /// Every venue with its gallery, sourcing notes and menu.
    /// </summary>
    [HttpGet("venues")]
    [AllowAnonymous]
    public async Task<IActionResult> GetVenues([FromQuery] string? type)
        => FromResult(await _dining.GetVenuesAsync(type));

    /// <summary>GET /api/dining/venues/{slug}</summary>
    [HttpGet("venues/{slug}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetVenue(string slug)
        => FromResult(await _dining.GetVenueAsync(slug));

    /// <summary>
    /// GET /api/dining/venues/{slug}/availability?date=&amp;time=19:30&amp;partySize=4
    ///
    /// Always 200 when the venue exists. A full sitting comes back as
    /// available = false with a reason - that is an answer, not a failure.
    /// </summary>
    [HttpGet("venues/{slug}/availability")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAvailability(string slug,
                                                     [FromQuery] DiningAvailabilityRequestDto request)
        => FromResult(await _dining.GetAvailabilityAsync(slug, request));

    /// <summary>
    /// POST /api/dining/reservations
    ///
    /// The capacity check runs under a range lock, so two parties going for
    /// the last covers at the same sitting cannot both succeed.
    /// </summary>
    [HttpPost("reservations")]
    [Authorize]
    public async Task<IActionResult> CreateReservation([FromBody] CreateDiningReservationDto request)
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Please sign in to reserve a table."));

        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto(FirstValidationError()));

        var result = await _dining.CreateReservationAsync(CurrentUserId.Value, request);

        return result.Success
            ? Ok(result.Data)
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }

    /// <summary>GET /api/dining/reservations/my</summary>
    [HttpGet("reservations/my")]
    [Authorize]
    public async Task<IActionResult> MyReservations()
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Invalid session."));

        return FromResult(await _dining.GetMyReservationsAsync(CurrentUserId.Value));
    }

    [HttpGet("reservations/{referenceId}/invoice/document")]
    [Authorize]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> FinalInvoice(string referenceId,
        [FromServices] IWebHostEnvironment environment, [FromServices] IConfiguration configuration,
        [FromServices] ILogger<DiningController> logger)
    {
        if (CurrentUserId is not int id || id <= 0) return Unauthorized();
        if (!System.Text.RegularExpressions.Regex.IsMatch(referenceId, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z"))
            return NotFound();
        try
        {
            var pdf = await StayInvoicePdfRenderer.GetFinalDiningAsync(referenceId, id, false,
                environment, configuration, logger);
            if (pdf is null)
                return NotFound(new ErrorResponseDto("A completed invoice is not available for this table."));
            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{referenceId}.pdf" });
        }
        catch (Exception ex)
        {
            logger.LogError("Dining invoice preparation failed ({Error}).",
                ex is StayInvoicePdfException failure ? failure.Code : ex.GetType().Name);
            return StatusCode(503, new ErrorResponseDto("The dining invoice is temporarily unavailable. Please try again later."));
        }
    }

    /// <summary>
    /// POST /api/dining/reservations/{referenceId}/cancel
    /// Scoped to the signed-in guest, so guessing another reference returns
    /// the same 404 as a made-up one.
    /// </summary>
    [HttpPost("reservations/{referenceId}/cancel")]
    [Authorize]
    public async Task<IActionResult> CancelReservation(string referenceId)
    {
        if (CurrentUserId is null)
            return Unauthorized(new ErrorResponseDto("Invalid session."));

        var result = await _dining.CancelReservationAsync(
            referenceId, CurrentUserId.Value, isAdmin: false);

        return result.Success
            ? Ok(new { message = result.Data })
            : StatusCode(result.StatusCode, new ErrorResponseDto(result.Error));
    }
}
