//using System.Security.Claims;
//using System.Text;
//using System.Threading.RateLimiting;
//using Microsoft.AspNetCore.Authentication.JwtBearer;
//using Microsoft.AspNetCore.RateLimiting;
//using Microsoft.IdentityModel.Tokens;
//using Microsoft.OpenApi.Models;
//using AvioraResort.Data;
//using AvioraResort.Middleware;
//using AvioraResort.Repositories;
//using AvioraResort.Security;
//using AvioraResort.Services;

//var builder = WebApplication.CreateBuilder(args);

///* ---------- Data access ---------- */
//var connectionString = builder.Configuration.GetConnectionString("AvioraDB")
//    ?? throw new InvalidOperationException("ConnectionStrings:AvioraDB is missing.");

//builder.Services.AddSingleton(new SqlHelper(connectionString));

///* ---------- Dependency injection ----------

//   Each pair appears ONCE. The previous version registered IUserRepository,
//   IAuthService, IVillaRepository and IVillaService twice. The last
//   registration wins, so nothing was broken - but a duplicate is a question
//   the next reader has to answer before they can trust the list. */

//builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
//builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();

//builder.Services.AddScoped<IUserRepository, UserRepository>();
//builder.Services.AddScoped<IAuthService, AuthService>();

//builder.Services.AddScoped<IVillaRepository, VillaRepository>();
//builder.Services.AddScoped<IVillaService, VillaService>();

//builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
//builder.Services.AddScoped<IReviewService, ReviewService>();

//builder.Services.AddScoped<IPricingRepository, PricingRepository>();
//builder.Services.AddScoped<IPricingService, PricingService>();

//builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
//builder.Services.AddScoped<IInventoryService, InventoryService>();

//builder.Services.AddScoped<IBookingRepository, BookingRepository>();
//builder.Services.AddScoped<IBookingService, BookingService>();

//builder.Services.AddScoped<IDiningRepository, DiningRepository>();
//builder.Services.AddScoped<IDiningService, DiningService>();

//builder.Services.AddScoped<IGalleryRepository, GalleryRepository>();
//builder.Services.AddScoped<IGalleryService, GalleryService>();

//builder.Services.AddScoped<IInquiryRepository, InquiryRepository>();
//builder.Services.AddScoped<IInquiryService, InquiryService>();

///* Google Sign-In. Scoped because it takes IUserRepository, which is. */
//builder.Services.AddScoped<IGoogleAuthService, GoogleAuthService>();

///* Singletons: these hold configuration and nothing per-request.
//   MailKit's own SmtpClient is created and disposed inside each send, which is
//   the supported pattern - the client is not thread-safe and must not be
//   shared. */
//builder.Services.AddSingleton<IMediaService, MediaService>();
//builder.Services.AddSingleton<IEmailSender, SmtpEmailSender>();

///* ---------- Options ----------

//   AuthService takes IOptions<SecuritySettings> and IOptions<ResortSettings>.
//   A missing Configure here throws at the FIRST REQUEST that resolves the
//   service, not at startup - so a forgotten line looks like a broken endpoint
//   rather than a broken configuration. */
//builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("Email"));
//builder.Services.Configure<ResortSettings>(builder.Configuration.GetSection("Resort"));
//builder.Services.Configure<SecuritySettings>(builder.Configuration.GetSection("Security"));
//builder.Services.Configure<GoogleAuthSettings>(builder.Configuration.GetSection("GoogleAuth"));

///* ---------- JWT authentication ---------- */
//var jwtKey = builder.Configuration["Jwt:Key"]
//    ?? throw new InvalidOperationException("Jwt:Key is missing.");

//if (jwtKey.Length < 32)
//    throw new InvalidOperationException("Jwt:Key must be at least 32 characters.");

//builder.Services
//    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
//    .AddJwtBearer(options =>
//    {
//        options.TokenValidationParameters = new TokenValidationParameters
//        {
//            ValidateIssuer = true,
//            ValidateAudience = true,
//            ValidateLifetime = true,
//            ValidateIssuerSigningKey = true,
//            ValidIssuer = builder.Configuration["Jwt:Issuer"],
//            ValidAudience = builder.Configuration["Jwt:Audience"],
//            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),

//            // Stated explicitly so [Authorize(Roles = "admin")] keeps working
//            // even if inbound claim mapping is changed later. NameClaimType is
//            // what AdminInquiriesController reads to sign an outbound email.
//            RoleClaimType = ClaimTypes.Role,
//            NameClaimType = ClaimTypes.Name,

//            // No grace period on expiry. The default is five minutes, which
//            // would keep an expired admin token alive longer than intended.
//            ClockSkew = TimeSpan.Zero
//        };
//    });

//builder.Services.AddAuthorization();

///* ---------- Rate limiting ----------

//   Account lockout stops one account being guessed. This stops one IP address
//   spraying a common password across many accounts, which lockout cannot see.

//   BOTH policies must exist. An endpoint carrying [EnableRateLimiting("x")]
//   with no policy "x" throws on the REQUEST, not at startup - so a missing one
//   stays invisible until somebody hits that route. */
//builder.Services.AddRateLimiter(options =>
//{
//    /* Sign-in, registration, forgot-password and reset-password.
//       Ten a minute per address: a person mistyping a password stays well
//       under it, a credential-stuffing script does not. */
//    options.AddPolicy("auth", httpContext =>
//        RateLimitPartition.GetFixedWindowLimiter(
//            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
//            factory: _ => new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = 10,
//                Window = TimeSpan.FromMinutes(1),
//                QueueLimit = 0
//            }));

//    /* The contact form.
//       An open endpoint that writes a row on every call is a flooding target,
//       and the desk's own screen is what fills up. Five an hour is generous
//       for a person and useless to a script. */
//    options.AddPolicy("contact", httpContext =>
//        RateLimitPartition.GetFixedWindowLimiter(
//            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
//            factory: _ => new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = 5,
//                Window = TimeSpan.FromHours(1),
//                QueueLimit = 0
//            }));

//    /* One handler for both. Without it a rejected request gets a bare 429
//       with an empty body, which the frontend shows as a blank error. */
//    options.OnRejected = async (context, token) =>
//    {
//        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;

//        // The two windows differ, so a single "wait a minute" would be wrong
//        // for one of them. The path tells us which.
//        var isContact = context.HttpContext.Request.Path
//            .StartsWithSegments("/api/contact", StringComparison.OrdinalIgnoreCase);

//        await context.HttpContext.Response.WriteAsJsonAsync(
//            new
//            {
//                message = isContact
//                    ? "You have sent several messages already. Please wait a little before " +
//                      "sending another, or telephone the resort directly."
//                    : "Too many attempts. Please wait a minute and try again."
//            },
//            cancellationToken: token);
//    };
//});

///* ---------- CORS for the React dev server ---------- */
//const string CorsPolicy = "AvioraFrontend";
//builder.Services.AddCors(options =>
//{
//    options.AddPolicy(CorsPolicy, policy =>
//        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
//              .AllowAnyHeader()
//              .AllowAnyMethod());
//});

///* ---------- Controllers and Swagger ---------- */
//builder.Services.AddControllers();
//builder.Services.AddEndpointsApiExplorer();
//builder.Services.AddSwaggerGen(c =>
//{
//    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Aviora Resort API", Version = "v1" });

//    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
//    {
//        Name = "Authorization",
//        Type = SecuritySchemeType.Http,
//        Scheme = "bearer",
//        BearerFormat = "JWT",
//        In = ParameterLocation.Header,
//        Description = "Paste only the token value. Swagger adds the Bearer prefix."
//    });
//    c.AddSecurityRequirement(new OpenApiSecurityRequirement
//    {
//        {
//            new OpenApiSecurityScheme
//            {
//                Reference = new OpenApiReference
//                {
//                    Type = ReferenceType.SecurityScheme,
//                    Id   = "Bearer"
//                }
//            },
//            Array.Empty<string>()
//        }
//    });
//});

//var app = builder.Build();

///* MediaService and GalleryService create these on demand, but making them at
//   startup means the first upload does not depend on the app pool having
//   directory-creation rights at that moment. The folder list matches
//   MediaService.AllowedFolders. */
//foreach (var folder in new[] { "gallery", "villas", "dining", "experiences" })
//{
//    Directory.CreateDirectory(
//        Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads", folder));
//}

//if (app.Environment.IsDevelopment())
//{
//    app.UseSwagger();
//    app.UseSwaggerUI();
//}

///* ---------- Pipeline ----------

//   Order matters more here than it looks.

//   1. The exception handler goes FIRST so it wraps everything below it.
//      Without it, an unhandled exception is written by the developer exception
//      page, which calls Response.Clear() and discards the CORS headers UseCors
//      had already queued. The browser then refuses the response and reports
//      "TypeError: Failed to fetch" with 0 B transferred - so the real 500 is
//      invisible and every server fault looks like a network fault.

//   2. UseCors comes before UseHttpsRedirection. A preflight OPTIONS arriving
//      on http would otherwise get a 307 with no CORS headers on it.

//   3. UseStaticFiles serves wwwroot, which is where uploads land. Without it
//      an upload succeeds and the image 404s - which reads as a broken upload
//      rather than a missing middleware line.
//   ---------------------------------------------------------------- */

//app.UseMiddleware<ApiExceptionMiddleware>();

//app.UseCors(CorsPolicy);
//app.UseHttpsRedirection();

//app.UseStaticFiles();      // wwwroot, including uploads/*

//app.UseRateLimiter();      // before authentication so floods are dropped early
//app.UseAuthentication();   // must come before UseAuthorization
//app.UseAuthorization();
//app.MapControllers();

//app.Run();

//using System.Net;
//using Microsoft.AspNetCore.Mvc.Controllers;
//using Microsoft.AspNetCore.Http.Features;
//using Microsoft.Data.SqlClient;
//using System.Threading.RateLimiting;
//using Microsoft.AspNetCore.Authentication;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.HttpOverrides;
//using Microsoft.AspNetCore.RateLimiting;
//using AvioraResort.Data;
//using AvioraResort.Middleware;
//using AvioraResort.Repositories;
//using AvioraResort.Security;
//using AvioraResort.Services;

//var builder = WebApplication.CreateBuilder(args);
//var config = builder.Configuration;
//var dev = builder.Environment.IsDevelopment();
//var connectionString = config.GetConnectionString("AvioraDB");
//if (string.IsNullOrWhiteSpace(connectionString))
//    throw new InvalidOperationException("Set ConnectionStrings__AvioraDB in the server secret store.");
//var origin = (config["Security:FrontendOrigin"] ?? "").Trim().TrimEnd('/');
//if (dev && origin.Length == 0) origin = "http://localhost:5173";
//if (!Uri.TryCreate(origin, UriKind.Absolute, out var site)
//    || !string.Equals(site.GetLeftPart(UriPartial.Authority), origin, StringComparison.Ordinal)
//    || !string.IsNullOrEmpty(site.UserInfo)
//    || (site.Scheme != "https" && !(dev && site.Scheme == "http" && site.IsLoopback))
//    || (!dev && site.IsLoopback))
//    throw new InvalidOperationException("Set Security__FrontendOrigin to the exact public HTTPS origin without a path.");
//config["Security:ResetUrlBase"] = origin + "/reset-password";
//config["Invoice:FrontendBaseUrl"] = origin + "/";
//var hosts = (config["AllowedHosts"] ?? "").Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
//if (!dev && (!hosts.Contains(site.Host, StringComparer.OrdinalIgnoreCase) || hosts.Any(h => h.Contains('*'))))
//    throw new InvalidOperationException("Set AllowedHosts to the API host name without a port.");
//var proxy = config["Security:TrustedProxy"];
//if (!string.IsNullOrWhiteSpace(proxy))
//{
//    if (!IPAddress.TryParse(proxy, out var address))
//        throw new InvalidOperationException("Security__TrustedProxy must be a single trusted proxy IP.");
//    builder.Services.Configure<ForwardedHeadersOptions>(options =>
//    {
//        options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
//        options.ForwardLimit = 1;
//        // Keep the explicit trusted proxy as the only forwarding source.
//#if NET10_0_OR_GREATER
//        options.KnownIPNetworks.Clear();
//#else
//        options.KnownNetworks.Clear();
//#endif
//        options.KnownProxies.Clear();
//        options.KnownProxies.Add(address);
//    });
//}
//if (!dev)
//{
//    var dbSettings = new SqlConnectionStringBuilder(connectionString);
//    if (dbSettings.TrustServerCertificate || dbSettings.Encrypt == SqlConnectionEncryptOption.Optional ||
//        dbSettings.PersistSecurityInfo || string.IsNullOrWhiteSpace(dbSettings.InitialCatalog))
//        throw new InvalidOperationException("Configure the SQL database, encryption and certificate validation.");
//    if (!config.GetValue<bool>("Email:Enabled") || string.IsNullOrWhiteSpace(config["Email:Host"]) ||
//        string.IsNullOrWhiteSpace(config["Email:FromAddress"]) ||
//        (!config.GetValue<bool>("Email:UseStartTls") && config.GetValue<int>("Email:Port") != 465) ||
//        (!string.IsNullOrEmpty(config["Email:Username"]) && string.IsNullOrWhiteSpace(config["Email:Password"])))
//        throw new InvalidOperationException("Configure secure SMTP delivery before production startup.");
//}
//if (config.GetValue<int>("Security:ResetTokenMinutes") is < 1 or > 60)
//    throw new InvalidOperationException("Reset link lifetime must be 1 to 60 minutes.");
//builder.WebHost.ConfigureKestrel(k =>
//{
//    k.AddServerHeader = false;
//    k.Limits.MaxRequestBodySize = 8 * 1024 * 1024;
//});
//builder.Services.AddHttpContextAccessor();
//builder.Services.AddSingleton(sp => new SqlHelper(connectionString, sp.GetRequiredService<IHttpContextAccessor>()));

//builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
//builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();

//builder.Services.AddScoped<IUserRepository, UserRepository>();
//builder.Services.AddScoped<IAuthService, AuthService>();

//builder.Services.AddScoped<IVillaRepository, VillaRepository>();
//builder.Services.AddScoped<IVillaService, VillaService>();

//builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
//builder.Services.AddScoped<IReviewService, ReviewService>();

//builder.Services.AddScoped<IPricingRepository, PricingRepository>();
//builder.Services.AddScoped<IPricingService, PricingService>();

//builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
//builder.Services.AddScoped<IInventoryService, InventoryService>();

//builder.Services.AddScoped<IBookingRepository, BookingRepository>();
//builder.Services.AddScoped<IBookingService, BookingService>();

//builder.Services.AddScoped<IDiningRepository, DiningRepository>();
//builder.Services.AddScoped<IDiningService, DiningService>();

//builder.Services.AddScoped<IGalleryRepository, GalleryRepository>();
//builder.Services.AddScoped<IGalleryService, GalleryService>();

//builder.Services.AddScoped<IInquiryRepository, InquiryRepository>();
//builder.Services.AddScoped<IInquiryService, InquiryService>();

//builder.Services.AddScoped<IGoogleAuthService, GoogleAuthService>();

//builder.Services.AddSingleton<IMediaService, MediaService>();
//builder.Services.AddSingleton<IEmailSender, SmtpEmailSender>();

//builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("Email"));
//builder.Services.Configure<ResortSettings>(builder.Configuration.GetSection("Resort"));
//builder.Services.Configure<SecuritySettings>(builder.Configuration.GetSection("Security"));
//builder.Services.Configure<GoogleAuthSettings>(builder.Configuration.GetSection("GoogleAuth"));

//builder.Services.AddRateLimiter(options =>
//{
//    // Applied before the session database lookup. Forwarded addresses are trusted only
//    // when the configured single reverse proxy makes the connection.
//    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
//    {
//        var address = ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown";
//        var path = ctx.Request.Path;
//        var sensitive = path.StartsWithSegments("/api/admin/settlements") &&
//            (path.Value?.Contains("/invoice/", StringComparison.OrdinalIgnoreCase) == true);
//        var reserving = HttpMethods.IsPost(ctx.Request.Method) &&
//            (path.Equals(new PathString("/api/bookings")) || path.Equals(new PathString("/api/dining/reservations")));
//        var bucket = sensitive ? "invoice:" : reserving ? "reserve:" : "general:";
//        return RateLimitPartition.GetFixedWindowLimiter(bucket + address, _ =>
//            new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = sensitive ? 20 : reserving ? 12 : 600,
//                Window = TimeSpan.FromMinutes(1),
//                QueueLimit = 0,
//                AutoReplenishment = true
//            });
//    });

//    /* Sign-in, registration, forgot-password and reset-password.
//       Ten a minute per address: a person mistyping a password stays well
//       under it, a credential-stuffing script does not. */
//    options.AddPolicy("auth", httpContext =>
//        RateLimitPartition.GetFixedWindowLimiter(
//            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
//            factory: _ => new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = 10,
//                Window = TimeSpan.FromMinutes(1),
//                QueueLimit = 0
//            }));

//    /* The contact form.
//       An open endpoint that writes a row on every call is a flooding target,
//       and the desk's own screen is what fills up. Five an hour is generous
//       for a person and useless to a script. */
//    options.AddPolicy("contact", httpContext =>
//        RateLimitPartition.GetFixedWindowLimiter(
//            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
//            factory: _ => new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = 5,
//                Window = TimeSpan.FromHours(1),
//                QueueLimit = 0
//            }));

//    options.AddPolicy("inquiry-code", context =>
//        RateLimitPartition.GetFixedWindowLimiter(
//            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
//            _ => new FixedWindowRateLimiterOptions
//            {
//                PermitLimit = 12,
//                Window = TimeSpan.FromMinutes(10),
//                QueueLimit = 0
//            }));

//    // Keep throttling responses readable for all three policies.
//    options.OnRejected = async (context, token) =>
//    {
//        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;

//        var isContact = context.HttpContext.Request.Path
//            .StartsWithSegments("/api/contact", StringComparison.OrdinalIgnoreCase);

//        await context.HttpContext.Response.WriteAsJsonAsync(
//            new
//            {
//                message = isContact
//                    ? "You have sent several messages already. Please wait a little before " +
//                      "sending another, or telephone the resort directly."
//                    : "Too many attempts. Please wait before trying again."
//            },
//            cancellationToken: token);
//    };
//});

//builder.Services.AddSingleton<BrowserSession>();
//builder.Services.AddAuthentication(BrowserSession.Scheme)
//    .AddScheme<AuthenticationSchemeOptions, BrowserSessionHandler>(BrowserSession.Scheme, _ => { });
//builder.Services.AddAuthorization(options =>
//{
//    options.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();
//});
//builder.Services.AddCors(options => options.AddPolicy("Aviora", policy => policy
//    .WithOrigins(origin).WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD")
//    .WithHeaders("Content-Type", "Accept", "X-Aviora-Client", "X-Aviora-View", "Cache-Control", "Pragma")
//    .AllowCredentials()));
//builder.Services.AddControllers()
//    .ConfigureApiBehaviorOptions(options =>
//    {
//        // Do not echo malformed payload values, converter details or internal model names.
//        options.InvalidModelStateResponseFactory = _ =>
//            new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(new { message = "Please check the submitted fields." });
//    });
//builder.Services.AddEndpointsApiExplorer();
//if (dev) builder.Services.AddSwaggerGen();

//var app = builder.Build();
//foreach (var folder in new[] { "gallery", "villas", "dining", "experiences" })
//    Directory.CreateDirectory(Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads", folder));

//if (!string.IsNullOrWhiteSpace(proxy)) app.UseForwardedHeaders();
//app.UseMiddleware<ApiExceptionMiddleware>();
//if (!dev) app.UseHsts();
//app.Use(async (context, next) =>
//{
//    var req = context.Request;
//    var res = context.Response;
//    res.Headers["X-Content-Type-Options"] = "nosniff";
//    res.Headers["Referrer-Policy"] = "no-referrer";
//    res.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
//    if (req.Path.StartsWithSegments("/api"))
//    {
//        res.OnStarting(() =>
//        {
//            res.Headers["Cache-Control"] = "private, no-store";
//            res.Headers["Pragma"] = "no-cache";
//            res.Headers["X-Frame-Options"] = "DENY";
//            res.Headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";
//            return Task.CompletedTask;
//        });
//    }
//    if (!dev && !string.Equals(req.Host.Value, site.Authority, StringComparison.OrdinalIgnoreCase))
//    {
//        res.StatusCode = StatusCodes.Status400BadRequest;
//        return;
//    }
//    if (!req.IsHttps)
//    {
//        res.StatusCode = StatusCodes.Status400BadRequest;
//        return;
//    }
//    await next();
//});
//if (dev)
//{
//    app.UseSwagger();
//    app.UseSwaggerUI();
//}
//// Serve only resort images from the display-media directory.
//var publicImages = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider(
//    new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
//    {
//        [".jpg"] = "image/jpeg",
//        [".jpeg"] = "image/jpeg",
//        [".png"] = "image/png",
//        [".webp"] = "image/webp",
//        [".avif"] = "image/avif"
//    });
//app.UseStaticFiles(new StaticFileOptions
//{
//    RequestPath = "/uploads",
//    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
//        Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads")),
//    ContentTypeProvider = publicImages,
//    OnPrepareResponse = item => item.Context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; sandbox"
//});
//app.UseRouting();
//app.UseCors("Aviora");
//app.Use(async (context, next) =>
//{
//    var request = context.Request;
//    if (request.Path.StartsWithSegments("/api"))
//    {
//        var limit = request.ContentType?.StartsWith("multipart/form-data", StringComparison.OrdinalIgnoreCase) == true &&
//            request.Path.StartsWithSegments("/api/admin") ? 8 * 1024 * 1024 : 256 * 1024;
//        var bodyLimit = context.Features.Get<IHttpMaxRequestBodySizeFeature>();
//        if (bodyLimit is { IsReadOnly: false }) bodyLimit.MaxRequestBodySize = limit;
//        if (request.ContentLength > limit) { context.Response.StatusCode = 413; return; }
//        if (request.Headers["Sec-Fetch-Site"].ToString() == "cross-site" && !dev)
//        { context.Response.StatusCode = 403; return; }
//    }
//    // Exact browser origin and a custom request header are required even on login/logout.
//    // CORS handles preflight above. Protect all controller writes including multipart forms.
//    if (!HttpMethods.IsGet(request.Method) && !HttpMethods.IsHead(request.Method)
//        && !HttpMethods.IsOptions(request.Method))
//    {
//        if (request.Headers["Origin"].ToString() != origin ||
//            request.Headers["X-Aviora-Client"].ToString() != "web")
//        {
//            context.Response.StatusCode = StatusCodes.Status403Forbidden;
//            await context.Response.WriteAsJsonAsync(new { message = "Untrusted request origin or missing client header." });
//            return;
//        }
//    }
//    await next();
//});
//app.UseRateLimiter();
//app.UseAuthentication();
//app.UseAuthorization();
//app.Use(async (context, next) =>
//{
//    // Authorize first. The non-secret view label only detects other tabs switching the cookie.
//    var req = context.Request;
//    var endpoint = context.GetEndpoint();
//    if (endpoint != null && req.Path.StartsWithSegments("/api"))
//    {
//        var write = !HttpMethods.IsGet(req.Method) && !HttpMethods.IsHead(req.Method)
//                    && !HttpMethods.IsOptions(req.Method);
//        var restricted = endpoint.Metadata.GetMetadata<IAllowAnonymous>() is null;
//        // Fail closed if someone later makes a new action anonymous or forgets
//        // the role attribute on a staff endpoint.
//        var action = endpoint.Metadata.GetMetadata<ControllerActionDescriptor>();
//        var key = action is null ? "" : action.ControllerName + "." + action.ActionName;
//        bool publicAction = key is
//            "Auth.Session" or "Auth.RequestSignupCode" or "Auth.Register" or "Auth.Login" or "Auth.GoogleSignIn" or "Auth.GoogleConfig" or
//            "Auth.ForgotPassword" or "Auth.ResetPassword" or "Auth.Logout" or
//            "Availability.Check" or "Availability.Calendar" or "Bookings.Quote" or
//            "Contact.Create" or "Contact.RequestCode" or "Contact.Verify" or
//            "Dining.GetVenues" or "Dining.GetVenue" or "Dining.GetAvailability" or
//            "Gallery.GetImages" or "Pricing.GetRatePlans" or "Pricing.GetAddons" or
//            "Pricing.GetTaxes" or "Pricing.ValidatePromo" or "Reviews.GetReviews" or
//            "Villas.GetVillas" or "Villas.GetVilla" or "Villas.GetCategories" or "Villas.GetAmenities";
//        var staff = req.Path.StartsWithSegments("/api/admin") ||
//            action?.ControllerName.StartsWith("Admin", StringComparison.Ordinal) == true ||
//            key == "Reviews.DeleteReview";
//        if ((!restricted && !publicAction) ||
//            (staff && !BrowserSession.IsStaff(context.User)))
//        {
//            context.Response.StatusCode = context.User.Identity?.IsAuthenticated == true ? 403 : 401;
//            return;
//        }
//        var clientView = req.Headers["X-Aviora-View"].ToString();
//        var activeView = context.User.FindFirst("viewId")?.Value ?? "";
//        var expiredLogout = activeView.Length == 0 && HttpMethods.IsPost(req.Method)
//            && req.Path.Equals(new PathString("/api/auth/logout"));
//        if ((restricted || write) && !expiredLogout &&
//            !string.Equals(activeView, clientView, StringComparison.Ordinal))
//        {
//            context.Response.StatusCode = StatusCodes.Status409Conflict;
//            await context.Response.WriteAsJsonAsync(new
//            {
//                code = "SESSION_CHANGED",
//                message = "Your session has changed. Reload before continuing."
//            });
//            return;
//        }
//    }
//    await next();
//});
//app.MapControllers();
//app.Run();



using System.Net;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Data.SqlClient;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using AvioraResort.Data;
using AvioraResort.Middleware;
using AvioraResort.Repositories;
using AvioraResort.Security;
using AvioraResort.Services;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
var dev = builder.Environment.IsDevelopment();
var connectionString = config.GetConnectionString("AvioraDB");
if (string.IsNullOrWhiteSpace(connectionString))
    throw new InvalidOperationException("Set ConnectionStrings__AvioraDB in the server secret store.");
var origin = (config["Security:FrontendOrigin"] ?? "").Trim().TrimEnd('/');
if (dev && origin.Length == 0) origin = "http://localhost:5173";
if (!Uri.TryCreate(origin, UriKind.Absolute, out var site)
    || !string.Equals(site.GetLeftPart(UriPartial.Authority), origin, StringComparison.Ordinal)
    || !string.IsNullOrEmpty(site.UserInfo)
    || (site.Scheme != "https" && !(dev && site.Scheme == "http" && site.IsLoopback))
    || (!dev && site.IsLoopback))
    throw new InvalidOperationException("Set Security__FrontendOrigin to the exact public HTTPS origin without a path.");
config["Security:ResetUrlBase"] = origin + "/reset-password";
config["Invoice:FrontendBaseUrl"] = origin + "/";
var hosts = (config["AllowedHosts"] ?? "").Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
if (!dev && (!hosts.Contains(site.Host, StringComparer.OrdinalIgnoreCase) || hosts.Any(h => h.Contains('*'))))
    throw new InvalidOperationException("Set AllowedHosts to the API host name without a port.");
var proxy = config["Security:TrustedProxy"];
if (!string.IsNullOrWhiteSpace(proxy))
{
    if (!IPAddress.TryParse(proxy, out var address))
        throw new InvalidOperationException("Security__TrustedProxy must be a single trusted proxy IP.");
    builder.Services.Configure<ForwardedHeadersOptions>(options =>
    {
        options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
        options.ForwardLimit = 1;
        // Keep the explicit trusted proxy as the only forwarding source.
#if NET10_0_OR_GREATER
        options.KnownIPNetworks.Clear();
#else
        options.KnownNetworks.Clear();
#endif
        options.KnownProxies.Clear();
        options.KnownProxies.Add(address);
    });
}
if (!dev)
{
    var dbSettings = new SqlConnectionStringBuilder(connectionString);
    if (dbSettings.TrustServerCertificate || dbSettings.Encrypt == SqlConnectionEncryptOption.Optional ||
        dbSettings.PersistSecurityInfo || string.IsNullOrWhiteSpace(dbSettings.InitialCatalog))
        throw new InvalidOperationException("Configure the SQL database, encryption and certificate validation.");
    if (!config.GetValue<bool>("Email:Enabled") || string.IsNullOrWhiteSpace(config["Email:Host"]) ||
        string.IsNullOrWhiteSpace(config["Email:FromAddress"]) ||
        (!config.GetValue<bool>("Email:UseStartTls") && config.GetValue<int>("Email:Port") != 465) ||
        (!string.IsNullOrEmpty(config["Email:Username"]) && string.IsNullOrWhiteSpace(config["Email:Password"])))
        throw new InvalidOperationException("Configure secure SMTP delivery before production startup.");
}
if (config.GetValue<int>("Security:ResetTokenMinutes") is < 1 or > 60)
    throw new InvalidOperationException("Reset link lifetime must be 1 to 60 minutes.");
builder.WebHost.ConfigureKestrel(k =>
{
    k.AddServerHeader = false;
    k.Limits.MaxRequestBodySize = 8 * 1024 * 1024;
});
builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton(sp => new SqlHelper(connectionString, sp.GetRequiredService<IHttpContextAccessor>()));

builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();

builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();

builder.Services.AddScoped<IVillaRepository, VillaRepository>();
builder.Services.AddScoped<IVillaService, VillaService>();

builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
builder.Services.AddScoped<IReviewService, ReviewService>();

builder.Services.AddScoped<IPricingRepository, PricingRepository>();
builder.Services.AddScoped<IPricingService, PricingService>();

builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
builder.Services.AddScoped<IInventoryService, InventoryService>();

builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<IBookingService, BookingService>();

builder.Services.AddScoped<IDiningRepository, DiningRepository>();
builder.Services.AddScoped<IDiningService, DiningService>();

builder.Services.AddScoped<IGalleryRepository, GalleryRepository>();
builder.Services.AddScoped<IGalleryService, GalleryService>();

builder.Services.AddScoped<IInquiryRepository, InquiryRepository>();
builder.Services.AddScoped<IInquiryService, InquiryService>();

builder.Services.AddScoped<IGoogleAuthService, GoogleAuthService>();

builder.Services.AddSingleton<IMediaService, MediaService>();
builder.Services.AddSingleton<IEmailSender, SmtpEmailSender>();

builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("Email"));
builder.Services.Configure<ResortSettings>(builder.Configuration.GetSection("Resort"));
builder.Services.Configure<SecuritySettings>(builder.Configuration.GetSection("Security"));
builder.Services.Configure<GoogleAuthSettings>(builder.Configuration.GetSection("GoogleAuth"));

builder.Services.AddRateLimiter(options =>
{
    // Applied before the session database lookup. Forwarded addresses are trusted only
    // when the configured single reverse proxy makes the connection.
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
    {
        var address = ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var path = ctx.Request.Path;
        var sensitive = path.StartsWithSegments("/api/admin/settlements") &&
            (path.Value?.Contains("/invoice/", StringComparison.OrdinalIgnoreCase) == true);
        var reserving = HttpMethods.IsPost(ctx.Request.Method) &&
            (path.Equals(new PathString("/api/bookings")) || path.Equals(new PathString("/api/dining/reservations")));
        var bucket = sensitive ? "invoice:" : reserving ? "reserve:" : "general:";
        return RateLimitPartition.GetFixedWindowLimiter(bucket + address, _ =>
            new FixedWindowRateLimiterOptions
            {
                PermitLimit = sensitive ? 20 : reserving ? 12 : 600,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });

    /* Sign-in, registration, forgot-password and reset-password.
       Ten a minute per address: a person mistyping a password stays well
       under it, a credential-stuffing script does not. */
    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    /* The contact form.
       An open endpoint that writes a row on every call is a flooding target,
       and the desk's own screen is what fills up. Five an hour is generous
       for a person and useless to a script. */
    options.AddPolicy("contact", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromHours(1),
                QueueLimit = 0
            }));

    options.AddPolicy("inquiry-code", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 12,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0
            }));

    // Keep throttling responses readable for all three policies.
    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;

        var isContact = context.HttpContext.Request.Path
            .StartsWithSegments("/api/contact", StringComparison.OrdinalIgnoreCase);

        await context.HttpContext.Response.WriteAsJsonAsync(
            new
            {
                message = isContact
                    ? "You have sent several messages already. Please wait a little before " +
                      "sending another, or telephone the resort directly."
                    : "Too many attempts. Please wait before trying again."
            },
            cancellationToken: token);
    };
});

builder.Services.AddSingleton<BrowserSession>();
builder.Services.AddAuthentication(BrowserSession.Scheme)
    .AddScheme<AuthenticationSchemeOptions, BrowserSessionHandler>(BrowserSession.Scheme, _ => { });
builder.Services.AddAuthorization(options =>
{
    options.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();
});
builder.Services.AddCors(options => options.AddPolicy("Aviora", policy => policy
    .WithOrigins(origin).WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD")
    .WithHeaders("Content-Type", "Accept", "X-Aviora-Client", "X-Aviora-View", "Cache-Control", "Pragma")
    .AllowCredentials()));
builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        // Do not echo malformed payload values, converter details or internal model names.
        options.InvalidModelStateResponseFactory = _ =>
            new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(new { message = "Please check the submitted fields." });
    });
builder.Services.AddEndpointsApiExplorer();
if (dev) builder.Services.AddSwaggerGen();

var app = builder.Build();
foreach (var folder in new[] { "gallery", "villas", "dining", "experiences" })
    Directory.CreateDirectory(Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads", folder));

if (!string.IsNullOrWhiteSpace(proxy)) app.UseForwardedHeaders();
app.UseMiddleware<ApiExceptionMiddleware>();
if (!dev) app.UseHsts();
app.Use(async (context, next) =>
{
    var req = context.Request;
    var res = context.Response;
    res.Headers["X-Content-Type-Options"] = "nosniff";
    res.Headers["Referrer-Policy"] = "no-referrer";
    res.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    if (req.Path.StartsWithSegments("/api"))
    {
        res.OnStarting(() =>
        {
            res.Headers["Cache-Control"] = "private, no-store";
            res.Headers["Pragma"] = "no-cache";
            res.Headers["X-Frame-Options"] = "DENY";
            res.Headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";
            return Task.CompletedTask;
        });
    }
    if (!dev && !string.Equals(req.Host.Value, site.Authority, StringComparison.OrdinalIgnoreCase))
    {
        res.StatusCode = StatusCodes.Status400BadRequest;
        return;
    }
    if (!req.IsHttps)
    {
        res.StatusCode = StatusCodes.Status400BadRequest;
        return;
    }
    await next();
});
if (dev)
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
// Serve only resort images from the display-media directory.
var publicImages = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider(
    new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp",
        [".avif"] = "image/avif"
    });
app.UseStaticFiles(new StaticFileOptions
{
    RequestPath = "/uploads",
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads")),
    ContentTypeProvider = publicImages,
    OnPrepareResponse = item => item.Context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; sandbox"
});
app.UseRouting();
app.UseCors("Aviora");
app.Use(async (context, next) =>
{
    var request = context.Request;
    if (request.Path.StartsWithSegments("/api"))
    {
        var limit = request.ContentType?.StartsWith("multipart/form-data", StringComparison.OrdinalIgnoreCase) == true &&
            request.Path.StartsWithSegments("/api/admin") ? 8 * 1024 * 1024 : 256 * 1024;
        var bodyLimit = context.Features.Get<IHttpMaxRequestBodySizeFeature>();
        if (bodyLimit is { IsReadOnly: false }) bodyLimit.MaxRequestBodySize = limit;
        if (request.ContentLength > limit) { context.Response.StatusCode = 413; return; }
        if (request.Headers["Sec-Fetch-Site"].ToString() == "cross-site" && !dev)
        { context.Response.StatusCode = 403; return; }
    }
    // Exact browser origin and a custom request header are required even on login/logout.
    // CORS handles preflight above. Protect all controller writes including multipart forms.
    if (!HttpMethods.IsGet(request.Method) && !HttpMethods.IsHead(request.Method)
        && !HttpMethods.IsOptions(request.Method))
    {
        if (request.Headers["Origin"].ToString() != origin ||
            request.Headers["X-Aviora-Client"].ToString() != "web")
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new { message = "Untrusted request origin or missing client header." });
            return;
        }
    }
    await next();
});
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    // Authorize first. The non-secret view label only detects other tabs switching the cookie.
    var req = context.Request;
    var endpoint = context.GetEndpoint();
    if (endpoint != null && req.Path.StartsWithSegments("/api"))
    {
        var write = !HttpMethods.IsGet(req.Method) && !HttpMethods.IsHead(req.Method)
                    && !HttpMethods.IsOptions(req.Method);
        var restricted = endpoint.Metadata.GetMetadata<IAllowAnonymous>() is null;
        // Fail closed if someone later makes a new action anonymous or forgets
        // the role attribute on a staff endpoint.
        var action = endpoint.Metadata.GetMetadata<ControllerActionDescriptor>();
        var key = action is null ? "" : action.ControllerName + "." + action.ActionName;
        bool publicAction = key is
            "Auth.Session" or "Auth.RequestSignupCode" or "Auth.Register" or "Auth.Login" or "Auth.GoogleSignIn" or "Auth.GoogleConfig" or
            "Auth.ForgotPassword" or "Auth.ResetPassword" or "Auth.Logout" or
            "Availability.Check" or "Availability.Calendar" or "Bookings.Quote" or
            "Contact.Create" or "Contact.RequestCode" or "Contact.Verify" or
            "Dining.GetVenues" or "Dining.GetVenue" or "Dining.GetAvailability" or "Dining.GetMenuDay" or
            "Gallery.GetImages" or "Pricing.GetRatePlans" or "Pricing.GetAddons" or
            "Pricing.GetTaxes" or "Pricing.ValidatePromo" or "Reviews.GetReviews" or
            "Villas.GetVillas" or "Villas.GetVilla" or "Villas.GetCategories" or "Villas.GetAmenities";
        var staff = req.Path.StartsWithSegments("/api/admin") ||
            action?.ControllerName.StartsWith("Admin", StringComparison.Ordinal) == true ||
            key == "Reviews.DeleteReview";
        if ((!restricted && !publicAction) ||
            (staff && !BrowserSession.IsStaff(context.User)))
        {
            context.Response.StatusCode = context.User.Identity?.IsAuthenticated == true ? 403 : 401;
            return;
        }
        var clientView = req.Headers["X-Aviora-View"].ToString();
        var activeView = context.User.FindFirst("viewId")?.Value ?? "";
        var expiredLogout = activeView.Length == 0 && HttpMethods.IsPost(req.Method)
            && req.Path.Equals(new PathString("/api/auth/logout"));
        if ((restricted || write) && !expiredLogout &&
            !string.Equals(activeView, clientView, StringComparison.Ordinal))
        {
            context.Response.StatusCode = StatusCodes.Status409Conflict;
            await context.Response.WriteAsJsonAsync(new
            {
                code = "SESSION_CHANGED",
                message = "Your session has changed. Reload before continuing."
            });
            return;
        }
    }
    await next();
});
app.MapControllers();
app.Run();
