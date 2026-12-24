//using System.Text.Json;
//using AvioraResort.Models.DTOs;
//using Microsoft.Playwright;
//using Microsoft.AspNetCore.Hosting;
//using Microsoft.Extensions.Configuration;
//using Microsoft.Extensions.Hosting;

//namespace AvioraResort.Services;

//public sealed class StayInvoicePdfException : Exception
//{
//    public string Code { get; }
//    public StayInvoicePdfException(string code, string message) : base(message) => Code = code;
//}

//// Names match the admin TableVoucher props. Only the server can populate this model.
//internal sealed record DiningInvoiceData(
//    string ReferenceId, string VenueName, string Date, string Time, int PartySize,
//    string GuestName, string Email, string? Phone, string? Occasion, int NoticeHours,
//    string Status, string InvoiceDate, string? DietaryNotes, string? SpecialRequests);

//public static class StayInvoicePdfRenderer
//{
//    private static readonly SemaphoreSlim RenderGate = new(1, 1);
//    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

//    public static async Task<byte[]> RenderAsync(BookingDto booking, string? collectionMethod,
//        string? receiptReference, IWebHostEnvironment environment, IConfiguration configuration, ILogger logger)
//    {
//        if (booking.Status != "Checked-Out" || booking.Nights <= 0 || booking.Guest is null)
//            throw new StayInvoicePdfException("BOOKING_STATE", "PDF not sent: the completed booking details are incomplete.");
//        if (booking.Addons.Sum(x => x.LineTotal) != booking.AddonsTotal)
//            throw new StayInvoicePdfException("ADDON_TOTAL", "PDF not sent: recorded add-on lines do not match the booking total. Reconcile the booking.");
//        if (booking.RoomSubtotal + booking.AddonsTotal - booking.DiscountAmount != booking.NetSubtotal)
//            throw new StayInvoicePdfException("NET_TOTAL", "PDF not sent: the recorded subtotal and discount do not reconcile.");
//        if (booking.Taxes.Sum(x => x.TaxAmount) != booking.TaxTotal)
//            throw new StayInvoicePdfException("TAX_TOTAL", "PDF not sent: recorded tax lines do not match the tax total.");
//        if (booking.NetSubtotal + booking.TaxTotal != booking.FinalTotal)
//            throw new StayInvoicePdfException("FINAL_TOTAL", "PDF not sent: recorded subtotal and taxes do not match the final total.");

//        var data = new
//        {
//            booking.ReferenceId,
//            booking.Status,
//            booking.CheckIn,
//            booking.CheckOut,
//            booking.Nights,
//            booking.Adults,
//            booking.Children,
//            booking.VillaName,
//            booking.BedConfiguration,
//            booking.RatePlanName,
//            booking.RatePlan,
//            booking.RoomSubtotal,
//            booking.AddonsTotal,
//            booking.DiscountAmount,
//            booking.PromoDiscountPct,
//            booking.PromoCode,
//            booking.NetSubtotal,
//            booking.TaxTotal,
//            booking.FinalTotal,
//            currency = booking.Currency.Trim(),
//            booking.BookedAt,
//            booking.IsRefundable,
//            booking.CancellationDeadline,
//            guest = new
//            {
//                booking.Guest.FirstName,
//                booking.Guest.LastName,
//                booking.Guest.Email,
//                booking.Guest.Phone,
//                booking.Guest.Country,
//                booking.Guest.BedPreference
//            },
//            payment = new { method = booking.Payment?.Method, status = booking.Payment?.Status },
//            booking.Addons,
//            booking.Taxes,
//            collectionMethod,
//            receiptReference
//        };
//        return await RenderDocumentAsync(data, null, environment, configuration, logger);
//    }

//    internal static Task<byte[]> RenderDiningAsync(DiningInvoiceData dining, IWebHostEnvironment environment,
//        IConfiguration configuration, ILogger logger)
//    {
//        if (dining.PartySize <= 0 || dining.Status is not ("Seated" or "Completed") ||
//            string.IsNullOrWhiteSpace(dining.ReferenceId) || string.IsNullOrWhiteSpace(dining.VenueName) ||
//            string.IsNullOrWhiteSpace(dining.Date) || string.IsNullOrWhiteSpace(dining.Time) ||
//            string.IsNullOrWhiteSpace(dining.InvoiceDate))
//            throw new StayInvoicePdfException("DINING_STATE", "The settled table reservation is incomplete. Check the dining record.");
//        return RenderDocumentAsync(null, dining, environment, configuration, logger);
//    }

//    // The site owns the only dining layout. The API opens a fresh, unauthenticated
//    // browser and supplies verified data directly, never in a URL or request body.
//    private static Uri VoucherFrontend(IConfiguration configuration, IWebHostEnvironment environment)
//    {
//        var value = configuration["Invoice:FrontendBaseUrl"]?.Trim();
//        if (string.IsNullOrEmpty(value) &&
//            Uri.TryCreate(configuration["Security:ResetUrlBase"], UriKind.Absolute, out var reset) &&
//            (reset.Scheme == Uri.UriSchemeHttp || reset.Scheme == Uri.UriSchemeHttps))
//            value = reset.GetLeftPart(UriPartial.Authority) + "/";
//        if (string.IsNullOrEmpty(value) && environment.IsDevelopment()) value = "http://localhost:5173/";
//        if (!Uri.TryCreate(value, UriKind.Absolute, out var site) ||
//            (site.Scheme != Uri.UriSchemeHttps && !(site.Scheme == Uri.UriSchemeHttp && site.IsLoopback)) ||
//            !string.IsNullOrEmpty(site.UserInfo) || !string.IsNullOrEmpty(site.Query) || !string.IsNullOrEmpty(site.Fragment))
//            throw new StayInvoicePdfException("VOUCHER_URL", "Set Invoice:FrontendBaseUrl to your trusted HTTPS React app or a loopback development URL.");
//        return new Uri(site.AbsoluteUri.TrimEnd('/') + "/");
//    }

//    private static async Task RenderExistingTableVoucherAsync(IBrowserContext context, IPage page,
//        Uri frontend, DiningInvoiceData dining)
//    {
//        bool SameOrigin(string value) =>
//            Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
//            uri.Scheme == frontend.Scheme && uri.IdnHost == frontend.IdnHost && uri.Port == frontend.Port;
//        // Only the configured frontend and its static assets are needed. The print
//        // entry makes no account, booking or API calls and has no staff credentials.
//        await context.RouteAsync("**/*", route =>
//        {
//            var req = route.Request;
//            var allowed = req.Method == "GET" && SameOrigin(req.Url) &&
//                req.ResourceType is "document" or "script" or "stylesheet" or "image" or "font";
//            return allowed ? route.ContinueAsync() : route.AbortAsync();
//        });
//        await page.AddInitScriptAsync("window.__AVIORA_TABLE_PRINT__ = true;");
//        await page.EmulateMediaAsync(new() { Media = Media.Print });
//        var response = await page.GotoAsync(frontend.AbsoluteUri,
//            new() { WaitUntil = WaitUntilState.DOMContentLoaded, Timeout = 25000 });
//        if (response is null || !response.Ok || !SameOrigin(page.Url))
//            throw new StayInvoicePdfException("VOUCHER_SITE", "The trusted frontend could not load. Check Invoice:FrontendBaseUrl.");
//        await page.WaitForFunctionAsync("() => typeof window.__avioraPrintTable === 'function'",
//            null, new() { Timeout = 25000 });
//        if (!SameOrigin(page.Url))
//            throw new StayInvoicePdfException("VOUCHER_ORIGIN", "The frontend redirected to a different origin.");
//        var request = JsonSerializer.Serialize(new
//        {
//            origin = frontend.GetLeftPart(UriPartial.Authority),
//            table = dining
//        }, JsonOptions);
//        var rendered = await page.EvaluateAsync<bool>(
//            "json => { const job = JSON.parse(json); return location.origin === job.origin && window.__avioraPrintTable(job.table); }",
//            request).WaitAsync(TimeSpan.FromSeconds(25));
//        if (!rendered || !SameOrigin(page.Url))
//            throw new StayInvoicePdfException("VOUCHER_OUTPUT", "The React Table Voucher did not finish rendering. Verify the frontend version and logo.");
//    }

//    private static async Task<byte[]> RenderDocumentAsync(object? booking, DiningInvoiceData? dining,
//        IWebHostEnvironment environment, IConfiguration configuration, ILogger logger)
//    {
//        string template = "", payload = "";
//        var frontend = dining is null ? null : VoucherFrontend(configuration, environment);
//        // The existing accommodation branch keeps its original template and assets.
//        if (dining is null)
//        {
//            var directory = Path.Combine(environment.ContentRootPath, "InvoiceTemplates");
//            var outputDirectory = Path.Combine(AppContext.BaseDirectory, "InvoiceTemplates");
//            var templatePath = new[] { Path.Combine(directory, "StayInvoiceTemplate.js"),
//                Path.Combine(outputDirectory, "StayInvoiceTemplate.js") }.FirstOrDefault(File.Exists);
//            if (templatePath is null)
//                throw new StayInvoicePdfException("TEMPLATE_MISSING", "PDF not sent: InvoiceTemplates/StayInvoiceTemplate.js is missing from the backend.");
//            try { template = await File.ReadAllTextAsync(templatePath); }
//            catch (Exception) { throw new StayInvoicePdfException("TEMPLATE_READ", "PDF not sent: the server cannot read StayInvoiceTemplate.js."); }
//            if (string.IsNullOrWhiteSpace(template) || !template.Contains("window.renderAvioraInvoice", StringComparison.Ordinal))
//                throw new StayInvoicePdfException("TEMPLATE_INVALID", "PDF not sent: the invoice template is incomplete. Replace it with the full JavaScript file.");

//            string logoData = "";
//            var logoCandidates = new[] { Path.Combine(directory, "AvioraLogo.png"),
//                Path.Combine(outputDirectory, "AvioraLogo.png"),
//                Path.GetFullPath(Path.Combine(environment.ContentRootPath, "..", "..", "Frontend", "public", "assets", "logo", "Aviora Resort Logo - Without Background.png")) };
//            foreach (var logoPath in logoCandidates.Distinct())
//            {
//                try
//                {
//                    var info = new FileInfo(logoPath);
//                    if (!info.Exists || info.Length is <= 8 or > 5000000) continue;
//                    var logo = await File.ReadAllBytesAsync(logoPath);
//                    if (!logo.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })) continue;
//                    logoData = "data:image/png;base64," + Convert.ToBase64String(logo);
//                    break;
//                }
//                catch (IOException) { }
//                catch (UnauthorizedAccessException) { }
//            }
//            if (logoData.Length == 0)
//                logger.LogWarning("Invoice logo missing or unreadable; using the original AV monogram fallback.");


//            payload = JsonSerializer.Serialize(new
//            {
//                logo = logoData,
//                company = new
//                {
//                    taxNumber = configuration["Invoice:TaxNumber"],
//                    tourismLicense = configuration["Invoice:TourismLicense"]
//                },
//                booking
//            }, JsonOptions);
//        }

//        if (!await RenderGate.WaitAsync(TimeSpan.FromSeconds(20)))
//            throw new StayInvoicePdfException("PDF_BUSY", "PDF not sent: the invoice renderer is busy. Try again shortly.");
//        var stage = "PLAYWRIGHT_START";
//        try
//        {
//            using var playwright = await Playwright.CreateAsync();
//            stage = "BROWSER_LAUNCH";
//            var channel = configuration["Invoice:BrowserChannel"];
//            if (!string.IsNullOrWhiteSpace(channel) && channel is not ("msedge" or "chrome"))
//                throw new StayInvoicePdfException("BROWSER_CONFIG", "PDF not sent: Invoice:BrowserChannel must be msedge or chrome, or left empty for Playwright Chromium.");
//            var options = new BrowserTypeLaunchOptions { Headless = true, Timeout = 20000, ChromiumSandbox = true };
//            if (!string.IsNullOrWhiteSpace(channel)) options.Channel = channel;
//            IBrowser launched;
//            try { launched = await playwright.Chromium.LaunchAsync(options); }
//            catch (PlaywrightException ex) when (string.IsNullOrWhiteSpace(channel) && OperatingSystem.IsWindows() &&
//                (ex.Message.Contains("Executable doesn't exist", StringComparison.OrdinalIgnoreCase) ||
//                 ex.Message.Contains("playwright install", StringComparison.OrdinalIgnoreCase)))
//            {
//                // Default Chromium may use its separate headless-shell executable.
//                // Only fall back after an actual missing-browser launch failure.
//                logger.LogWarning("Playwright browser installation missing; trying installed Microsoft Edge.");
//                options.Channel = "msedge";
//                launched = await playwright.Chromium.LaunchAsync(options);
//            }
//            await using var browser = launched;
//            stage = "BROWSER_CONTEXT";
//            await using var context = await browser.NewContextAsync(new()
//            {
//                Locale = "en-GB",
//                TimezoneId = "Asia/Colombo",
//                ServiceWorkers = ServiceWorkerPolicy.Block
//            });
//            var page = await context.NewPageAsync();
//            page.SetDefaultTimeout(15000);
//            if (dining is not null)
//            {
//                stage = "TABLE_VOUCHER";
//                await RenderExistingTableVoucherAsync(context, page, frontend!, dining);
//            }
//            else
//            {
//                await context.RouteAsync("**/*", route => route.AbortAsync());
//                await page.SetContentAsync("<!doctype html><html lang='en'><head><meta charset='utf-8'></head><body></body></html>");
//                stage = "TEMPLATE_SCRIPT";
//                await page.AddScriptTagAsync(new() { Content = template });
//                stage = "TEMPLATE_RENDER";
//                var rendered = await page.EvaluateAsync<bool>("json => window.renderAvioraInvoice(JSON.parse(json))", payload)
//                    .WaitAsync(TimeSpan.FromSeconds(20));
//                if (!rendered) throw new StayInvoicePdfException("TEMPLATE_RENDER", "PDF not sent: the invoice template did not confirm successful rendering.");
//            }
//            stage = "PDF_EXPORT";
//            var pdf = await page.PdfAsync(new()
//            {
//                Format = "A4",
//                PreferCSSPageSize = true,
//                PrintBackground = true,
//                DisplayHeaderFooter = false
//            });
//            if (pdf.Length is < 100 or > 5000000 || !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
//                throw new StayInvoicePdfException("PDF_INVALID", "PDF not sent: the generated document is invalid or exceeds the attachment limit.");
//            return pdf;
//        }
//        catch (StayInvoicePdfException) { throw; }
//        catch (Exception ex)
//        {
//            logger.LogError("Invoice PDF failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
//            var message = stage switch
//            {
//                "PLAYWRIGHT_START" => "PDF not sent: Playwright could not start. Rebuild and restore the Playwright package.",
//                "BROWSER_LAUNCH" => "PDF not sent: the Chromium browser could not launch. Install Playwright Chromium under the backend account or configure installed Edge.",
//                "BROWSER_CONTEXT" => "PDF not sent: the browser could not initialize its isolated rendering context.",
//                "TABLE_VOUCHER" => "Check the running React frontend, Invoice:FrontendBaseUrl, main.jsx, ReservationDocuments.jsx and the logo in public/assets/logo.",
//                "TEMPLATE_SCRIPT" or "TEMPLATE_RENDER" => "PDF not sent: the original invoice template failed to render. Replace the complete template and check the server log.",
//                _ => "PDF not sent: the browser could not export the invoice PDF. Check server logs."
//            };
//            throw new StayInvoicePdfException(stage, message);
//        }
//        finally { RenderGate.Release(); }
//    }
//}



using System.Text.Json;
using AvioraResort.Models.DTOs;
using Microsoft.Playwright;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace AvioraResort.Services;

public sealed class StayInvoicePdfException : Exception
{
    public string Code { get; }
    public StayInvoicePdfException(string code, string message) : base(message) => Code = code;
}

// Names match the admin TableVoucher props. Only the server can populate this model.
internal sealed record DiningInvoiceData(
    string ReferenceId, string VenueName, string Date, string Time, int PartySize,
    string GuestName, string Email, string? Phone, string? Occasion, int NoticeHours,
    string Status, string InvoiceDate, string? DietaryNotes, string? SpecialRequests);

public static class StayInvoicePdfRenderer
{
    private static readonly SemaphoreSlim RenderGate = new(1, 1);
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public static async Task<byte[]> RenderAsync(BookingDto booking, string? collectionMethod,
        string? receiptReference, IWebHostEnvironment environment, IConfiguration configuration, ILogger logger)
    {
        if (booking.Status != "Checked-Out" || booking.Nights <= 0 || booking.Guest is null)
            throw new StayInvoicePdfException("BOOKING_STATE", "PDF not sent: the completed booking details are incomplete.");
        if (booking.Addons.Sum(x => x.LineTotal) != booking.AddonsTotal)
            throw new StayInvoicePdfException("ADDON_TOTAL", "PDF not sent: recorded add-on lines do not match the booking total. Reconcile the booking.");
        if (booking.RoomSubtotal + booking.AddonsTotal - booking.DiscountAmount != booking.NetSubtotal)
            throw new StayInvoicePdfException("NET_TOTAL", "PDF not sent: the recorded subtotal and discount do not reconcile.");
        if (booking.Taxes.Sum(x => x.TaxAmount) != booking.TaxTotal)
            throw new StayInvoicePdfException("TAX_TOTAL", "PDF not sent: recorded tax lines do not match the tax total.");
        if (booking.NetSubtotal + booking.TaxTotal != booking.FinalTotal)
            throw new StayInvoicePdfException("FINAL_TOTAL", "PDF not sent: recorded subtotal and taxes do not match the final total.");

        var data = new
        {
            booking.ReferenceId,
            booking.Status,
            booking.CheckIn,
            booking.CheckOut,
            booking.Nights,
            booking.Adults,
            booking.Children,
            booking.VillaName,
            booking.BedConfiguration,
            booking.RatePlanName,
            booking.RatePlan,
            booking.RoomSubtotal,
            booking.AddonsTotal,
            booking.DiscountAmount,
            booking.PromoDiscountPct,
            booking.PromoCode,
            booking.NetSubtotal,
            booking.TaxTotal,
            booking.FinalTotal,
            currency = booking.Currency.Trim(),
            booking.BookedAt,
            booking.IsRefundable,
            booking.CancellationDeadline,
            guest = new
            {
                booking.Guest.FirstName,
                booking.Guest.LastName,
                booking.Guest.Email,
                booking.Guest.Phone,
                booking.Guest.Country,
                booking.Guest.BedPreference
            },
            payment = new { method = booking.Payment?.Method, status = booking.Payment?.Status },
            booking.Addons,
            booking.Taxes,
            collectionMethod,
            receiptReference
        };
        return await RenderDocumentAsync(data, null, environment, configuration, logger);
    }

    internal static Task<byte[]> RenderDiningAsync(DiningInvoiceData dining, IWebHostEnvironment environment,
        IConfiguration configuration, ILogger logger)
    {
        if (dining.PartySize <= 0 || dining.Status is not ("Seated" or "Completed") ||
            string.IsNullOrWhiteSpace(dining.ReferenceId) || string.IsNullOrWhiteSpace(dining.VenueName) ||
            string.IsNullOrWhiteSpace(dining.Date) || string.IsNullOrWhiteSpace(dining.Time) ||
            string.IsNullOrWhiteSpace(dining.InvoiceDate))
            throw new StayInvoicePdfException("DINING_STATE", "The settled table reservation is incomplete. Check the dining record.");
        return RenderDocumentAsync(null, dining, environment, configuration, logger);
    }

    // The site owns the only dining layout. The API opens a fresh, unauthenticated
    // browser and supplies verified data directly, never in a URL or request body.
    private static Uri VoucherFrontend(IConfiguration configuration, IWebHostEnvironment environment)
    {
        var value = configuration["Invoice:FrontendBaseUrl"]?.Trim();
        if (string.IsNullOrEmpty(value) &&
            Uri.TryCreate(configuration["Security:ResetUrlBase"], UriKind.Absolute, out var reset) &&
            (reset.Scheme == Uri.UriSchemeHttp || reset.Scheme == Uri.UriSchemeHttps))
            value = reset.GetLeftPart(UriPartial.Authority) + "/";
        if (string.IsNullOrEmpty(value) && environment.IsDevelopment()) value = "http://localhost:5173/";
        if (!Uri.TryCreate(value, UriKind.Absolute, out var site) ||
            (site.Scheme != Uri.UriSchemeHttps && !(site.Scheme == Uri.UriSchemeHttp && site.IsLoopback)) ||
            !string.IsNullOrEmpty(site.UserInfo) || !string.IsNullOrEmpty(site.Query) || !string.IsNullOrEmpty(site.Fragment))
            throw new StayInvoicePdfException("VOUCHER_URL", "Set Invoice:FrontendBaseUrl to your trusted HTTPS React app or a loopback development URL.");
        return new Uri(site.AbsoluteUri.TrimEnd('/') + "/");
    }

    private static async Task RenderExistingTableVoucherAsync(IBrowserContext context, IPage page,
        Uri frontend, DiningInvoiceData dining)
    {
        bool SameOrigin(string value) =>
            Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
            uri.Scheme == frontend.Scheme && uri.IdnHost == frontend.IdnHost && uri.Port == frontend.Port;
        // Only the configured frontend and its static assets are needed. The print
        // entry makes no account, booking or API calls and has no staff credentials.
        await context.RouteAsync("**/*", route =>
        {
            var req = route.Request;
            var allowed = req.Method == "GET" && SameOrigin(req.Url) &&
                req.ResourceType is "document" or "script" or "stylesheet" or "image" or "font";
            return allowed ? route.ContinueAsync() : route.AbortAsync();
        });
        await page.AddInitScriptAsync("window.__AVIORA_TABLE_PRINT__ = true;");
        await page.EmulateMediaAsync(new() { Media = Media.Print });
        var response = await page.GotoAsync(frontend.AbsoluteUri,
            new() { WaitUntil = WaitUntilState.DOMContentLoaded, Timeout = 25000 });
        if (response is null || !response.Ok || !SameOrigin(page.Url))
            throw new StayInvoicePdfException("VOUCHER_SITE", "The trusted frontend could not load. Check Invoice:FrontendBaseUrl.");
        await page.WaitForFunctionAsync("() => typeof window.__avioraPrintTable === 'function'",
            null, new() { Timeout = 25000 });
        if (!SameOrigin(page.Url))
            throw new StayInvoicePdfException("VOUCHER_ORIGIN", "The frontend redirected to a different origin.");
        var request = JsonSerializer.Serialize(new
        {
            origin = frontend.GetLeftPart(UriPartial.Authority),
            table = dining
        }, JsonOptions);
        var rendered = await page.EvaluateAsync<bool>(
            "json => { const job = JSON.parse(json); return location.origin === job.origin && window.__avioraPrintTable(job.table); }",
            request).WaitAsync(TimeSpan.FromSeconds(25));
        if (!rendered || !SameOrigin(page.Url))
            throw new StayInvoicePdfException("VOUCHER_OUTPUT", "The React Table Voucher did not finish rendering. Verify the frontend version and logo.");
    }

    private static async Task<byte[]> RenderDocumentAsync(object? booking, DiningInvoiceData? dining,
        IWebHostEnvironment environment, IConfiguration configuration, ILogger logger)
    {
        string template = "", payload = "";
        var frontend = dining is null ? null : VoucherFrontend(configuration, environment);
        // The existing accommodation branch keeps its original template and assets.
        if (dining is null)
        {
            var directory = Path.Combine(environment.ContentRootPath, "InvoiceTemplates");
            var outputDirectory = Path.Combine(AppContext.BaseDirectory, "InvoiceTemplates");
            var templatePath = new[] { Path.Combine(directory, "StayInvoiceTemplate.js"),
                Path.Combine(outputDirectory, "StayInvoiceTemplate.js") }.FirstOrDefault(File.Exists);
            if (templatePath is null)
                throw new StayInvoicePdfException("TEMPLATE_MISSING", "PDF not sent: InvoiceTemplates/StayInvoiceTemplate.js is missing from the backend.");
            try { template = await File.ReadAllTextAsync(templatePath); }
            catch (Exception) { throw new StayInvoicePdfException("TEMPLATE_READ", "PDF not sent: the server cannot read StayInvoiceTemplate.js."); }
            if (string.IsNullOrWhiteSpace(template) || !template.Contains("window.renderAvioraInvoice", StringComparison.Ordinal))
                throw new StayInvoicePdfException("TEMPLATE_INVALID", "PDF not sent: the invoice template is incomplete. Replace it with the full JavaScript file.");

            string logoData = "";
            var logoCandidates = new[] { Path.Combine(directory, "AvioraLogo.png"),
                Path.Combine(outputDirectory, "AvioraLogo.png"),
                Path.GetFullPath(Path.Combine(environment.ContentRootPath, "..", "..", "Frontend", "public", "assets", "logo", "Aviora Resort Logo - Without Background.png")) };
            foreach (var logoPath in logoCandidates.Distinct())
            {
                try
                {
                    var info = new FileInfo(logoPath);
                    if (!info.Exists || info.Length is <= 8 or > 5000000) continue;
                    var logo = await File.ReadAllBytesAsync(logoPath);
                    if (!logo.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })) continue;
                    logoData = "data:image/png;base64," + Convert.ToBase64String(logo);
                    break;
                }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
            if (logoData.Length == 0)
                logger.LogWarning("Invoice logo missing or unreadable; using the original AV monogram fallback.");


            payload = JsonSerializer.Serialize(new
            {
                logo = logoData,
                company = new
                {
                    taxNumber = configuration["Invoice:TaxNumber"],
                    tourismLicense = configuration["Invoice:TourismLicense"]
                },
                booking
            }, JsonOptions);
        }

        if (!await RenderGate.WaitAsync(TimeSpan.FromSeconds(20)))
            throw new StayInvoicePdfException("PDF_BUSY", "PDF not sent: the invoice renderer is busy. Try again shortly.");
        var stage = "PLAYWRIGHT_START";
        try
        {
            using var playwright = await Playwright.CreateAsync();
            stage = "BROWSER_LAUNCH";
            var channel = configuration["Invoice:BrowserChannel"];
            if (!string.IsNullOrWhiteSpace(channel) && channel is not ("msedge" or "chrome"))
                throw new StayInvoicePdfException("BROWSER_CONFIG", "PDF not sent: Invoice:BrowserChannel must be msedge or chrome, or left empty for Playwright Chromium.");
            var options = new BrowserTypeLaunchOptions { Headless = true, Timeout = 20000, ChromiumSandbox = true };
            if (!string.IsNullOrWhiteSpace(channel)) options.Channel = channel;
            IBrowser launched;
            try { launched = await playwright.Chromium.LaunchAsync(options); }
            catch (PlaywrightException ex) when (string.IsNullOrWhiteSpace(channel) && OperatingSystem.IsWindows() &&
                (ex.Message.Contains("Executable doesn't exist", StringComparison.OrdinalIgnoreCase) ||
                 ex.Message.Contains("playwright install", StringComparison.OrdinalIgnoreCase)))
            {
                // Default Chromium may use its separate headless-shell executable.
                // Only fall back after an actual missing-browser launch failure.
                logger.LogWarning("Playwright browser installation missing; trying installed Microsoft Edge.");
                options.Channel = "msedge";
                launched = await playwright.Chromium.LaunchAsync(options);
            }
            await using var browser = launched;
            stage = "BROWSER_CONTEXT";
            await using var context = await browser.NewContextAsync(new()
            {
                Locale = "en-GB",
                TimezoneId = "Asia/Colombo",
                ServiceWorkers = ServiceWorkerPolicy.Block
            });
            var page = await context.NewPageAsync();
            page.SetDefaultTimeout(15000);
            if (dining is not null)
            {
                stage = "TABLE_VOUCHER";
                await RenderExistingTableVoucherAsync(context, page, frontend!, dining);
            }
            else
            {
                await context.RouteAsync("**/*", route => route.AbortAsync());
                await page.SetContentAsync("<!doctype html><html lang='en'><head><meta charset='utf-8'></head><body></body></html>");
                stage = "TEMPLATE_SCRIPT";
                await page.AddScriptTagAsync(new() { Content = template });
                stage = "TEMPLATE_RENDER";
                var rendered = await page.EvaluateAsync<bool>("json => window.renderAvioraInvoice(JSON.parse(json))", payload)
                    .WaitAsync(TimeSpan.FromSeconds(20));
                if (!rendered) throw new StayInvoicePdfException("TEMPLATE_RENDER", "PDF not sent: the invoice template did not confirm successful rendering.");
            }
            stage = "PDF_EXPORT";
            var pdf = await page.PdfAsync(new()
            {
                Format = "A4",
                PreferCSSPageSize = true,
                PrintBackground = true,
                DisplayHeaderFooter = false
            });
            if (pdf.Length is < 100 or > 5000000 || !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
                throw new StayInvoicePdfException("PDF_INVALID", "PDF not sent: the generated document is invalid or exceeds the attachment limit.");
            return pdf;
        }
        catch (StayInvoicePdfException) { throw; }
        catch (Exception ex)
        {
            logger.LogError("Invoice PDF failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
            var message = stage switch
            {
                "PLAYWRIGHT_START" => "PDF not sent: Playwright could not start. Rebuild and restore the Playwright package.",
                "BROWSER_LAUNCH" => "PDF not sent: the Chromium browser could not launch. Install Playwright Chromium under the backend account or configure installed Edge.",
                "BROWSER_CONTEXT" => "PDF not sent: the browser could not initialize its isolated rendering context.",
                "TABLE_VOUCHER" => "Check the running React frontend, Invoice:FrontendBaseUrl, main.jsx, ReservationDocuments.jsx and the logo in public/assets/logo.",
                "TEMPLATE_SCRIPT" or "TEMPLATE_RENDER" => "PDF not sent: the original invoice template failed to render. Replace the complete template and check the server log.",
                _ => "PDF not sent: the browser could not export the invoice PDF. Check server logs."
            };
            throw new StayInvoicePdfException(stage, message);
        }
        finally { RenderGate.Release(); }
    }
}