//using System.ComponentModel.DataAnnotations;
//using System.Data;
//using System.Net.Mail;
//using System.Security.Claims;
//using System.Text.RegularExpressions;
//using AvioraResort.Data;
//using AvioraResort.Models.Common;
//using AvioraResort.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Hosting;
//using Microsoft.Extensions.Configuration;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Data.SqlClient;

//namespace AvioraResort.Controllers;

//[ApiController]
//[Authorize(Roles = "admin")]
//[Route("api/admin/settlements")]
//[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//public sealed class AdminSettlementController : ControllerBase
//{
//    private readonly SqlHelper _db;
//    private readonly IEmailSender _email;
//    private readonly ILogger<AdminSettlementController> _logger;
//    private readonly IBookingService _bookings;
//    private readonly IWebHostEnvironment _environment;
//    private readonly IConfiguration _configuration;
//    private const string InvoiceFlowVersion = "invoice-delivery-v7-single-voucher";

//    public AdminSettlementController(SqlHelper db, IEmailSender email, ILogger<AdminSettlementController> logger,
//        IBookingService bookings, IWebHostEnvironment environment, IConfiguration configuration)
//    {
//        _db = db;
//        _email = email;
//        _logger = logger;
//        _bookings = bookings;
//        _environment = environment;
//        _configuration = configuration;
//    }

//    public sealed class ApplyRequest
//    {
//        [Required] public string Action { get; set; } = "";
//        [Required] public decimal? Amount { get; set; }
//        [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "LKR";
//        public bool Confirmed { get; set; }
//        [MaxLength(80)] public string? ReceiptReference { get; set; }
//        [MaxLength(20)] public string? CollectionMethod { get; set; }
//    }

//    public sealed class LookupRequest
//    {
//        [Required, MaxLength(500)] public string[] References { get; set; } = Array.Empty<string>();
//    }

//    private sealed record InvoiceData(string ReferenceId, string? AccountEmail, string AccountName,
//        decimal Amount, string Currency, string? ReceiptReference, string? CollectionMethod,
//        string InvoiceStatus, DiningInvoiceData? Dining, byte[]? PaymentKey);

//    private static bool ValidKind(string kind) => kind is "stay" or "dining";
//    private static bool ValidReference(string? reference) => reference is not null && reference.Length <= 20 &&
//        Regex.IsMatch(reference, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z");
//    private static bool ValidReceipt(string? receipt) => receipt is not null &&
//        Regex.IsMatch(receipt, @"\A(?![0-9]{13,19}\z)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}\z") &&
//        !(Regex.IsMatch(receipt, @"\A[0-9._/\-]+\z") && Regex.Replace(receipt, @"[^0-9]", "").Length is >= 13 and <= 19);
//    private int AdminUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private static string? NullableString(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetString(i);
//    }
//    private static decimal? NullableDecimal(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetDecimal(i);
//    }
//    private static string Str(SqlDataReader r, string name) => NullableString(r, name) ?? "";
//    private static void AddKey(SqlParameterCollection p, string kind, string reference)
//    {
//        p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//        p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = reference;
//    }

//    [HttpPost("{kind}/lookup")]
//    public async Task<IActionResult> Lookup(string kind, [FromBody] LookupRequest request)
//    {
//        if (!ValidKind(kind) || request.References is null || request.References.Length > 500 ||
//            request.References.Any(r => !ValidReference(r)))
//            return BadRequest(new ErrorResponseDto("Invalid reservation lookup."));
//        if (request.References.Length == 0) return Ok(Array.Empty<object>());
//        var rows = await _db.QueryListAsync("dbo.usp_Admin_Settlement_Lookup", p =>
//        {
//            p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//            p.Add("@References", SqlDbType.NVarChar, -1).Value = string.Join(",", request.References.Distinct());
//        }, r => new
//        {
//            referenceId = Str(r, "ReferenceId"),
//            amount = NullableDecimal(r, "Amount"),
//            currency = Str(r, "Currency").Trim(),
//            paymentStatus = Str(r, "PaymentStatus"),
//            collectionMethod = NullableString(r, "CollectionMethod"),
//            receiptReference = NullableString(r, "ReceiptReference"),
//            invoiceStatus = Str(r, "InvoiceStatus"),
//            canEmail = r.GetBoolean(r.GetOrdinal("CanEmail"))
//        });
//        return Ok(rows);
//    }

//    [HttpPost("{kind}/{referenceId}/apply")]
//    public async Task<IActionResult> Apply(string kind, string referenceId, [FromBody] ApplyRequest request)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId) || request.Action is not ("bill" or "pay" or "complete") ||
//            request.Amount is null || request.Amount < 0 || request.Amount > 9999999999999999.99m ||
//            decimal.Round(request.Amount.Value, 2) != request.Amount.Value ||
//            (kind == "stay" && request.Action == "bill") || (kind == "dining" && (request.Currency != "LKR" || request.Amount > 10000000)))
//            return BadRequest(new ErrorResponseDto("Invalid settlement details."));
//        if (AdminUserId <= 0) return Forbid();
//        var receipt = request.ReceiptReference?.Trim();
//        if (request.Confirmed && (!ValidReceipt(receipt) ||
//            (request.Amount == 0 ? request.CollectionMethod != "waived" : request.CollectionMethod is not ("cash" or "card"))))
//            return BadRequest(new ErrorResponseDto("Choose the actual collection method and enter a valid receipt reference. Do not enter card details."));
//        if (request.Action == "bill" && request.Confirmed)
//            return BadRequest(new ErrorResponseDto("Bill entry does not record a payment."));
//        var result = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_Apply", p =>
//        {
//            AddKey(p, kind, referenceId);
//            p.Add("@Action", SqlDbType.NVarChar, 10).Value = request.Action;
//            p.Add("@AdminUserId", SqlDbType.Int).Value = AdminUserId;
//            var amount = p.Add("@Amount", SqlDbType.Decimal);
//            amount.Precision = 18; amount.Scale = 2; amount.Value = request.Amount.Value;
//            p.Add("@Currency", SqlDbType.NChar, 3).Value = request.Currency;
//            p.Add("@Confirmed", SqlDbType.Bit).Value = request.Confirmed;
//            p.Add("@Receipt", SqlDbType.NVarChar, 80).Value = (object?)receipt ?? DBNull.Value;
//            p.Add("@CollectionMethod", SqlDbType.NVarChar, 20).Value = (object?)request.CollectionMethod ?? DBNull.Value;
//        });
//        if (result != 1)
//        {
//            var (code, message) = result switch
//            {
//                -1 => (404, "Reservation not found."),
//                -2 => (409, "The reservation or payment has changed. Refresh before proceeding."),
//                -3 => (400, "Confirm receipt of the full payment and provide a valid reference."),
//                -4 => (409, "Amount, currency or payment records do not match. Refresh and reconcile the bill."),
//                -5 => (409, "This receipt reference is already used by another payment."),
//                -6 => (409, "Another staff action is in progress. Refresh and try again."),
//                _ => (500, "Settlement could not be completed.")
//            };
//            return StatusCode(code, new ErrorResponseDto(message));
//        }
//        // Commit happened in SQL. Email is deliberately outside that transaction.
//        // A mail failure must never undo payment or completion or report an uncommitted checkout.
//        string? invoiceStatus = null;
//        string? invoiceError = null;
//        if (request.Action is "pay" or "complete")
//        {
//            try
//            {
//                var invoice = await GetInvoiceAsync(kind, referenceId);
//                if (invoice is not null)
//                {
//                    // A separate Pay On Resort may already have delivered the PDF while seated.
//                    if (kind == "dining" && invoice.InvoiceStatus == "Sent")
//                        invoiceStatus = "AlreadySent";
//                    else
//                        (invoiceStatus, invoiceError) = await SendInvoiceAsync(kind, invoice, allowRetry: false);
//                }
//                else if (kind == "dining" || request.Action == "complete")
//                {
//                    invoiceStatus = "Unavailable";
//                    invoiceError = "[INVOICE_DATA] Settlement saved, but no eligible settled invoice was returned by the database.";
//                }
//            }
//            catch (Exception)
//            {
//                _logger.LogError("Invoice processing could not be confirmed after a committed settlement.");
//                invoiceStatus = "Unknown";
//                invoiceError = "[INVOICE_STATE] Settlement saved. Invoice delivery could not be confirmed; inspect the backend log and delivery status before retrying.";
//            }
//        }
//        var messageText = request.Action switch
//        {
//            "bill" => "Final bill saved. No payment was recorded.",
//            "pay" => "Payment confirmed.",
//            _ => kind == "stay" ? "Checkout completed." : "Dining completed."
//        };
//        return Ok(new { message = messageText, invoiceStatus, invoiceError, invoiceFlowVersion = InvoiceFlowVersion });
//    }

//    [HttpPost("{kind}/{referenceId}/invoice/send")]
//    public async Task<IActionResult> SendInvoice(string kind, string referenceId, [FromQuery] bool resend = false)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        var invoice = await GetInvoiceAsync(kind, referenceId);
//        if (invoice is null) return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before sending its invoice."));
//        var (status, error) = await SendInvoiceAsync(kind, invoice, allowRetry: true, allowResend: resend);
//        return Ok(new
//        {
//            message = "Invoice delivery result.",
//            invoiceStatus = status,
//            invoiceError = error,
//            invoiceFlowVersion = InvoiceFlowVersion
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/diagnostics")]
//    public async Task<IActionResult> InvoiceDiagnostics(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        InvoiceData? invoice;
//        try { invoice = await GetInvoiceAsync(kind, referenceId); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostics database lookup failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("[INVOICE_DATA] Could not read the settled invoice from the database."));
//        }
//        if (invoice is null) return Conflict(new ErrorResponseDto("[INVOICE_DATA] Confirm the dining payment or complete the paid stay before testing its invoice."));
//        var validEmail = TryGetAccountAddress(invoice.AccountEmail, out _);
//        string pdfStatus = "Failed";
//        string? pdfError = null;
//        int? pdfBytes = null;
//        try
//        {
//            var pdf = await BuildPdfAsync(invoice, diagnostic: true);
//            pdfStatus = "Passed";
//            pdfBytes = pdf.Length;
//        }
//        catch (StayInvoicePdfException ex) { pdfError = $"[{ex.Code}] {ex.Message}"; }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostic PDF failed ({ExceptionType}).", ex.GetType().Name);
//            pdfError = "[PDF_PREPARATION] PDF preparation failed. Check the backend log.";
//        }
//        EmailResult smtp;
//        if (_email is SmtpEmailSender sender)
//        {
//            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(25));
//            smtp = await sender.ProbeAsync(timeout.Token);
//        }
//        else smtp = EmailResult.Failure("[SMTP_PROVIDER] The configured email provider does not support a connection test.");
//        return Ok(new
//        {
//            invoiceFlowVersion = InvoiceFlowVersion,
//            invoiceStatus = invoice.InvoiceStatus,
//            accountEmailValid = validEmail,
//            pdfStatus,
//            pdfError,
//            pdfBytes,
//            smtpStatus = smtp.Sent ? "Connection/authentication passed" : "Failed",
//            smtpError = smtp.Error,
//            message = "Diagnostic only. No email was sent and no payment, checkout or delivery status was changed."
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/document")]
//    public async Task<IActionResult> InvoiceDocument(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        try
//        {
//            var invoice = await GetInvoiceAsync(kind, referenceId);
//            if (invoice is null)
//                return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before downloading its invoice."));
//            var pdf = await BuildPdfAsync(invoice);
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{invoice.ReferenceId}.pdf" });
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            _logger.LogWarning("Invoice PDF blocked: {Code}.", ex.Code);
//            return StatusCode(500, new ErrorResponseDto(ex.Message));
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice PDF generation failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("The PDF could not be prepared. Check the invoice database migration and server configuration."));
//        }
//    }

//    private Task<InvoiceData?> GetInvoiceAsync(string kind, string reference) =>
//        _db.QuerySingleAsync("dbo.usp_Admin_Settlement_InvoiceData", p => AddKey(p, kind, reference), r =>
//        {
//            var id = Str(r, "ReferenceId");
//            var amount = r.GetDecimal(r.GetOrdinal("Amount"));
//            var currency = Str(r, "Currency").Trim();
//            var receipt = NullableString(r, "ReceiptReference");
//            var method = NullableString(r, "CollectionMethod");
//            DiningInvoiceData? dining = null;
//            if (kind == "dining")
//            {
//                dining = new DiningInvoiceData(id, Str(r, "Description"), Str(r, "DiningDate"),
//                    Str(r, "SittingTime"), r.GetInt32(r.GetOrdinal("PartySize")), Str(r, "GuestName"),
//                    Str(r, "GuestEmail"), NullableString(r, "Phone"), NullableString(r, "Occasion"),
//                    r.GetInt32(r.GetOrdinal("NoticeHours")),
//                    Str(r, "DiningStatus"), Str(r, "InvoiceDate"),
//                    NullableString(r, "DietaryNotes"), NullableString(r, "SpecialRequests"));
//            }
//            return new InvoiceData(id, NullableString(r, "AccountEmail"), Str(r, "AccountName"),
//                amount, currency, receipt, method, Str(r, "InvoiceStatus"), dining,
//                dining is null ? null : r.GetFieldValue<byte[]>(r.GetOrdinal("PaymentKey")));
//        });

//    // The browser, download and SMTP attachment must all use the same issued bytes.
//    // Never hold a SQL transaction while the frontend is rendering or SMTP is running.
//    private async Task<byte[]> BuildPdfAsync(InvoiceData invoice, bool diagnostic = false)
//    {
//        if (invoice.Dining is not { } dining) return await BuildStayPdfAsync(invoice);
//        if (diagnostic)
//            return await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);

//        var pdf = await OriginalVoucherAsync(invoice, null);
//        if (pdf is null)
//        {
//            var candidate = await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);
//            pdf = await OriginalVoucherAsync(invoice, candidate);
//        }
//        if (pdf is null || pdf.Length is < 100 or > 5000000 || !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
//            throw new StayInvoicePdfException("VOUCHER_DATA", "The stored Table Voucher is invalid. Check this payment before retrying.");
//        return pdf;
//    }

//    private async Task<byte[]?> OriginalVoucherAsync(InvoiceData invoice, byte[]? candidate)
//    {
//        if (invoice.PaymentKey is not { Length: 32 })
//            throw new StayInvoicePdfException("VOUCHER_KEY", "Install the Table Voucher SQL update and check the payment.");
//        try
//        {
//            return await _db.QuerySingleAsync("dbo.usp_Admin_Dining_TableVoucher", p =>
//            {
//                p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = invoice.ReferenceId;
//                p.Add("@PaymentKey", SqlDbType.Binary, 32).Value = invoice.PaymentKey;
//                p.Add("@Candidate", SqlDbType.VarBinary, -1).Value = (object?)candidate ?? DBNull.Value;
//            }, r => r.GetFieldValue<byte[]>(r.GetOrdinal("PdfBytes")));
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Table Voucher storage failed (SQL error {Number}).", ex.Number);
//            throw new StayInvoicePdfException("VOUCHER_STORE", ex.Number is 51051 or 51052
//                ? "This receipt or account changed. Verify payment details before issuing the voucher."
//                : "Check the Table Voucher SQL update and database permissions.");
//        }
//    }

//    private async Task<byte[]> BuildStayPdfAsync(InvoiceData invoice)
//    {
//        AvioraResort.Models.Common.ServiceResult<AvioraResort.Models.DTOs.BookingDto> result;
//        try { result = await _bookings.GetByReferenceAsync(invoice.ReferenceId, null, isAdmin: true); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Full booking lookup failed during invoice preparation ({ExceptionType}).", ex.GetType().Name);
//            throw new StayInvoicePdfException("BOOKING_LOOKUP", "PDF not sent: the backend could not retrieve full booking details. Check the booking detail procedure and repository mappings.");
//        }
//        var booking = result.Data;
//        if (!result.Success || booking is null || booking.ReferenceId != invoice.ReferenceId ||
//            booking.FinalTotal != invoice.Amount || !string.Equals(booking.Currency.Trim(), invoice.Currency, StringComparison.OrdinalIgnoreCase))
//            throw new StayInvoicePdfException("BOOKING_MISMATCH", "PDF not sent: booking details do not match the settled invoice. Reconcile the reservation.");
//        return await StayInvoicePdfRenderer.RenderAsync(booking, invoice.CollectionMethod,
//            invoice.ReceiptReference, _environment, _configuration, _logger);
//    }

//    private static bool TryGetAccountAddress(string? email, out MailAddress? address)
//    {
//        address = null;
//        var value = email?.Trim();
//        return !string.IsNullOrWhiteSpace(value) && MailAddress.TryCreate(value, out address) &&
//            string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
//    }

//    private async Task<(string Status, string? Error)> SendInvoiceAsync(string kind, InvoiceData invoice, bool allowRetry, bool allowResend = false)
//    {
//        if (invoice.InvoiceStatus == "Sending")
//            return ("Sending", "[CLAIM_BUSY] Another invoice attempt is in progress or was interrupted. Verify delivery before retrying.");
//        if (invoice.InvoiceStatus == "Sent" && !allowResend)
//            return ("Sent", "[ALREADY_SENT] The invoice was already accepted by the mail server; no duplicate was sent.");
//        if (!allowRetry && (invoice.InvoiceStatus is "Failed" or "Unavailable"))
//            return (invoice.InvoiceStatus, "[RETRY_REQUIRED] A previous attempt failed. Use Retry Invoice Email to start a new attempt.");
//        int claim;
//        try
//        {
//            claim = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_ClaimInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@AllowRetry", SqlDbType.Bit).Value = allowRetry;
//                p.Add("@AllowResend", SqlDbType.Bit).Value = allowResend;
//            });
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Invoice claim failed (SQL error {Number}).", ex.Number);
//            return ("Unknown", "[CLAIM_SQL] Invoice attempt could not be started. Verify that the invoice resend procedure accepts @AllowResend and check the database delivery status. No SMTP submission was attempted by this request.");
//        }
//        if (claim != 1)
//        {
//            var current = (await GetInvoiceAsync(kind, invoice.ReferenceId))?.InvoiceStatus ?? "Unknown";
//            return (current, "[CLAIM_NOT_ACQUIRED] No new invoice attempt was started. The database did not grant the delivery claim. Check the delivery status and installed claim procedure.");
//        }
//        string status = "Failed";
//        string? error = null;
//        var stage = "INVOICE_DATA";
//        try
//        {
//            var fresh = await GetInvoiceAsync(kind, invoice.ReferenceId);
//            if (fresh is null)
//                error = "[INVOICE_DATA] No eligible settled invoice was found after claiming the delivery.";
//            else if (!TryGetAccountAddress(fresh.AccountEmail, out var address))
//            {
//                status = "Unavailable";
//                error = "[ACCOUNT_EMAIL] No valid active account email is linked to this reservation.";
//            }
//            else if (!_email.IsConfigured)
//                error = "[SMTP_CONFIG] SMTP is disabled or the host/sender is missing. Check the Email configuration.";
//            else
//            {
//                stage = "PDF_PREPARATION";
//                var pdf = await BuildPdfAsync(fresh);
//                _logger.LogInformation("Invoice PDF ready ({Length} bytes). Starting SMTP submission.", pdf.Length);
//                stage = "SMTP_SUBMISSION";
//                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(660));
//                var message = "Please find your Aviora Resort invoice attached as a PDF.";
//                if (fresh.Dining is not null)
//                {
//                    // Preserve the original Table Voucher. POS payment belongs to the receipt message.
//                    var amount = fresh.Amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture);
//                    var method = fresh.CollectionMethod switch
//                    {
//                        "cash" => "Cash at Resort",
//                        "card" => "Card at Resort",
//                        _ => "No charge"
//                    };
//                    message = $"Your dining invoice for {fresh.ReferenceId} is attached as a PDF. " +
//                        $"Amount paid at the restaurant: {fresh.Currency} {amount}. " +
//                        $"Method: {method}. Receipt reference: {fresh.ReceiptReference}. " +
//                        "Total Due Online on the voucher refers only to the online reservation charge.";
//                }
//                var html = System.Net.WebUtility.HtmlEncode(message);
//                var sent = await _email.SendWithPdfAsync(address!.Address, fresh.AccountName.Trim(),
//                    $"Aviora Resort invoice {fresh.ReferenceId}",
//                    $"<p>Dear Guest,</p><p>{html}</p><p>Thank you for choosing Aviora Resort.</p>",
//                    $"Dear Guest,\n\n{message}\n\nThank you for choosing Aviora Resort.",
//                    pdf, $"Aviora-Invoice-{fresh.ReferenceId}.pdf", timeout.Token);
//                status = sent.Sent ? "Sent" : "Failed";
//                if (!sent.Sent) error = sent.Error ?? "[SMTP_SUBMISSION] SMTP did not confirm acceptance. Verify delivery before retrying.";
//            }
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            status = "Failed";
//            error = $"[{ex.Code}] {ex.Message}";
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice attempt failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
//            status = "Failed";
//            error = $"[{stage}] Invoice processing failed. Check the backend log; if SMTP submission began, verify delivery before retrying.";
//        }
//        if (error is not null) _logger.LogWarning("Invoice attempt stopped: {Diagnostic}", error);
//        try
//        {
//            var finished = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_FinishInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@Status", SqlDbType.NVarChar, 20).Value = status;
//            });
//            if (finished == 1) return (status, error);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice delivery status persistence failed ({ExceptionType}); SMTP outcome: {Status}.", ex.GetType().Name, status);
//        }
//        return ("Unknown", status == "Sent"
//            ? "[STATUS_SAVE] SMTP accepted the email, but the delivery status could not be saved. Do not resend until delivery has been verified."
//            : $"[STATUS_SAVE] Delivery status could not be saved. {error ?? "Check the backend log before retrying."}");
//    }
//}


//using System.ComponentModel.DataAnnotations;
//using System.Data;
//using System.Net.Mail;
//using System.Security.Claims;
//using System.Text.RegularExpressions;
//using AvioraResort.Data;
//using AvioraResort.Models.Common;
//using AvioraResort.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Hosting;
//using Microsoft.Extensions.Configuration;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Data.SqlClient;

//namespace AvioraResort.Controllers;

//[ApiController]
//[Authorize(Roles = "admin")]
//[Route("api/admin/settlements")]
//[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//public sealed class AdminSettlementController : ControllerBase
//{
//    private readonly SqlHelper _db;
//    private readonly IEmailSender _email;
//    private readonly ILogger<AdminSettlementController> _logger;
//    private readonly IBookingService _bookings;
//    private readonly IWebHostEnvironment _environment;
//    private readonly IConfiguration _configuration;
//    private const string InvoiceFlowVersion = "invoice-delivery-v7-single-voucher";

//    public AdminSettlementController(SqlHelper db, IEmailSender email, ILogger<AdminSettlementController> logger,
//        IBookingService bookings, IWebHostEnvironment environment, IConfiguration configuration)
//    {
//        _db = db;
//        _email = email;
//        _logger = logger;
//        _bookings = bookings;
//        _environment = environment;
//        _configuration = configuration;
//    }

//    public sealed class ApplyRequest
//    {
//        [Required] public string Action { get; set; } = "";
//        [Required] public decimal? Amount { get; set; }
//        [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "LKR";
//        public bool Confirmed { get; set; }
//        [MaxLength(80)] public string? ReceiptReference { get; set; }
//        [MaxLength(20)] public string? CollectionMethod { get; set; }
//    }

//    public sealed class LookupRequest
//    {
//        [Required, MaxLength(500)] public string[] References { get; set; } = Array.Empty<string>();
//    }

//    private sealed record InvoiceData(string ReferenceId, string? AccountEmail, string AccountName,
//        decimal Amount, string Currency, string? ReceiptReference, string? CollectionMethod,
//        string InvoiceStatus, DiningInvoiceData? Dining, byte[]? PaymentKey);

//    private static bool ValidKind(string kind) => kind is "stay" or "dining";
//    private static bool ValidReference(string? reference) => reference is not null && reference.Length <= 20 &&
//        Regex.IsMatch(reference, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z");
//    private int AdminUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private static string? NullableString(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetString(i);
//    }
//    private static decimal? NullableDecimal(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetDecimal(i);
//    }
//    private static string Str(SqlDataReader r, string name) => NullableString(r, name) ?? "";
//    private static void AddKey(SqlParameterCollection p, string kind, string reference)
//    {
//        p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//        p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = reference;
//    }

//    [HttpPost("{kind}/lookup")]
//    public async Task<IActionResult> Lookup(string kind, [FromBody] LookupRequest request)
//    {
//        if (!ValidKind(kind) || request.References is null || request.References.Length > 500 ||
//            request.References.Any(r => !ValidReference(r)))
//            return BadRequest(new ErrorResponseDto("Invalid reservation lookup."));
//        if (request.References.Length == 0) return Ok(Array.Empty<object>());
//        var rows = await _db.QueryListAsync("dbo.usp_Admin_Settlement_Lookup", p =>
//        {
//            p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//            p.Add("@References", SqlDbType.NVarChar, -1).Value = string.Join(",", request.References.Distinct());
//        }, r => new
//        {
//            referenceId = Str(r, "ReferenceId"),
//            amount = NullableDecimal(r, "Amount"),
//            currency = Str(r, "Currency").Trim(),
//            paymentStatus = Str(r, "PaymentStatus"),
//            collectionMethod = NullableString(r, "CollectionMethod"),
//            receiptReference = NullableString(r, "ReceiptReference"),
//            invoiceStatus = Str(r, "InvoiceStatus"),
//            canEmail = r.GetBoolean(r.GetOrdinal("CanEmail"))
//        });
//        return Ok(rows);
//    }

//    [HttpPost("{kind}/{referenceId}/apply")]
//    public async Task<IActionResult> Apply(string kind, string referenceId, [FromBody] ApplyRequest request)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId) || request.Action is not ("bill" or "pay" or "complete") ||
//            request.Amount is null || request.Amount < 0 || request.Amount > 9999999999999999.99m ||
//            decimal.Round(request.Amount.Value, 2) != request.Amount.Value ||
//            (kind == "stay" && request.Action == "bill") || (kind == "dining" && (request.Currency != "LKR" || request.Amount > 10000000)))
//            return BadRequest(new ErrorResponseDto("Invalid settlement details."));
//        if (AdminUserId <= 0) return Forbid();
//        var receipt = request.ReceiptReference?.Trim();
//        if (request.Confirmed && (!AvioraResort.Security.ReceiptPolicy.ValidReceipt(receipt) ||
//            (request.Amount == 0 ? request.CollectionMethod != "waived" : request.CollectionMethod is not ("cash" or "card"))))
//            return BadRequest(new ErrorResponseDto("Choose the actual collection method and enter a valid receipt reference. Do not enter card details."));
//        if (request.Action == "bill" && request.Confirmed)
//            return BadRequest(new ErrorResponseDto("Bill entry does not record a payment."));
//        var result = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_Apply", p =>
//        {
//            AddKey(p, kind, referenceId);
//            p.Add("@Action", SqlDbType.NVarChar, 10).Value = request.Action;
//            p.Add("@AdminUserId", SqlDbType.Int).Value = AdminUserId;
//            var amount = p.Add("@Amount", SqlDbType.Decimal);
//            amount.Precision = 18; amount.Scale = 2; amount.Value = request.Amount.Value;
//            p.Add("@Currency", SqlDbType.NChar, 3).Value = request.Currency;
//            p.Add("@Confirmed", SqlDbType.Bit).Value = request.Confirmed;
//            p.Add("@Receipt", SqlDbType.NVarChar, 80).Value = (object?)receipt ?? DBNull.Value;
//            p.Add("@CollectionMethod", SqlDbType.NVarChar, 20).Value = (object?)request.CollectionMethod ?? DBNull.Value;
//        });
//        if (result != 1)
//        {
//            var (code, message) = result switch
//            {
//                -1 => (404, "Reservation not found."),
//                -2 => (409, "The reservation or payment has changed. Refresh before proceeding."),
//                -3 => (400, "Confirm receipt of the full payment and provide a valid reference."),
//                -4 => (409, "Amount, currency or payment records do not match. Refresh and reconcile the bill."),
//                -5 => (409, "This receipt reference is already used by another payment."),
//                -6 => (409, "Another staff action is in progress. Refresh and try again."),
//                _ => (500, "Settlement could not be completed.")
//            };
//            return StatusCode(code, new ErrorResponseDto(message));
//        }
//        // Commit happened in SQL. Email is deliberately outside that transaction.
//        // A mail failure must never undo payment or completion or report an uncommitted checkout.
//        string? invoiceStatus = null;
//        string? invoiceError = null;
//        if (request.Action is "pay" or "complete")
//        {
//            try
//            {
//                var invoice = await GetInvoiceAsync(kind, referenceId);
//                if (invoice is not null)
//                {
//                    // A separate Pay On Resort may already have delivered the PDF while seated.
//                    if (kind == "dining" && invoice.InvoiceStatus == "Sent")
//                        invoiceStatus = "AlreadySent";
//                    else
//                        (invoiceStatus, invoiceError) = await SendInvoiceAsync(kind, invoice, allowRetry: false);
//                }
//                else if (kind == "dining" || request.Action == "complete")
//                {
//                    invoiceStatus = "Unavailable";
//                    invoiceError = "[INVOICE_DATA] Settlement saved, but no eligible settled invoice was returned by the database.";
//                }
//            }
//            catch (Exception)
//            {
//                _logger.LogError("Invoice processing could not be confirmed after a committed settlement.");
//                invoiceStatus = "Unknown";
//                invoiceError = "[INVOICE_STATE] Settlement saved. Invoice delivery could not be confirmed; inspect the backend log and delivery status before retrying.";
//            }
//        }
//        var messageText = request.Action switch
//        {
//            "bill" => "Final bill saved. No payment was recorded.",
//            "pay" => "Payment confirmed.",
//            _ => kind == "stay" ? "Checkout completed." : "Dining completed."
//        };
//        return Ok(new { message = messageText, invoiceStatus, invoiceError, invoiceFlowVersion = InvoiceFlowVersion });
//    }

//    [HttpPost("{kind}/{referenceId}/invoice/send")]
//    public async Task<IActionResult> SendInvoice(string kind, string referenceId, [FromQuery] bool resend = false)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        var invoice = await GetInvoiceAsync(kind, referenceId);
//        if (invoice is null) return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before sending its invoice."));
//        var (status, error) = await SendInvoiceAsync(kind, invoice, allowRetry: true, allowResend: resend);
//        return Ok(new
//        {
//            message = "Invoice delivery result.",
//            invoiceStatus = status,
//            invoiceError = error,
//            invoiceFlowVersion = InvoiceFlowVersion
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/diagnostics")]
//    public async Task<IActionResult> InvoiceDiagnostics(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        InvoiceData? invoice;
//        try { invoice = await GetInvoiceAsync(kind, referenceId); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostics database lookup failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("[INVOICE_DATA] Could not read the settled invoice from the database."));
//        }
//        if (invoice is null) return Conflict(new ErrorResponseDto("[INVOICE_DATA] Confirm the dining payment or complete the paid stay before testing its invoice."));
//        var validEmail = TryGetAccountAddress(invoice.AccountEmail, out _);
//        string pdfStatus = "Failed";
//        string? pdfError = null;
//        int? pdfBytes = null;
//        try
//        {
//            var pdf = await BuildPdfAsync(invoice, diagnostic: true);
//            pdfStatus = "Passed";
//            pdfBytes = pdf.Length;
//        }
//        catch (StayInvoicePdfException ex) { pdfError = $"[{ex.Code}] {ex.Message}"; }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostic PDF failed ({ExceptionType}).", ex.GetType().Name);
//            pdfError = "[PDF_PREPARATION] PDF preparation failed. Check the backend log.";
//        }
//        EmailResult smtp;
//        if (_email is SmtpEmailSender sender)
//        {
//            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(25));
//            smtp = await sender.ProbeAsync(timeout.Token);
//        }
//        else smtp = EmailResult.Failure("[SMTP_PROVIDER] The configured email provider does not support a connection test.");
//        return Ok(new
//        {
//            invoiceFlowVersion = InvoiceFlowVersion,
//            invoiceStatus = invoice.InvoiceStatus,
//            accountEmailValid = validEmail,
//            pdfStatus,
//            pdfError,
//            pdfBytes,
//            smtpStatus = smtp.Sent ? "Connection/authentication passed" : "Failed",
//            smtpError = smtp.Error,
//            message = "Diagnostic only. No email was sent and no payment, checkout or delivery status was changed."
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/document")]
//    public async Task<IActionResult> InvoiceDocument(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        try
//        {
//            var invoice = await GetInvoiceAsync(kind, referenceId);
//            if (invoice is null)
//                return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before downloading its invoice."));
//            var pdf = await BuildPdfAsync(invoice);
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{invoice.ReferenceId}.pdf" });
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            _logger.LogWarning("Invoice PDF blocked: {Code}.", ex.Code);
//            return StatusCode(500, new ErrorResponseDto(ex.Message));
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice PDF generation failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("The PDF could not be prepared. Check the invoice database migration and server configuration."));
//        }
//    }

//    private Task<InvoiceData?> GetInvoiceAsync(string kind, string reference) =>
//        _db.QuerySingleAsync("dbo.usp_Admin_Settlement_InvoiceData", p => AddKey(p, kind, reference), r =>
//        {
//            var id = Str(r, "ReferenceId");
//            var amount = r.GetDecimal(r.GetOrdinal("Amount"));
//            var currency = Str(r, "Currency").Trim();
//            var receipt = NullableString(r, "ReceiptReference");
//            var method = NullableString(r, "CollectionMethod");
//            DiningInvoiceData? dining = null;
//            if (kind == "dining")
//            {
//                dining = new DiningInvoiceData(id, Str(r, "Description"), Str(r, "DiningDate"),
//                    Str(r, "SittingTime"), r.GetInt32(r.GetOrdinal("PartySize")), Str(r, "GuestName"),
//                    Str(r, "GuestEmail"), NullableString(r, "Phone"), NullableString(r, "Occasion"),
//                    r.GetInt32(r.GetOrdinal("NoticeHours")),
//                    Str(r, "DiningStatus"), Str(r, "InvoiceDate"),
//                    NullableString(r, "DietaryNotes"), NullableString(r, "SpecialRequests"));
//            }
//            return new InvoiceData(id, NullableString(r, "AccountEmail"), Str(r, "AccountName"),
//                amount, currency, receipt, method, Str(r, "InvoiceStatus"), dining,
//                dining is null ? null : r.GetFieldValue<byte[]>(r.GetOrdinal("PaymentKey")));
//        });

//    // The browser, download and SMTP attachment must all use the same issued bytes.
//    // Never hold a SQL transaction while the frontend is rendering or SMTP is running.
//    private async Task<byte[]> BuildPdfAsync(InvoiceData invoice, bool diagnostic = false)
//    {
//        if (invoice.Dining is not { } dining) return await BuildStayPdfAsync(invoice);
//        if (diagnostic)
//            return await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);

//        var pdf = await OriginalVoucherAsync(invoice, null);
//        if (pdf is null)
//        {
//            var candidate = await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);
//            pdf = await OriginalVoucherAsync(invoice, candidate);
//        }
//        if (pdf is null || pdf.Length is < 100 or > 5000000 || !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
//            throw new StayInvoicePdfException("VOUCHER_DATA", "The stored Table Voucher is invalid. Check this payment before retrying.");
//        return pdf;
//    }

//    private async Task<byte[]?> OriginalVoucherAsync(InvoiceData invoice, byte[]? candidate)
//    {
//        if (invoice.PaymentKey is not { Length: 32 })
//            throw new StayInvoicePdfException("VOUCHER_KEY", "Install the Table Voucher SQL update and check the payment.");
//        try
//        {
//            return await _db.QuerySingleAsync("dbo.usp_Admin_Dining_TableVoucher", p =>
//            {
//                p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = invoice.ReferenceId;
//                p.Add("@PaymentKey", SqlDbType.Binary, 32).Value = invoice.PaymentKey;
//                p.Add("@Candidate", SqlDbType.VarBinary, -1).Value = (object?)candidate ?? DBNull.Value;
//            }, r => r.GetFieldValue<byte[]>(r.GetOrdinal("PdfBytes")));
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Table Voucher storage failed (SQL error {Number}).", ex.Number);
//            throw new StayInvoicePdfException("VOUCHER_STORE", ex.Number is 51051 or 51052
//                ? "This receipt or account changed. Verify payment details before issuing the voucher."
//                : "Check the Table Voucher SQL update and database permissions.");
//        }
//    }

//    private async Task<byte[]> BuildStayPdfAsync(InvoiceData invoice)
//    {
//        AvioraResort.Models.Common.ServiceResult<AvioraResort.Models.DTOs.BookingDto> result;
//        try { result = await _bookings.GetByReferenceAsync(invoice.ReferenceId, null, isAdmin: true); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Full booking lookup failed during invoice preparation ({ExceptionType}).", ex.GetType().Name);
//            throw new StayInvoicePdfException("BOOKING_LOOKUP", "PDF not sent: the backend could not retrieve full booking details. Check the booking detail procedure and repository mappings.");
//        }
//        var booking = result.Data;
//        if (!result.Success || booking is null || booking.ReferenceId != invoice.ReferenceId ||
//            booking.FinalTotal != invoice.Amount || !string.Equals(booking.Currency.Trim(), invoice.Currency, StringComparison.OrdinalIgnoreCase))
//            throw new StayInvoicePdfException("BOOKING_MISMATCH", "PDF not sent: booking details do not match the settled invoice. Reconcile the reservation.");
//        return await StayInvoicePdfRenderer.RenderAsync(booking, invoice.CollectionMethod,
//            invoice.ReceiptReference, _environment, _configuration, _logger);
//    }

//    private static bool TryGetAccountAddress(string? email, out MailAddress? address)
//    {
//        address = null;
//        var value = email?.Trim();
//        return !string.IsNullOrWhiteSpace(value) && MailAddress.TryCreate(value, out address) &&
//            string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
//    }

//    private async Task<(string Status, string? Error)> SendInvoiceAsync(string kind, InvoiceData invoice, bool allowRetry, bool allowResend = false)
//    {
//        if (invoice.InvoiceStatus == "Sending")
//            return ("Sending", "[CLAIM_BUSY] Another invoice attempt is in progress or was interrupted. Verify delivery before retrying.");
//        if (invoice.InvoiceStatus == "Sent" && !allowResend)
//            return ("Sent", "[ALREADY_SENT] The invoice was already accepted by the mail server; no duplicate was sent.");
//        if (!allowRetry && (invoice.InvoiceStatus is "Failed" or "Unavailable"))
//            return (invoice.InvoiceStatus, "[RETRY_REQUIRED] A previous attempt failed. Use Retry Invoice Email to start a new attempt.");
//        int claim;
//        try
//        {
//            claim = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_ClaimInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@AllowRetry", SqlDbType.Bit).Value = allowRetry;
//                p.Add("@AllowResend", SqlDbType.Bit).Value = allowResend;
//            });
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Invoice claim failed (SQL error {Number}).", ex.Number);
//            return ("Unknown", "[CLAIM_SQL] Invoice attempt could not be started. Verify that the invoice resend procedure accepts @AllowResend and check the database delivery status. No SMTP submission was attempted by this request.");
//        }
//        if (claim != 1)
//        {
//            var current = (await GetInvoiceAsync(kind, invoice.ReferenceId))?.InvoiceStatus ?? "Unknown";
//            return (current, "[CLAIM_NOT_ACQUIRED] No new invoice attempt was started. The database did not grant the delivery claim. Check the delivery status and installed claim procedure.");
//        }
//        string status = "Failed";
//        string? error = null;
//        var stage = "INVOICE_DATA";
//        try
//        {
//            var fresh = await GetInvoiceAsync(kind, invoice.ReferenceId);
//            if (fresh is null)
//                error = "[INVOICE_DATA] No eligible settled invoice was found after claiming the delivery.";
//            else if (!TryGetAccountAddress(fresh.AccountEmail, out var address))
//            {
//                status = "Unavailable";
//                error = "[ACCOUNT_EMAIL] No valid active account email is linked to this reservation.";
//            }
//            else if (!_email.IsConfigured)
//                error = "[SMTP_CONFIG] SMTP is disabled or the host/sender is missing. Check the Email configuration.";
//            else
//            {
//                stage = "PDF_PREPARATION";
//                var pdf = await BuildPdfAsync(fresh);
//                // Rendering can take time. Re-read the linked account immediately before SMTP.
//                var verified = await GetInvoiceAsync(kind, invoice.ReferenceId);
//                if (verified is null || verified.ReferenceId != fresh.ReferenceId ||
//                    verified.Amount != fresh.Amount || verified.Currency != fresh.Currency ||
//                    verified.ReceiptReference != fresh.ReceiptReference ||
//                    !string.Equals(verified.AccountEmail, fresh.AccountEmail, StringComparison.OrdinalIgnoreCase) ||
//                    !Enumerable.SequenceEqual(verified.PaymentKey ?? Array.Empty<byte>(), fresh.PaymentKey ?? Array.Empty<byte>()))
//                    throw new StayInvoicePdfException("RECIPIENT_CHANGED", "The invoice or recipient changed. Review this payment before retrying.");
//                _logger.LogInformation("Invoice PDF ready ({Length} bytes). Starting SMTP submission.", pdf.Length);
//                stage = "SMTP_SUBMISSION";
//                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(660));
//                var message = "Please find your Aviora Resort invoice attached as a PDF.";
//                if (fresh.Dining is not null)
//                {
//                    // Preserve the original Table Voucher. POS payment belongs to the receipt message.
//                    var amount = fresh.Amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture);
//                    var method = fresh.CollectionMethod switch
//                    {
//                        "cash" => "Cash at Resort",
//                        "card" => "Card at Resort",
//                        _ => "No charge"
//                    };
//                    message = $"Your dining invoice for {fresh.ReferenceId} is attached as a PDF. " +
//                        $"Amount paid at the restaurant: {fresh.Currency} {amount}. " +
//                        $"Method: {method}. Receipt reference: {fresh.ReceiptReference}. " +
//                        "Total Due Online on the voucher refers only to the online reservation charge.";
//                }
//                var html = System.Net.WebUtility.HtmlEncode(message);
//                var sent = await _email.SendWithPdfAsync(address!.Address, fresh.AccountName.Trim(),
//                    $"Aviora Resort invoice {fresh.ReferenceId}",
//                    $"<p>Dear Guest,</p><p>{html}</p><p>Thank you for choosing Aviora Resort.</p>",
//                    $"Dear Guest,\n\n{message}\n\nThank you for choosing Aviora Resort.",
//                    pdf, $"Aviora-Invoice-{fresh.ReferenceId}.pdf", timeout.Token);
//                status = sent.Sent ? "Sent" : "Failed";
//                if (!sent.Sent) error = sent.Error ?? "[SMTP_SUBMISSION] SMTP did not confirm acceptance. Verify delivery before retrying.";
//            }
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            status = "Failed";
//            error = $"[{ex.Code}] {ex.Message}";
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice attempt failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
//            status = "Failed";
//            error = $"[{stage}] Invoice processing failed. Check the backend log; if SMTP submission began, verify delivery before retrying.";
//        }
//        if (error is not null) _logger.LogWarning("Invoice attempt stopped: {Diagnostic}", error);
//        try
//        {
//            var finished = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_FinishInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@Status", SqlDbType.NVarChar, 20).Value = status;
//            });
//            if (finished == 1) return (status, error);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice delivery status persistence failed ({ExceptionType}); SMTP outcome: {Status}.", ex.GetType().Name, status);
//        }
//        return ("Unknown", status == "Sent"
//            ? "[STATUS_SAVE] SMTP accepted the email, but the delivery status could not be saved. Do not resend until delivery has been verified."
//            : $"[STATUS_SAVE] Delivery status could not be saved. {error ?? "Check the backend log before retrying."}");
//    }
//}


//using System.ComponentModel.DataAnnotations;
//using System.Data;
//using System.Net.Mail;
//using System.Security.Claims;
//using System.Text.RegularExpressions;
//using AvioraResort.Data;
//using AvioraResort.Models.Common;
//using AvioraResort.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Hosting;
//using Microsoft.Extensions.Configuration;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Data.SqlClient;

//namespace AvioraResort.Controllers;

//[ApiController]
//[Authorize(Roles = "admin")]
//[Route("api/admin/settlements")]
//[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//public sealed class AdminSettlementController : ControllerBase
//{
//    private readonly SqlHelper _db;
//    private readonly IEmailSender _email;
//    private readonly ILogger<AdminSettlementController> _logger;
//    private readonly IBookingService _bookings;
//    private readonly IWebHostEnvironment _environment;
//    private readonly IConfiguration _configuration;
//    private const string InvoiceFlowVersion = "invoice-delivery-v7-single-voucher";

//    public AdminSettlementController(SqlHelper db, IEmailSender email, ILogger<AdminSettlementController> logger,
//        IBookingService bookings, IWebHostEnvironment environment, IConfiguration configuration)
//    {
//        _db = db;
//        _email = email;
//        _logger = logger;
//        _bookings = bookings;
//        _environment = environment;
//        _configuration = configuration;
//    }

//    public sealed class ApplyRequest
//    {
//        [Required] public string Action { get; set; } = "";
//        [Required] public decimal? Amount { get; set; }
//        public decimal? AmountTendered { get; set; }
//        [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "LKR";
//        public bool Confirmed { get; set; }
//        [MaxLength(80)] public string? ReceiptReference { get; set; }
//        [MaxLength(20)] public string? CollectionMethod { get; set; }
//    }

//    public sealed class LookupRequest
//    {
//        [Required, MaxLength(500)] public string[] References { get; set; } = Array.Empty<string>();
//    }

//    private sealed record InvoiceData(string ReferenceId, string? AccountEmail, string AccountName,
//        decimal Amount, string Currency, string? ReceiptReference, string? CollectionMethod,
//        string InvoiceStatus, DiningInvoiceData? Dining, byte[]? PaymentKey);

//    private static bool ValidKind(string kind) => kind is "stay" or "dining";
//    private static bool ValidReference(string? reference) => reference is not null && reference.Length <= 20 &&
//        Regex.IsMatch(reference, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z");
//    private int AdminUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private static string? NullableString(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetString(i);
//    }
//    private static decimal? NullableDecimal(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetDecimal(i);
//    }
//    private static string Str(SqlDataReader r, string name) => NullableString(r, name) ?? "";
//    private static void AddKey(SqlParameterCollection p, string kind, string reference)
//    {
//        p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//        p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = reference;
//    }

//    [HttpPost("{kind}/lookup")]
//    public async Task<IActionResult> Lookup(string kind, [FromBody] LookupRequest request)
//    {
//        if (!ValidKind(kind) || request.References is null || request.References.Length > 500 ||
//            request.References.Any(r => !ValidReference(r)))
//            return BadRequest(new ErrorResponseDto("Invalid reservation lookup."));
//        if (request.References.Length == 0) return Ok(Array.Empty<object>());
//        var rows = await _db.QueryListAsync("dbo.usp_Admin_Settlement_Lookup", p =>
//        {
//            p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//            p.Add("@References", SqlDbType.NVarChar, -1).Value = string.Join(",", request.References.Distinct());
//        }, r => new
//        {
//            referenceId = Str(r, "ReferenceId"),
//            amount = NullableDecimal(r, "Amount"),
//            currency = Str(r, "Currency").Trim(),
//            paymentStatus = Str(r, "PaymentStatus"),
//            collectionMethod = NullableString(r, "CollectionMethod"),
//            receiptReference = kind == "dining" ? NullableString(r, "ReceiptReference") : null,
//            amountTendered = kind == "stay" ? NullableDecimal(r, "AmountTendered") : null,
//            invoiceStatus = Str(r, "InvoiceStatus"),
//            canEmail = r.GetBoolean(r.GetOrdinal("CanEmail"))
//        });
//        return Ok(rows);
//    }

//    [HttpPost("{kind}/{referenceId}/apply")]
//    public async Task<IActionResult> Apply(string kind, string referenceId, [FromBody] ApplyRequest request)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId) || request.Action is not ("bill" or "pay" or "complete") ||
//            request.Amount is null || request.Amount < 0 || request.Amount > 9999999999999999.99m ||
//            decimal.Round(request.Amount.Value, 2) != request.Amount.Value ||
//            (kind == "stay" && request.Action == "bill") || (kind == "dining" && (request.Currency != "LKR" || request.Amount > 10000000)))
//            return BadRequest(new ErrorResponseDto("Invalid settlement details."));
//        if (AdminUserId <= 0) return Forbid();
//        var receipt = request.ReceiptReference?.Trim();
//        // Stays use the verified reservation reference internally. Only the amount
//        // applied to the bill is revenue. Cash in excess of it is returned to the guest.
//        if (kind == "stay")
//        {
//            receipt = null;
//            if (request.Confirmed)
//            {
//                if (request.CollectionMethod is not ("cash" or "card") || request.Amount.Value <= 0 ||
//                    request.AmountTendered is not decimal tender || tender < request.Amount.Value ||
//                    tender > 9999999999999999.99m || decimal.Round(tender, 2) != tender ||
//                    (request.CollectionMethod == "card" && tender != request.Amount.Value))
//                    return BadRequest(new ErrorResponseDto("Cash must cover the bill. Card payments must match the total exactly."));
//            }
//            else if (request.Action != "complete" || request.AmountTendered is not null || request.CollectionMethod is not null)
//                return BadRequest(new ErrorResponseDto("Refresh the reservation and verify the payment before checkout."));
//        }
//        else if (request.Confirmed && (!AvioraResort.Security.ReceiptPolicy.ValidReceipt(receipt) ||
//            (request.Amount == 0 ? request.CollectionMethod != "waived" : request.CollectionMethod is not ("cash" or "card"))))
//            return BadRequest(new ErrorResponseDto("Choose the actual collection method and enter a valid receipt reference. Do not enter card details."));
//        if (request.Action == "bill" && request.Confirmed)
//            return BadRequest(new ErrorResponseDto("Bill entry does not record a payment."));
//        var result = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_Apply", p =>
//        {
//            AddKey(p, kind, referenceId);
//            p.Add("@Action", SqlDbType.NVarChar, 10).Value = request.Action;
//            p.Add("@AdminUserId", SqlDbType.Int).Value = AdminUserId;
//            var amount = p.Add("@Amount", SqlDbType.Decimal);
//            amount.Precision = 18; amount.Scale = 2; amount.Value = request.Amount.Value;
//            p.Add("@Currency", SqlDbType.NChar, 3).Value = request.Currency;
//            p.Add("@Confirmed", SqlDbType.Bit).Value = request.Confirmed;
//            p.Add("@Receipt", SqlDbType.NVarChar, 80).Value = (object?)receipt ?? DBNull.Value;
//            p.Add("@CollectionMethod", SqlDbType.NVarChar, 20).Value = (object?)request.CollectionMethod ?? DBNull.Value;
//            if (kind == "stay")
//            {
//                var tendered = p.Add("@AmountTendered", SqlDbType.Decimal);
//                tendered.Precision = 18;
//                tendered.Scale = 2;
//                tendered.Value = (object?)request.AmountTendered ?? DBNull.Value;
//            }
//        });
//        if (result != 1)
//        {
//            var (code, message) = result switch
//            {
//                -1 => (404, "Reservation not found."),
//                -2 => (409, "The reservation or payment has changed. Refresh before proceeding."),
//                -3 => (400, kind == "stay" ? "Confirm the full room payment." : "Confirm receipt of the full payment and provide a valid reference."),
//                -7 => (400, "Verify the amount received and the payment method."),
//                -4 => (409, "Amount, currency or payment records do not match. Refresh and reconcile the bill."),
//                -5 => (409, "This receipt reference is already used by another payment."),
//                -6 => (409, "Another staff action is in progress. Refresh and try again."),
//                _ => (500, "Settlement could not be completed.")
//            };
//            return StatusCode(code, new ErrorResponseDto(message));
//        }
//        // Commit happened in SQL. Email is deliberately outside that transaction.
//        // A mail failure must never undo payment or completion or report an uncommitted checkout.
//        string? invoiceStatus = null;
//        string? invoiceError = null;
//        if (request.Action is "pay" or "complete")
//        {
//            try
//            {
//                var invoice = await GetInvoiceAsync(kind, referenceId);
//                if (invoice is not null)
//                {
//                    // A separate Pay On Resort may already have delivered the PDF while seated.
//                    if (kind == "dining" && invoice.InvoiceStatus == "Sent")
//                        invoiceStatus = "AlreadySent";
//                    else
//                        (invoiceStatus, invoiceError) = await SendInvoiceAsync(kind, invoice, allowRetry: false);
//                }
//                else if (kind == "dining" || request.Action == "complete")
//                {
//                    invoiceStatus = "Unavailable";
//                    invoiceError = "[INVOICE_DATA] Settlement saved, but no eligible settled invoice was returned by the database.";
//                }
//            }
//            catch (Exception)
//            {
//                _logger.LogError("Invoice processing could not be confirmed after a committed settlement.");
//                invoiceStatus = "Unknown";
//                invoiceError = "[INVOICE_STATE] Settlement saved. Invoice delivery could not be confirmed; inspect the backend log and delivery status before retrying.";
//            }
//        }
//        var messageText = request.Action switch
//        {
//            "bill" => "Final bill saved. No payment was recorded.",
//            "pay" => "Payment confirmed.",
//            _ => kind == "stay" ? "Checkout completed." : "Dining completed."
//        };
//        return Ok(new { message = messageText, invoiceStatus, invoiceError, invoiceFlowVersion = InvoiceFlowVersion });
//    }

//    [HttpPost("{kind}/{referenceId}/invoice/send")]
//    public async Task<IActionResult> SendInvoice(string kind, string referenceId, [FromQuery] bool resend = false)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        var invoice = await GetInvoiceAsync(kind, referenceId);
//        if (invoice is null) return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before sending its invoice."));
//        var (status, error) = await SendInvoiceAsync(kind, invoice, allowRetry: true, allowResend: resend);
//        return Ok(new
//        {
//            message = "Invoice delivery result.",
//            invoiceStatus = status,
//            invoiceError = error,
//            invoiceFlowVersion = InvoiceFlowVersion
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/diagnostics")]
//    public async Task<IActionResult> InvoiceDiagnostics(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        InvoiceData? invoice;
//        try { invoice = await GetInvoiceAsync(kind, referenceId); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostics database lookup failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("[INVOICE_DATA] Could not read the settled invoice from the database."));
//        }
//        if (invoice is null) return Conflict(new ErrorResponseDto("[INVOICE_DATA] Confirm the dining payment or complete the paid stay before testing its invoice."));
//        var validEmail = TryGetAccountAddress(invoice.AccountEmail, out _);
//        string pdfStatus = "Failed";
//        string? pdfError = null;
//        int? pdfBytes = null;
//        try
//        {
//            var pdf = await BuildPdfAsync(invoice, diagnostic: true);
//            pdfStatus = "Passed";
//            pdfBytes = pdf.Length;
//        }
//        catch (StayInvoicePdfException ex) { pdfError = $"[{ex.Code}] {ex.Message}"; }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostic PDF failed ({ExceptionType}).", ex.GetType().Name);
//            pdfError = "[PDF_PREPARATION] PDF preparation failed. Check the backend log.";
//        }
//        EmailResult smtp;
//        if (_email is SmtpEmailSender sender)
//        {
//            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(25));
//            smtp = await sender.ProbeAsync(timeout.Token);
//        }
//        else smtp = EmailResult.Failure("[SMTP_PROVIDER] The configured email provider does not support a connection test.");
//        return Ok(new
//        {
//            invoiceFlowVersion = InvoiceFlowVersion,
//            invoiceStatus = invoice.InvoiceStatus,
//            accountEmailValid = validEmail,
//            pdfStatus,
//            pdfError,
//            pdfBytes,
//            smtpStatus = smtp.Sent ? "Connection/authentication passed" : "Failed",
//            smtpError = smtp.Error,
//            message = "Diagnostic only. No email was sent and no payment, checkout or delivery status was changed."
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/document")]
//    public async Task<IActionResult> InvoiceDocument(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        try
//        {
//            var invoice = await GetInvoiceAsync(kind, referenceId);
//            if (invoice is null)
//                return Conflict(new ErrorResponseDto("Confirm the dining payment or complete the paid stay before downloading its invoice."));
//            var pdf = await BuildPdfAsync(invoice);
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{invoice.ReferenceId}.pdf" });
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            _logger.LogWarning("Invoice PDF blocked: {Code}.", ex.Code);
//            return StatusCode(500, new ErrorResponseDto(ex.Message));
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice PDF generation failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("The PDF could not be prepared. Check the invoice database migration and server configuration."));
//        }
//    }

//    private Task<InvoiceData?> GetInvoiceAsync(string kind, string reference) =>
//        _db.QuerySingleAsync("dbo.usp_Admin_Settlement_InvoiceData", p => AddKey(p, kind, reference), r =>
//        {
//            var id = Str(r, "ReferenceId");
//            var amount = r.GetDecimal(r.GetOrdinal("Amount"));
//            var currency = Str(r, "Currency").Trim();
//            var receipt = NullableString(r, "ReceiptReference");
//            var method = NullableString(r, "CollectionMethod");
//            DiningInvoiceData? dining = null;
//            if (kind == "dining")
//            {
//                dining = new DiningInvoiceData(id, Str(r, "Description"), Str(r, "DiningDate"),
//                    Str(r, "SittingTime"), r.GetInt32(r.GetOrdinal("PartySize")), Str(r, "GuestName"),
//                    Str(r, "GuestEmail"), NullableString(r, "Phone"), NullableString(r, "Occasion"),
//                    r.GetInt32(r.GetOrdinal("NoticeHours")),
//                    Str(r, "DiningStatus"), Str(r, "InvoiceDate"),
//                    NullableString(r, "DietaryNotes"), NullableString(r, "SpecialRequests"));
//            }
//            return new InvoiceData(id, NullableString(r, "AccountEmail"), Str(r, "AccountName"),
//                amount, currency, receipt, method, Str(r, "InvoiceStatus"), dining,
//                dining is null ? null : r.GetFieldValue<byte[]>(r.GetOrdinal("PaymentKey")));
//        });

//    // The browser, download and SMTP attachment must all use the same issued bytes.
//    // Never hold a SQL transaction while the frontend is rendering or SMTP is running.
//    private async Task<byte[]> BuildPdfAsync(InvoiceData invoice, bool diagnostic = false)
//    {
//        if (invoice.Dining is not { } dining) return await BuildStayPdfAsync(invoice);
//        if (diagnostic)
//            return await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);

//        var pdf = await OriginalVoucherAsync(invoice, null);
//        if (pdf is null)
//        {
//            var candidate = await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);
//            pdf = await OriginalVoucherAsync(invoice, candidate);
//        }
//        if (pdf is null || pdf.Length is < 100 or > 5000000 || !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
//            throw new StayInvoicePdfException("VOUCHER_DATA", "The stored Table Voucher is invalid. Check this payment before retrying.");
//        return pdf;
//    }

//    private async Task<byte[]?> OriginalVoucherAsync(InvoiceData invoice, byte[]? candidate)
//    {
//        if (invoice.PaymentKey is not { Length: 32 })
//            throw new StayInvoicePdfException("VOUCHER_KEY", "Install the Table Voucher SQL update and check the payment.");
//        try
//        {
//            return await _db.QuerySingleAsync("dbo.usp_Admin_Dining_TableVoucher", p =>
//            {
//                p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = invoice.ReferenceId;
//                p.Add("@PaymentKey", SqlDbType.Binary, 32).Value = invoice.PaymentKey;
//                p.Add("@Candidate", SqlDbType.VarBinary, -1).Value = (object?)candidate ?? DBNull.Value;
//            }, r => r.GetFieldValue<byte[]>(r.GetOrdinal("PdfBytes")));
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Table Voucher storage failed (SQL error {Number}).", ex.Number);
//            throw new StayInvoicePdfException("VOUCHER_STORE", ex.Number is 51051 or 51052
//                ? "This receipt or account changed. Verify payment details before issuing the voucher."
//                : "Check the Table Voucher SQL update and database permissions.");
//        }
//    }

//    private async Task<byte[]> BuildStayPdfAsync(InvoiceData invoice)
//    {
//        var pdf = await StayInvoicePdfRenderer.GetFinalAsync(invoice.ReferenceId, AdminUserId, true,
//            _bookings, _environment, _configuration, _logger, invoice.Amount, invoice.Currency,
//            invoice.ReceiptReference);
//        return pdf ?? throw new StayInvoicePdfException("BOOKING_MISMATCH",
//            "No settled, checked-out reservation matches this invoice. Refresh the booking.");
//    }

//    private static bool TryGetAccountAddress(string? email, out MailAddress? address)
//    {
//        address = null;
//        var value = email?.Trim();
//        return !string.IsNullOrWhiteSpace(value) && MailAddress.TryCreate(value, out address) &&
//            string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
//    }

//    private async Task<(string Status, string? Error)> SendInvoiceAsync(string kind, InvoiceData invoice, bool allowRetry, bool allowResend = false)
//    {
//        if (invoice.InvoiceStatus == "Sending")
//            return ("Sending", "[CLAIM_BUSY] Another invoice attempt is in progress or was interrupted. Verify delivery before retrying.");
//        if (invoice.InvoiceStatus == "Sent" && !allowResend)
//            return ("Sent", "[ALREADY_SENT] The invoice was already accepted by the mail server; no duplicate was sent.");
//        if (!allowRetry && (invoice.InvoiceStatus is "Failed" or "Unavailable"))
//            return (invoice.InvoiceStatus, "[RETRY_REQUIRED] A previous attempt failed. Use Retry Invoice Email to start a new attempt.");
//        int claim;
//        try
//        {
//            claim = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_ClaimInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@AllowRetry", SqlDbType.Bit).Value = allowRetry;
//                p.Add("@AllowResend", SqlDbType.Bit).Value = allowResend;
//            });
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Invoice claim failed (SQL error {Number}).", ex.Number);
//            return ("Unknown", "[CLAIM_SQL] Invoice attempt could not be started. Verify that the invoice resend procedure accepts @AllowResend and check the database delivery status. No SMTP submission was attempted by this request.");
//        }
//        if (claim != 1)
//        {
//            var current = (await GetInvoiceAsync(kind, invoice.ReferenceId))?.InvoiceStatus ?? "Unknown";
//            return (current, "[CLAIM_NOT_ACQUIRED] No new invoice attempt was started. The database did not grant the delivery claim. Check the delivery status and installed claim procedure.");
//        }
//        string status = "Failed";
//        string? error = null;
//        var stage = "INVOICE_DATA";
//        try
//        {
//            var fresh = await GetInvoiceAsync(kind, invoice.ReferenceId);
//            if (fresh is null)
//                error = "[INVOICE_DATA] No eligible settled invoice was found after claiming the delivery.";
//            else if (!TryGetAccountAddress(fresh.AccountEmail, out var address))
//            {
//                status = "Unavailable";
//                error = "[ACCOUNT_EMAIL] No valid active account email is linked to this reservation.";
//            }
//            else if (!_email.IsConfigured)
//                error = "[SMTP_CONFIG] SMTP is disabled or the host/sender is missing. Check the Email configuration.";
//            else
//            {
//                stage = "PDF_PREPARATION";
//                var pdf = await BuildPdfAsync(fresh);
//                // Rendering can take time. Re-read the linked account immediately before SMTP.
//                var verified = await GetInvoiceAsync(kind, invoice.ReferenceId);
//                if (verified is null || verified.ReferenceId != fresh.ReferenceId ||
//                    verified.Amount != fresh.Amount || verified.Currency != fresh.Currency ||
//                    verified.ReceiptReference != fresh.ReceiptReference ||
//                    !string.Equals(verified.AccountEmail, fresh.AccountEmail, StringComparison.OrdinalIgnoreCase) ||
//                    !Enumerable.SequenceEqual(verified.PaymentKey ?? Array.Empty<byte>(), fresh.PaymentKey ?? Array.Empty<byte>()))
//                    throw new StayInvoicePdfException("RECIPIENT_CHANGED", "The invoice or recipient changed. Review this payment before retrying.");
//                _logger.LogInformation("Invoice PDF ready ({Length} bytes). Starting SMTP submission.", pdf.Length);
//                stage = "SMTP_SUBMISSION";
//                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(660));
//                var message = "Please find your Aviora Resort invoice attached as a PDF.";
//                if (fresh.Dining is not null)
//                {
//                    // Preserve the original Table Voucher. POS payment belongs to the receipt message.
//                    var amount = fresh.Amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture);
//                    var method = fresh.CollectionMethod switch
//                    {
//                        "cash" => "Cash at Resort",
//                        "card" => "Card at Resort",
//                        _ => "No charge"
//                    };
//                    message = $"Your dining invoice for {fresh.ReferenceId} is attached as a PDF. " +
//                        $"Amount paid at the restaurant: {fresh.Currency} {amount}. " +
//                        $"Method: {method}. Receipt reference: {fresh.ReceiptReference}. " +
//                        "Total Due Online on the voucher refers only to the online reservation charge.";
//                }
//                var html = System.Net.WebUtility.HtmlEncode(message);
//                var sent = await _email.SendWithPdfAsync(address!.Address, fresh.AccountName.Trim(),
//                    $"Aviora Resort invoice {fresh.ReferenceId}",
//                    $"<p>Dear Guest,</p><p>{html}</p><p>Thank you for choosing Aviora Resort.</p>",
//                    $"Dear Guest,\n\n{message}\n\nThank you for choosing Aviora Resort.",
//                    pdf, $"Aviora-Invoice-{fresh.ReferenceId}.pdf", timeout.Token);
//                status = sent.Sent ? "Sent" : "Failed";
//                if (!sent.Sent) error = sent.Error ?? "[SMTP_SUBMISSION] SMTP did not confirm acceptance. Verify delivery before retrying.";
//            }
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            status = "Failed";
//            error = $"[{ex.Code}] {ex.Message}";
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice attempt failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
//            status = "Failed";
//            error = $"[{stage}] Invoice processing failed. Check the backend log; if SMTP submission began, verify delivery before retrying.";
//        }
//        if (error is not null) _logger.LogWarning("Invoice attempt stopped: {Diagnostic}", error);
//        try
//        {
//            var finished = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_FinishInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@Status", SqlDbType.NVarChar, 20).Value = status;
//            });
//            if (finished == 1) return (status, error);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice delivery status persistence failed ({ExceptionType}); SMTP outcome: {Status}.", ex.GetType().Name, status);
//        }
//        return ("Unknown", status == "Sent"
//            ? "[STATUS_SAVE] SMTP accepted the email, but the delivery status could not be saved. Do not resend until delivery has been verified."
//            : $"[STATUS_SAVE] Delivery status could not be saved. {error ?? "Check the backend log before retrying."}");
//    }
//}


//using System.ComponentModel.DataAnnotations;
//using System.Data;
//using System.Net.Mail;
//using System.Security.Claims;
//using System.Text.RegularExpressions;
//using AvioraResort.Data;
//using AvioraResort.Models.Common;
//using AvioraResort.Services;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Hosting;
//using Microsoft.Extensions.Configuration;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Data.SqlClient;

//namespace AvioraResort.Controllers;

//[ApiController]
//[Authorize(Roles = "admin")]
//[Route("api/admin/settlements")]
//[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
//public sealed class AdminSettlementController : ControllerBase
//{
//    private readonly SqlHelper _db;
//    private readonly IEmailSender _email;
//    private readonly ILogger<AdminSettlementController> _logger;
//    private readonly IBookingService _bookings;
//    private readonly IWebHostEnvironment _environment;
//    private readonly IConfiguration _configuration;
//    private const string InvoiceFlowVersion = "invoice-delivery-v8-completed-dining";

//    public AdminSettlementController(SqlHelper db, IEmailSender email, ILogger<AdminSettlementController> logger,
//        IBookingService bookings, IWebHostEnvironment environment, IConfiguration configuration)
//    {
//        _db = db;
//        _email = email;
//        _logger = logger;
//        _bookings = bookings;
//        _environment = environment;
//        _configuration = configuration;
//    }

//    public sealed class ApplyRequest
//    {
//        [Required] public string Action { get; set; } = "";
//        [Required] public decimal? Amount { get; set; }
//        public decimal? AmountTendered { get; set; }
//        [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "LKR";
//        public bool Confirmed { get; set; }
//        [MaxLength(20)] public string? CollectionMethod { get; set; }
//    }

//    public sealed class LookupRequest
//    {
//        [Required, MaxLength(500)] public string[] References { get; set; } = Array.Empty<string>();
//    }

//    private sealed record InvoiceData(string ReferenceId, string? AccountEmail, string AccountName,
//        decimal Amount, string Currency, string? ReceiptReference, string? CollectionMethod,
//        string InvoiceStatus, DiningInvoiceData? Dining, byte[]? PaymentKey);

//    private static bool ValidKind(string kind) => kind is "stay" or "dining";
//    private static bool ValidReference(string? reference) => reference is not null && reference.Length <= 20 &&
//        Regex.IsMatch(reference, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z");
//    private int AdminUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

//    private static string? NullableString(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetString(i);
//    }
//    private static decimal? NullableDecimal(SqlDataReader r, string name)
//    {
//        var i = r.GetOrdinal(name);
//        return r.IsDBNull(i) ? null : r.GetDecimal(i);
//    }
//    private static string Str(SqlDataReader r, string name) => NullableString(r, name) ?? "";
//    private static void AddKey(SqlParameterCollection p, string kind, string reference)
//    {
//        p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//        p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = reference;
//    }

//    [HttpPost("{kind}/lookup")]
//    public async Task<IActionResult> Lookup(string kind, [FromBody] LookupRequest request)
//    {
//        if (!ValidKind(kind) || request.References is null || request.References.Length > 500 ||
//            request.References.Any(r => !ValidReference(r)))
//            return BadRequest(new ErrorResponseDto("Invalid reservation lookup."));
//        if (request.References.Length == 0) return Ok(Array.Empty<object>());
//        var rows = await _db.QueryListAsync("dbo.usp_Admin_Settlement_Lookup", p =>
//        {
//            p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
//            p.Add("@References", SqlDbType.NVarChar, -1).Value = string.Join(",", request.References.Distinct());
//        }, r => new
//        {
//            referenceId = Str(r, "ReferenceId"),
//            amount = NullableDecimal(r, "Amount"),
//            currency = Str(r, "Currency").Trim(),
//            paymentStatus = Str(r, "PaymentStatus"),
//            collectionMethod = NullableString(r, "CollectionMethod"),
//            amountTendered = NullableDecimal(r, "AmountTendered"),
//            invoiceDate = kind == "dining" ? NullableString(r, "InvoiceDate") : null,
//            invoiceStatus = Str(r, "InvoiceStatus"),
//            canEmail = r.GetBoolean(r.GetOrdinal("CanEmail"))
//        });
//        return Ok(rows);
//    }

//    [HttpPost("{kind}/{referenceId}/apply")]
//    public async Task<IActionResult> Apply(string kind, string referenceId, [FromBody] ApplyRequest request)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId) || request.Action is not ("bill" or "pay" or "complete") ||
//            request.Amount is null || request.Amount < 0 || request.Amount > 9999999999999999.99m ||
//            decimal.Round(request.Amount.Value, 2) != request.Amount.Value ||
//            (kind == "stay" && request.Action == "bill") || (kind == "dining" && (request.Currency != "LKR" || request.Amount > 10000000)))
//            return BadRequest(new ErrorResponseDto("Invalid settlement details."));
//        if (AdminUserId <= 0) return Forbid();
//        // Receipt references come from the reservation in SQL, never from the browser.
//        // Stays use the verified reservation reference internally. Only the amount
//        // applied to the bill is revenue. Cash in excess of it is returned to the guest.
//        if (kind == "stay")
//        {
//            if (request.Confirmed)
//            {
//                if (request.CollectionMethod is not ("cash" or "card") || request.Amount.Value <= 0 ||
//                    request.AmountTendered is not decimal tender || tender < request.Amount.Value ||
//                    tender > 9999999999999999.99m || decimal.Round(tender, 2) != tender ||
//                    (request.CollectionMethod == "card" && tender != request.Amount.Value))
//                    return BadRequest(new ErrorResponseDto("Cash must cover the bill. Card payments must match the total exactly."));
//            }
//            else if (request.Action != "complete" || request.AmountTendered is not null || request.CollectionMethod is not null)
//                return BadRequest(new ErrorResponseDto("Refresh the reservation and verify the payment before checkout."));
//        }
//        else if (request.Action == "bill")
//        {
//            if (request.Confirmed || request.AmountTendered is not null || request.CollectionMethod is not null)
//                return BadRequest(new ErrorResponseDto("Saving a dining bill does not collect payment."));
//        }
//        else if (request.Confirmed)
//        {
//            if (request.AmountTendered is not decimal received || received < request.Amount.Value ||
//                decimal.Round(received, 2) != received || received > 9999999999999.99m ||
//                (request.Amount.Value == 0
//                    ? request.CollectionMethod != "waived" || received != 0
//                    : request.CollectionMethod is not ("cash" or "card") ||
//                      (request.CollectionMethod == "card" && received != request.Amount.Value)))
//                return BadRequest(new ErrorResponseDto("Verify the dining total, amount received and payment method."));
//        }
//        else if (request.Action != "complete" || request.AmountTendered is not null || request.CollectionMethod is not null)
//            return BadRequest(new ErrorResponseDto("Confirm the full dining payment before completing this table."));
//        var result = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_Apply", p =>
//        {
//            AddKey(p, kind, referenceId);
//            p.Add("@Action", SqlDbType.NVarChar, 10).Value = request.Action;
//            p.Add("@AdminUserId", SqlDbType.Int).Value = AdminUserId;
//            var amount = p.Add("@Amount", SqlDbType.Decimal);
//            amount.Precision = 18; amount.Scale = 2; amount.Value = request.Amount.Value;
//            p.Add("@Currency", SqlDbType.NChar, 3).Value = request.Currency;
//            p.Add("@Confirmed", SqlDbType.Bit).Value = request.Confirmed;
//            p.Add("@Receipt", SqlDbType.NVarChar, 80).Value = DBNull.Value;
//            p.Add("@CollectionMethod", SqlDbType.NVarChar, 20).Value = (object?)request.CollectionMethod ?? DBNull.Value;
//            var tendered = p.Add("@AmountTendered", SqlDbType.Decimal);
//            tendered.Precision = 18;
//            tendered.Scale = 2;
//            tendered.Value = (object?)request.AmountTendered ?? DBNull.Value;
//        });
//        if (result != 1)
//        {
//            var (code, message) = result switch
//            {
//                -1 => (404, "Reservation not found."),
//                -2 => (409, "The reservation or payment has changed. Refresh before proceeding."),
//                -3 => (400, kind == "stay" ? "Confirm the full room payment." : "Confirm the full dining payment."),
//                -7 => (400, "Verify the amount received and the payment method."),
//                -4 => (409, "Amount, currency or payment records do not match. Refresh and reconcile the bill."),
//                -5 => (409, "A payment already uses this reservation reference. Reconcile it before continuing."),
//                -6 => (409, "Another staff action is in progress. Refresh and try again."),
//                _ => (500, "Settlement could not be completed.")
//            };
//            return StatusCode(code, new ErrorResponseDto(message));
//        }
//        // Commit happened in SQL. Email is deliberately outside that transaction.
//        // A mail failure must never undo payment or completion or report an uncommitted checkout.
//        string? invoiceStatus = null;
//        string? invoiceError = null;
//        if (request.Action is "pay" or "complete")
//        {
//            try
//            {
//                var invoice = await GetInvoiceAsync(kind, referenceId);
//                if (invoice is not null)
//                {
//                    // Preserve the delivery claim on historical or repeated completions.
//                    if (kind == "dining" && invoice.InvoiceStatus == "Sent")
//                        invoiceStatus = "AlreadySent";
//                    else
//                        (invoiceStatus, invoiceError) = await SendInvoiceAsync(kind, invoice, allowRetry: false);
//                }
//                else if (request.Action == "complete")
//                {
//                    invoiceStatus = "Unavailable";
//                    invoiceError = "[INVOICE_DATA] Settlement saved, but no eligible settled invoice was returned by the database.";
//                }
//            }
//            catch (Exception)
//            {
//                _logger.LogError("Invoice processing could not be confirmed after a committed settlement.");
//                invoiceStatus = "Unknown";
//                invoiceError = "[INVOICE_STATE] Settlement saved. Invoice delivery could not be confirmed; inspect the backend log and delivery status before retrying.";
//            }
//        }
//        var messageText = request.Action switch
//        {
//            "bill" => "Final bill saved. No payment was recorded.",
//            "pay" => "Payment confirmed.",
//            _ => kind == "stay" ? "Checkout completed." : "Dining completed."
//        };
//        return Ok(new { message = messageText, invoiceStatus, invoiceError, invoiceFlowVersion = InvoiceFlowVersion });
//    }

//    [HttpPost("{kind}/{referenceId}/invoice/send")]
//    public async Task<IActionResult> SendInvoice(string kind, string referenceId, [FromQuery] bool resend = false)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        var invoice = await GetInvoiceAsync(kind, referenceId);
//        if (invoice is null) return Conflict(new ErrorResponseDto("Complete the paid dining reservation or stay before sending its invoice."));
//        var (status, error) = await SendInvoiceAsync(kind, invoice, allowRetry: true, allowResend: resend);
//        return Ok(new
//        {
//            message = "Invoice delivery result.",
//            invoiceStatus = status,
//            invoiceError = error,
//            invoiceFlowVersion = InvoiceFlowVersion
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/diagnostics")]
//    public async Task<IActionResult> InvoiceDiagnostics(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        InvoiceData? invoice;
//        try { invoice = await GetInvoiceAsync(kind, referenceId); }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostics database lookup failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("[INVOICE_DATA] Could not read the settled invoice from the database."));
//        }
//        if (invoice is null) return Conflict(new ErrorResponseDto("[INVOICE_DATA] Complete the paid dining reservation or stay before testing its invoice."));
//        var validEmail = TryGetAccountAddress(invoice.AccountEmail, out _);
//        string pdfStatus = "Failed";
//        string? pdfError = null;
//        int? pdfBytes = null;
//        try
//        {
//            var pdf = await BuildPdfAsync(invoice, diagnostic: true);
//            pdfStatus = "Passed";
//            pdfBytes = pdf.Length;
//        }
//        catch (StayInvoicePdfException ex) { pdfError = $"[{ex.Code}] {ex.Message}"; }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice diagnostic PDF failed ({ExceptionType}).", ex.GetType().Name);
//            pdfError = "[PDF_PREPARATION] PDF preparation failed. Check the backend log.";
//        }
//        EmailResult smtp;
//        if (_email is SmtpEmailSender sender)
//        {
//            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(25));
//            smtp = await sender.ProbeAsync(timeout.Token);
//        }
//        else smtp = EmailResult.Failure("[SMTP_PROVIDER] The configured email provider does not support a connection test.");
//        return Ok(new
//        {
//            invoiceFlowVersion = InvoiceFlowVersion,
//            invoiceStatus = invoice.InvoiceStatus,
//            accountEmailValid = validEmail,
//            pdfStatus,
//            pdfError,
//            pdfBytes,
//            smtpStatus = smtp.Sent ? "Connection/authentication passed" : "Failed",
//            smtpError = smtp.Error,
//            message = "Diagnostic only. No email was sent and no payment, checkout or delivery status was changed."
//        });
//    }

//    [HttpGet("{kind}/{referenceId}/invoice/document")]
//    public async Task<IActionResult> InvoiceDocument(string kind, string referenceId)
//    {
//        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
//        if (AdminUserId <= 0) return Forbid();
//        try
//        {
//            var invoice = await GetInvoiceAsync(kind, referenceId);
//            if (invoice is null)
//                return Conflict(new ErrorResponseDto("Complete the paid dining reservation or stay before downloading its invoice."));
//            var pdf = await BuildPdfAsync(invoice);
//            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{invoice.ReferenceId}.pdf" });
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            _logger.LogWarning("Invoice PDF blocked: {Code}.", ex.Code);
//            return StatusCode(500, new ErrorResponseDto(ex.Message));
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice PDF generation failed ({ExceptionType}).", ex.GetType().Name);
//            return StatusCode(500, new ErrorResponseDto("The PDF could not be prepared. Check the invoice database migration and server configuration."));
//        }
//    }

//    private async Task<InvoiceData?> GetInvoiceAsync(string kind, string reference)
//    {
//        if (kind == "dining")
//        {
//            // An early payment while Seated must not trigger final invoice delivery.
//            var issue = await StayInvoicePdfRenderer.ReadDiningAsync(reference, AdminUserId, true, _configuration);
//            if (issue is null) return null;
//            var table = issue.Table;
//            return new InvoiceData(table.ReferenceId, issue.AccountEmail, issue.AccountName,
//                table.Amount, table.Currency, issue.Receipt, table.CollectionMethod, issue.Delivery, table, issue.Key);
//        }
//        return await _db.QuerySingleAsync("dbo.usp_Admin_Settlement_InvoiceData", p => AddKey(p, kind, reference), r =>
//            new InvoiceData(Str(r, "ReferenceId"), NullableString(r, "AccountEmail"), Str(r, "AccountName"),
//                r.GetDecimal(r.GetOrdinal("Amount")), Str(r, "Currency").Trim(), NullableString(r, "ReceiptReference"),
//                NullableString(r, "CollectionMethod"), Str(r, "InvoiceStatus"), null, null));
//    }

//    private async Task<byte[]> BuildPdfAsync(InvoiceData invoice, bool diagnostic = false)
//    {
//        if (invoice.Dining is not { } dining) return await BuildStayPdfAsync(invoice);
//        if (diagnostic)
//            return await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);
//        if (invoice.PaymentKey is not { Length: 32 })
//            throw new StayInvoicePdfException("DINING_KEY", "Check the dining invoice migration.");
//        var pdf = await StayInvoicePdfRenderer.GetFinalDiningAsync(invoice.ReferenceId, AdminUserId, true,
//            _environment, _configuration, _logger, invoice.PaymentKey);
//        return pdf ?? throw new StayInvoicePdfException("DINING_STATE", "Refresh the completed table and payment.");
//    }

//    private async Task<byte[]> BuildStayPdfAsync(InvoiceData invoice)
//    {
//        var pdf = await StayInvoicePdfRenderer.GetFinalAsync(invoice.ReferenceId, AdminUserId, true,
//            _bookings, _environment, _configuration, _logger, invoice.Amount, invoice.Currency,
//            invoice.ReceiptReference);
//        return pdf ?? throw new StayInvoicePdfException("BOOKING_MISMATCH",
//            "No settled, checked-out reservation matches this invoice. Refresh the booking.");
//    }

//    private static bool TryGetAccountAddress(string? email, out MailAddress? address)
//    {
//        address = null;
//        var value = email?.Trim();
//        return !string.IsNullOrWhiteSpace(value) && MailAddress.TryCreate(value, out address) &&
//            string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
//    }

//    private async Task<(string Status, string? Error)> SendInvoiceAsync(string kind, InvoiceData invoice, bool allowRetry, bool allowResend = false)
//    {
//        if (invoice.InvoiceStatus == "Sending")
//            return ("Sending", "[CLAIM_BUSY] Another invoice attempt is in progress or was interrupted. Verify delivery before retrying.");
//        if (invoice.InvoiceStatus == "Sent" && !allowResend)
//            return ("Sent", "[ALREADY_SENT] The invoice was already accepted by the mail server; no duplicate was sent.");
//        if (!allowRetry && (invoice.InvoiceStatus is "Failed" or "Unavailable"))
//            return (invoice.InvoiceStatus, "[RETRY_REQUIRED] A previous attempt failed. Use Retry Invoice Email to start a new attempt.");
//        int claim;
//        try
//        {
//            claim = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_ClaimInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@AllowRetry", SqlDbType.Bit).Value = allowRetry;
//                p.Add("@AllowResend", SqlDbType.Bit).Value = allowResend;
//            });
//        }
//        catch (SqlException ex)
//        {
//            _logger.LogError("Invoice claim failed (SQL error {Number}).", ex.Number);
//            return ("Unknown", "[CLAIM_SQL] Invoice attempt could not be started. Verify that the invoice resend procedure accepts @AllowResend and check the database delivery status. No SMTP submission was attempted by this request.");
//        }
//        if (claim != 1)
//        {
//            var current = (await GetInvoiceAsync(kind, invoice.ReferenceId))?.InvoiceStatus ?? "Unknown";
//            return (current, "[CLAIM_NOT_ACQUIRED] No new invoice attempt was started. The database did not grant the delivery claim. Check the delivery status and installed claim procedure.");
//        }
//        string status = "Failed";
//        string? error = null;
//        var stage = "INVOICE_DATA";
//        try
//        {
//            var fresh = await GetInvoiceAsync(kind, invoice.ReferenceId);
//            if (fresh is null)
//                error = "[INVOICE_DATA] No eligible settled invoice was found after claiming the delivery.";
//            else if (!TryGetAccountAddress(fresh.AccountEmail, out var address))
//            {
//                status = "Unavailable";
//                error = "[ACCOUNT_EMAIL] No valid active account email is linked to this reservation.";
//            }
//            else if (!_email.IsConfigured)
//                error = "[SMTP_CONFIG] SMTP is disabled or the host/sender is missing. Check the Email configuration.";
//            else
//            {
//                stage = "PDF_PREPARATION";
//                var pdf = await BuildPdfAsync(fresh);
//                // Rendering can take time. Re-read the linked account immediately before SMTP.
//                var verified = await GetInvoiceAsync(kind, invoice.ReferenceId);
//                if (verified is null || verified.ReferenceId != fresh.ReferenceId ||
//                    verified.Amount != fresh.Amount || verified.Currency != fresh.Currency ||
//                    verified.ReceiptReference != fresh.ReceiptReference ||
//                    !string.Equals(verified.AccountEmail, fresh.AccountEmail, StringComparison.OrdinalIgnoreCase) ||
//                    !Enumerable.SequenceEqual(verified.PaymentKey ?? Array.Empty<byte>(), fresh.PaymentKey ?? Array.Empty<byte>()))
//                    throw new StayInvoicePdfException("RECIPIENT_CHANGED", "The invoice or recipient changed. Review this payment before retrying.");
//                _logger.LogInformation("Invoice PDF ready ({Length} bytes). Starting SMTP submission.", pdf.Length);
//                stage = "SMTP_SUBMISSION";
//                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(660));
//                var message = "Please find your Aviora Resort invoice attached as a PDF.";
//                if (fresh.Dining is not null)
//                {
//                    var amount = fresh.Amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture);
//                    var method = fresh.CollectionMethod switch
//                    {
//                        "cash" => "Cash at Resort",
//                        "card" => "Card at Resort",
//                        _ => "No charge"
//                    };
//                    message = $"Your dining invoice for {fresh.ReferenceId} is attached as a PDF. " +
//                        $"Amount paid at the restaurant: {fresh.Currency} {amount}. " +
//                        $"Method: {method}. The attached invoice includes your final balance.";
//                }
//                var html = System.Net.WebUtility.HtmlEncode(message);
//                var sent = await _email.SendWithPdfAsync(address!.Address, fresh.AccountName.Trim(),
//                    $"Aviora Resort invoice {fresh.ReferenceId}",
//                    $"<p>Dear Guest,</p><p>{html}</p><p>Thank you for choosing Aviora Resort.</p>",
//                    $"Dear Guest,\n\n{message}\n\nThank you for choosing Aviora Resort.",
//                    pdf, $"Aviora-Invoice-{fresh.ReferenceId}.pdf", timeout.Token);
//                status = sent.Sent ? "Sent" : "Failed";
//                if (!sent.Sent) error = sent.Error ?? "[SMTP_SUBMISSION] SMTP did not confirm acceptance. Verify delivery before retrying.";
//            }
//        }
//        catch (StayInvoicePdfException ex)
//        {
//            status = "Failed";
//            error = $"[{ex.Code}] {ex.Message}";
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice attempt failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
//            status = "Failed";
//            error = $"[{stage}] Invoice processing failed. Check the backend log; if SMTP submission began, verify delivery before retrying.";
//        }
//        if (error is not null) _logger.LogWarning("Invoice attempt stopped: {Diagnostic}", error);
//        try
//        {
//            var finished = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_FinishInvoice", p =>
//            {
//                AddKey(p, kind, invoice.ReferenceId);
//                p.Add("@Status", SqlDbType.NVarChar, 20).Value = status;
//            });
//            if (finished == 1) return (status, error);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError("Invoice delivery status persistence failed ({ExceptionType}); SMTP outcome: {Status}.", ex.GetType().Name, status);
//        }
//        return ("Unknown", status == "Sent"
//            ? "[STATUS_SAVE] SMTP accepted the email, but the delivery status could not be saved. Do not resend until delivery has been verified."
//            : $"[STATUS_SAVE] Delivery status could not be saved. {error ?? "Check the backend log before retrying."}");
//    }
//}


using AvioraResort.Models.DTOs;
using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Net.Mail;
using System.Security.Claims;
using System.Text.RegularExpressions;
using AvioraResort.Data;
using AvioraResort.Models.Common;
using AvioraResort.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace AvioraResort.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/admin/settlements")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AdminSettlementController : ControllerBase
{
    private readonly SqlHelper _db;
    private readonly IEmailSender _email;
    private readonly ILogger<AdminSettlementController> _logger;
    private readonly IBookingService _bookings;
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private const string InvoiceFlowVersion = "invoice-delivery-v8-completed-dining";

    public AdminSettlementController(SqlHelper db, IEmailSender email, ILogger<AdminSettlementController> logger,
        IBookingService bookings, IWebHostEnvironment environment, IConfiguration configuration)
    {
        _db = db;
        _email = email;
        _logger = logger;
        _bookings = bookings;
        _environment = environment;
        _configuration = configuration;
    }

    public sealed class ApplyRequest
    {
        [Required] public string Action { get; set; } = "";
        [Required] public decimal? Amount { get; set; }
        public decimal? AmountTendered { get; set; }
        [MaxLength(60)] public DiningExtra[] Extras { get; set; } = Array.Empty<DiningExtra>();
        [Range(0, 200)] public int? ExpectedLineCount { get; set; }
        public decimal? ExpectedBill { get; set; }
        [Required, RegularExpression("^[A-Z]{3}$")] public string Currency { get; set; } = "LKR";
        public bool Confirmed { get; set; }
        [MaxLength(20)] public string? CollectionMethod { get; set; }
    }

    public sealed class LookupRequest
    {
        [Required, MaxLength(500)] public string[] References { get; set; } = Array.Empty<string>();
    }

    private sealed record InvoiceData(string ReferenceId, string? AccountEmail, string AccountName,
        decimal Amount, string Currency, string? ReceiptReference, string? CollectionMethod,
        string InvoiceStatus, DiningInvoiceData? Dining, byte[]? PaymentKey);

    private static bool ValidKind(string kind) => kind is "stay" or "dining";
    private static bool ValidReference(string? reference) => reference is not null && reference.Length <= 20 &&
        Regex.IsMatch(reference, @"\A[A-Za-z0-9][A-Za-z0-9-]{0,19}\z");
    private int AdminUserId => int.TryParse(User.FindFirstValue("uid"), out var id) ? id : 0;

    private static string? NullableString(SqlDataReader r, string name)
    {
        var i = r.GetOrdinal(name);
        return r.IsDBNull(i) ? null : r.GetString(i);
    }
    private static decimal? NullableDecimal(SqlDataReader r, string name)
    {
        var i = r.GetOrdinal(name);
        return r.IsDBNull(i) ? null : r.GetDecimal(i);
    }
    private static string Str(SqlDataReader r, string name) => NullableString(r, name) ?? "";
    private static void AddKey(SqlParameterCollection p, string kind, string reference)
    {
        p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
        p.Add("@ReferenceId", SqlDbType.NVarChar, 20).Value = reference;
    }

    [HttpPost("{kind}/lookup")]
    public async Task<IActionResult> Lookup(string kind, [FromBody] LookupRequest request)
    {
        if (!ValidKind(kind) || request.References is null || request.References.Length > 500 ||
            request.References.Any(r => !ValidReference(r)))
            return BadRequest(new ErrorResponseDto("Invalid reservation lookup."));
        if (request.References.Length == 0) return Ok(Array.Empty<object>());
        var rows = await _db.QueryListAsync("dbo.usp_Admin_Settlement_Lookup", p =>
        {
            p.Add("@Kind", SqlDbType.NVarChar, 10).Value = kind;
            p.Add("@References", SqlDbType.NVarChar, -1).Value = string.Join(",", request.References.Distinct());
        }, r => new
        {
            referenceId = Str(r, "ReferenceId"),
            amount = NullableDecimal(r, "Amount"),
            currency = Str(r, "Currency").Trim(),
            paymentStatus = Str(r, "PaymentStatus"),
            collectionMethod = NullableString(r, "CollectionMethod"),
            amountTendered = NullableDecimal(r, "AmountTendered"),
            invoiceDate = kind == "dining" ? NullableString(r, "InvoiceDate") : null,
            invoiceStatus = Str(r, "InvoiceStatus"),
            canEmail = r.GetBoolean(r.GetOrdinal("CanEmail"))
        });
        return Ok(rows);
    }

    [HttpPost("{kind}/{referenceId}/apply")]
    public async Task<IActionResult> Apply(string kind, string referenceId, [FromBody] ApplyRequest request)
    {
        if (!ValidKind(kind) || !ValidReference(referenceId) || request.Action is not ("bill" or "pay" or "complete") ||
            request.Amount is null || request.Amount < 0 || request.Amount > 9999999999999999.99m ||
            decimal.Round(request.Amount.Value, 2) != request.Amount.Value ||
            (kind == "stay" && request.Action == "bill") || (kind == "dining" && (request.Currency != "LKR" || request.Amount > 10000000)))
            return BadRequest(new ErrorResponseDto("Invalid settlement details."));
        if (AdminUserId <= 0) return Forbid();
        if (request.Extras is null || request.Extras.Length > 60 ||
            (kind == "stay" && (request.Extras.Length != 0 || request.ExpectedLineCount != null || request.ExpectedBill != null)) ||
            (request.ExpectedBill != null && !DiningPick.ValidPrice(request.ExpectedBill)) ||
            request.Extras.Any(x => x is null || x.ItemId < 1 || x.Quantity is < 1 or > 99 ||
                !DiningPick.ValidPrice(x.QuotedPrice) || !DiningPick.ValidPrice(x.UnitPrice)))
            return BadRequest(new ErrorResponseDto("Check the food quantities and unit prices."));
        // Receipt references come from the reservation in SQL, never from the browser.
        // Stays use the verified reservation reference internally. Only the amount
        // applied to the bill is revenue. Cash in excess of it is returned to the guest.
        if (kind == "stay")
        {
            if (request.Confirmed)
            {
                if (request.CollectionMethod is not ("cash" or "card") || request.Amount.Value <= 0 ||
                    request.AmountTendered is not decimal tender || tender < request.Amount.Value ||
                    tender > 9999999999999999.99m || decimal.Round(tender, 2) != tender ||
                    (request.CollectionMethod == "card" && tender != request.Amount.Value))
                    return BadRequest(new ErrorResponseDto("Cash must cover the bill. Card payments must match the total exactly."));
            }
            else if (request.Action != "complete" || request.AmountTendered is not null || request.CollectionMethod is not null)
                return BadRequest(new ErrorResponseDto("Refresh the reservation and verify the payment before checkout."));
        }
        else if (request.Action == "bill")
        {
            if (request.Confirmed || request.AmountTendered is not null || request.CollectionMethod is not null)
                return BadRequest(new ErrorResponseDto("Saving a dining bill does not collect payment."));
        }
        else if (request.Confirmed)
        {
            if (request.AmountTendered is not decimal received || received < request.Amount.Value ||
                decimal.Round(received, 2) != received || received > 9999999999999.99m ||
                (request.Amount.Value == 0
                    ? request.CollectionMethod != "waived" || received != 0
                    : request.CollectionMethod is not ("cash" or "card") ||
                      (request.CollectionMethod == "card" && received != request.Amount.Value)))
                return BadRequest(new ErrorResponseDto("Verify the dining total, amount received and payment method."));
        }
        else if (request.Action != "complete" || request.AmountTendered is not null || request.CollectionMethod is not null)
            return BadRequest(new ErrorResponseDto("Confirm the full dining payment before completing this table."));
        var result = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_Apply", p =>
        {
            AddKey(p, kind, referenceId);
            p.Add("@Action", SqlDbType.NVarChar, 10).Value = request.Action;
            p.Add("@AdminUserId", SqlDbType.Int).Value = AdminUserId;
            var amount = p.Add("@Amount", SqlDbType.Decimal);
            amount.Precision = 18; amount.Scale = 2; amount.Value = request.Amount.Value;
            p.Add("@Currency", SqlDbType.NChar, 3).Value = request.Currency;
            p.Add("@Confirmed", SqlDbType.Bit).Value = request.Confirmed;
            p.Add("@Receipt", SqlDbType.NVarChar, 80).Value = DBNull.Value;
            p.Add("@CollectionMethod", SqlDbType.NVarChar, 20).Value = (object?)request.CollectionMethod ?? DBNull.Value;
            var tendered = p.Add("@AmountTendered", SqlDbType.Decimal);
            tendered.Precision = 18;
            tendered.Scale = 2;
            tendered.Value = (object?)request.AmountTendered ?? DBNull.Value;
            if (kind == "dining")
            {
                p.Add("@Extras", SqlDbType.NVarChar, -1).Value = System.Text.Json.JsonSerializer.Serialize(request.Extras);
                p.Add("@ExpectedLineCount", SqlDbType.Int).Value = (object?)request.ExpectedLineCount ?? DBNull.Value;
                var before = p.Add("@ExpectedBill", SqlDbType.Decimal);
                before.Precision = 18;
                before.Scale = 2;
                before.Value = (object?)request.ExpectedBill ?? DBNull.Value;
            }
        });
        if (result != 1)
        {
            var (code, message) = result switch
            {
                -1 => (404, "Reservation not found."),
                -2 => (409, "The reservation or payment has changed. Refresh before proceeding."),
                -3 => (400, kind == "stay" ? "Confirm the full room payment." : "Confirm the full dining payment."),
                -8 => (409, "The menu, price or order has changed. Close this window and review the current order before collecting payment."),
                -7 => (400, "Verify the amount received and the payment method."),
                -4 => (409, "Amount, currency or payment records do not match. Refresh and reconcile the bill."),
                -5 => (409, "A payment already uses this reservation reference. Reconcile it before continuing."),
                -6 => (409, "Another staff action is in progress. Refresh and try again."),
                _ => (500, "Settlement could not be completed.")
            };
            return StatusCode(code, new ErrorResponseDto(message));
        }
        // Commit happened in SQL. Email is deliberately outside that transaction.
        // A mail failure must never undo payment or completion or report an uncommitted checkout.
        string? invoiceStatus = null;
        string? invoiceError = null;
        if (request.Action is "pay" or "complete")
        {
            try
            {
                var invoice = await GetInvoiceAsync(kind, referenceId);
                if (invoice is not null)
                {
                    // Preserve the delivery claim on historical or repeated completions.
                    if (kind == "dining" && invoice.InvoiceStatus == "Sent")
                        invoiceStatus = "AlreadySent";
                    else
                        (invoiceStatus, invoiceError) = await SendInvoiceAsync(kind, invoice, allowRetry: false);
                }
                else if (request.Action == "complete")
                {
                    invoiceStatus = "Unavailable";
                    invoiceError = "[INVOICE_DATA] Settlement saved, but no eligible settled invoice was returned by the database.";
                }
            }
            catch (Exception)
            {
                _logger.LogError("Invoice processing could not be confirmed after a committed settlement.");
                invoiceStatus = "Unknown";
                invoiceError = "[INVOICE_STATE] Settlement saved. Invoice delivery could not be confirmed; inspect the backend log and delivery status before retrying.";
            }
        }
        var messageText = request.Action switch
        {
            "bill" => "Final bill saved. No payment was recorded.",
            "pay" => "Payment confirmed.",
            _ => kind == "stay" ? "Checkout completed." : "Dining completed."
        };
        return Ok(new { message = messageText, invoiceStatus, invoiceError, invoiceFlowVersion = InvoiceFlowVersion });
    }

    [HttpPost("{kind}/{referenceId}/invoice/send")]
    public async Task<IActionResult> SendInvoice(string kind, string referenceId, [FromQuery] bool resend = false)
    {
        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
        if (AdminUserId <= 0) return Forbid();
        var invoice = await GetInvoiceAsync(kind, referenceId);
        if (invoice is null) return Conflict(new ErrorResponseDto("Complete the paid dining reservation or stay before sending its invoice."));
        var (status, error) = await SendInvoiceAsync(kind, invoice, allowRetry: true, allowResend: resend);
        return Ok(new
        {
            message = "Invoice delivery result.",
            invoiceStatus = status,
            invoiceError = error,
            invoiceFlowVersion = InvoiceFlowVersion
        });
    }

    [HttpGet("{kind}/{referenceId}/invoice/diagnostics")]
    public async Task<IActionResult> InvoiceDiagnostics(string kind, string referenceId)
    {
        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
        if (AdminUserId <= 0) return Forbid();
        InvoiceData? invoice;
        try { invoice = await GetInvoiceAsync(kind, referenceId); }
        catch (Exception ex)
        {
            _logger.LogError("Invoice diagnostics database lookup failed ({ExceptionType}).", ex.GetType().Name);
            return StatusCode(500, new ErrorResponseDto("[INVOICE_DATA] Could not read the settled invoice from the database."));
        }
        if (invoice is null) return Conflict(new ErrorResponseDto("[INVOICE_DATA] Complete the paid dining reservation or stay before testing its invoice."));
        var validEmail = TryGetAccountAddress(invoice.AccountEmail, out _);
        string pdfStatus = "Failed";
        string? pdfError = null;
        int? pdfBytes = null;
        try
        {
            var pdf = await BuildPdfAsync(invoice, diagnostic: true);
            pdfStatus = "Passed";
            pdfBytes = pdf.Length;
        }
        catch (StayInvoicePdfException ex) { pdfError = $"[{ex.Code}] {ex.Message}"; }
        catch (Exception ex)
        {
            _logger.LogError("Invoice diagnostic PDF failed ({ExceptionType}).", ex.GetType().Name);
            pdfError = "[PDF_PREPARATION] PDF preparation failed. Check the backend log.";
        }
        EmailResult smtp;
        if (_email is SmtpEmailSender sender)
        {
            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(25));
            smtp = await sender.ProbeAsync(timeout.Token);
        }
        else smtp = EmailResult.Failure("[SMTP_PROVIDER] The configured email provider does not support a connection test.");
        return Ok(new
        {
            invoiceFlowVersion = InvoiceFlowVersion,
            invoiceStatus = invoice.InvoiceStatus,
            accountEmailValid = validEmail,
            pdfStatus,
            pdfError,
            pdfBytes,
            smtpStatus = smtp.Sent ? "Connection/authentication passed" : "Failed",
            smtpError = smtp.Error,
            message = "Diagnostic only. No email was sent and no payment, checkout or delivery status was changed."
        });
    }

    [HttpGet("{kind}/{referenceId}/invoice/document")]
    public async Task<IActionResult> InvoiceDocument(string kind, string referenceId)
    {
        if (!ValidKind(kind) || !ValidReference(referenceId)) return BadRequest(new ErrorResponseDto("Invalid reservation."));
        if (AdminUserId <= 0) return Forbid();
        try
        {
            var invoice = await GetInvoiceAsync(kind, referenceId);
            if (invoice is null)
                return Conflict(new ErrorResponseDto("Complete the paid dining reservation or stay before downloading its invoice."));
            var pdf = await BuildPdfAsync(invoice);
            return Ok(new { pdfBase64 = Convert.ToBase64String(pdf), filename = $"Aviora-Invoice-{invoice.ReferenceId}.pdf" });
        }
        catch (StayInvoicePdfException ex)
        {
            _logger.LogWarning("Invoice PDF blocked: {Code}.", ex.Code);
            return StatusCode(500, new ErrorResponseDto(ex.Message));
        }
        catch (Exception ex)
        {
            _logger.LogError("Invoice PDF generation failed ({ExceptionType}).", ex.GetType().Name);
            return StatusCode(500, new ErrorResponseDto("The PDF could not be prepared. Check the invoice database migration and server configuration."));
        }
    }

    private async Task<InvoiceData?> GetInvoiceAsync(string kind, string reference)
    {
        if (kind == "dining")
        {
            // An early payment while Seated must not trigger final invoice delivery.
            var issue = await StayInvoicePdfRenderer.ReadDiningAsync(reference, AdminUserId, true, _configuration);
            if (issue is null) return null;
            var table = issue.Table;
            return new InvoiceData(table.ReferenceId, issue.AccountEmail, issue.AccountName,
                table.Amount, table.Currency, issue.Receipt, table.CollectionMethod, issue.Delivery, table, issue.Key);
        }
        return await _db.QuerySingleAsync("dbo.usp_Admin_Settlement_InvoiceData", p => AddKey(p, kind, reference), r =>
            new InvoiceData(Str(r, "ReferenceId"), NullableString(r, "AccountEmail"), Str(r, "AccountName"),
                r.GetDecimal(r.GetOrdinal("Amount")), Str(r, "Currency").Trim(), NullableString(r, "ReceiptReference"),
                NullableString(r, "CollectionMethod"), Str(r, "InvoiceStatus"), null, null));
    }

    private async Task<byte[]> BuildPdfAsync(InvoiceData invoice, bool diagnostic = false)
    {
        if (invoice.Dining is not { } dining) return await BuildStayPdfAsync(invoice);
        if (diagnostic)
            return await StayInvoicePdfRenderer.RenderDiningAsync(dining, _environment, _configuration, _logger);
        if (invoice.PaymentKey is not { Length: 32 })
            throw new StayInvoicePdfException("DINING_KEY", "Check the dining invoice migration.");
        var pdf = await StayInvoicePdfRenderer.GetFinalDiningAsync(invoice.ReferenceId, AdminUserId, true,
            _environment, _configuration, _logger, invoice.PaymentKey);
        return pdf ?? throw new StayInvoicePdfException("DINING_STATE", "Refresh the completed table and payment.");
    }

    private async Task<byte[]> BuildStayPdfAsync(InvoiceData invoice)
    {
        var pdf = await StayInvoicePdfRenderer.GetFinalAsync(invoice.ReferenceId, AdminUserId, true,
            _bookings, _environment, _configuration, _logger, invoice.Amount, invoice.Currency,
            invoice.ReceiptReference);
        return pdf ?? throw new StayInvoicePdfException("BOOKING_MISMATCH",
            "No settled, checked-out reservation matches this invoice. Refresh the booking.");
    }

    private static bool TryGetAccountAddress(string? email, out MailAddress? address)
    {
        address = null;
        var value = email?.Trim();
        return !string.IsNullOrWhiteSpace(value) && MailAddress.TryCreate(value, out address) &&
            string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
    }

    private async Task<(string Status, string? Error)> SendInvoiceAsync(string kind, InvoiceData invoice, bool allowRetry, bool allowResend = false)
    {
        if (invoice.InvoiceStatus == "Sending")
            return ("Sending", "[CLAIM_BUSY] Another invoice attempt is in progress or was interrupted. Verify delivery before retrying.");
        if (invoice.InvoiceStatus == "Sent" && !allowResend)
            return ("Sent", "[ALREADY_SENT] The invoice was already accepted by the mail server; no duplicate was sent.");
        if (!allowRetry && (invoice.InvoiceStatus is "Failed" or "Unavailable"))
            return (invoice.InvoiceStatus, "[RETRY_REQUIRED] A previous attempt failed. Use Retry Invoice Email to start a new attempt.");
        int claim;
        try
        {
            claim = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_ClaimInvoice", p =>
            {
                AddKey(p, kind, invoice.ReferenceId);
                p.Add("@AllowRetry", SqlDbType.Bit).Value = allowRetry;
                p.Add("@AllowResend", SqlDbType.Bit).Value = allowResend;
            });
        }
        catch (SqlException ex)
        {
            _logger.LogError("Invoice claim failed (SQL error {Number}).", ex.Number);
            return ("Unknown", "[CLAIM_SQL] Invoice attempt could not be started. Verify that the invoice resend procedure accepts @AllowResend and check the database delivery status. No SMTP submission was attempted by this request.");
        }
        if (claim != 1)
        {
            var current = (await GetInvoiceAsync(kind, invoice.ReferenceId))?.InvoiceStatus ?? "Unknown";
            return (current, "[CLAIM_NOT_ACQUIRED] No new invoice attempt was started. The database did not grant the delivery claim. Check the delivery status and installed claim procedure.");
        }
        string status = "Failed";
        string? error = null;
        var stage = "INVOICE_DATA";
        try
        {
            var fresh = await GetInvoiceAsync(kind, invoice.ReferenceId);
            if (fresh is null)
                error = "[INVOICE_DATA] No eligible settled invoice was found after claiming the delivery.";
            else if (!TryGetAccountAddress(fresh.AccountEmail, out var address))
            {
                status = "Unavailable";
                error = "[ACCOUNT_EMAIL] No valid active account email is linked to this reservation.";
            }
            else if (!_email.IsConfigured)
                error = "[SMTP_CONFIG] SMTP is disabled or the host/sender is missing. Check the Email configuration.";
            else
            {
                stage = "PDF_PREPARATION";
                var pdf = await BuildPdfAsync(fresh);
                // Rendering can take time. Re-read the linked account immediately before SMTP.
                var verified = await GetInvoiceAsync(kind, invoice.ReferenceId);
                if (verified is null || verified.ReferenceId != fresh.ReferenceId ||
                    verified.Amount != fresh.Amount || verified.Currency != fresh.Currency ||
                    verified.ReceiptReference != fresh.ReceiptReference ||
                    !string.Equals(verified.AccountEmail, fresh.AccountEmail, StringComparison.OrdinalIgnoreCase) ||
                    !Enumerable.SequenceEqual(verified.PaymentKey ?? Array.Empty<byte>(), fresh.PaymentKey ?? Array.Empty<byte>()))
                    throw new StayInvoicePdfException("RECIPIENT_CHANGED", "The invoice or recipient changed. Review this payment before retrying.");
                _logger.LogInformation("Invoice PDF ready ({Length} bytes). Starting SMTP submission.", pdf.Length);
                stage = "SMTP_SUBMISSION";
                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(660));
                var message = "Please find your Aviora Resort invoice attached as a PDF.";
                if (fresh.Dining is not null)
                {
                    var amount = fresh.Amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture);
                    var method = fresh.CollectionMethod switch
                    {
                        "cash" => "Cash at Resort",
                        "card" => "Card at Resort",
                        _ => "No charge"
                    };
                    message = $"Your dining invoice for {fresh.ReferenceId} is attached as a PDF. " +
                        $"Amount paid at the restaurant: {fresh.Currency} {amount}. " +
                        $"Method: {method}. The attached invoice includes your final balance.";
                }
                var html = System.Net.WebUtility.HtmlEncode(message);
                var sent = await _email.SendWithPdfAsync(address!.Address, fresh.AccountName.Trim(),
                    $"Aviora Resort invoice {fresh.ReferenceId}",
                    $"<p>Dear Guest,</p><p>{html}</p><p>Thank you for choosing Aviora Resort.</p>",
                    $"Dear Guest,\n\n{message}\n\nThank you for choosing Aviora Resort.",
                    pdf, $"Aviora-Invoice-{fresh.ReferenceId}.pdf", timeout.Token);
                status = sent.Sent ? "Sent" : "Failed";
                if (!sent.Sent) error = sent.Error ?? "[SMTP_SUBMISSION] SMTP did not confirm acceptance. Verify delivery before retrying.";
            }
        }
        catch (StayInvoicePdfException ex)
        {
            status = "Failed";
            error = $"[{ex.Code}] {ex.Message}";
        }
        catch (Exception ex)
        {
            _logger.LogError("Invoice attempt failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
            status = "Failed";
            error = $"[{stage}] Invoice processing failed. Check the backend log; if SMTP submission began, verify delivery before retrying.";
        }
        if (error is not null) _logger.LogWarning("Invoice attempt stopped: {Diagnostic}", error);
        try
        {
            var finished = await _db.ExecuteScalarAsync<int>("dbo.usp_Admin_Settlement_FinishInvoice", p =>
            {
                AddKey(p, kind, invoice.ReferenceId);
                p.Add("@Status", SqlDbType.NVarChar, 20).Value = status;
            });
            if (finished == 1) return (status, error);
        }
        catch (Exception ex)
        {
            _logger.LogError("Invoice delivery status persistence failed ({ExceptionType}); SMTP outcome: {Status}.", ex.GetType().Name, status);
        }
        return ("Unknown", status == "Sent"
            ? "[STATUS_SAVE] SMTP accepted the email, but the delivery status could not be saved. Do not resend until delivery has been verified."
            : $"[STATUS_SAVE] Delivery status could not be saved. {error ?? "Check the backend log before retrying."}");
    }
}



