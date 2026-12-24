//using System.Data;
//using Microsoft.Data.SqlClient;

//namespace AvioraResort.Data;

///// <summary>
///// The only class in the project that opens a SqlConnection.
///// Every call runs a stored procedure. Registered as a singleton in Program.cs.
///// </summary>
//public class SqlHelper
//{
//    private readonly string _connectionString;

//    public SqlHelper(string connectionString) => _connectionString = connectionString;

//    private static SqlCommand BuildCommand(SqlConnection cn, string procedure,
//                                           Action<SqlParameterCollection>? parameters)
//    {
//        var cmd = new SqlCommand(procedure, cn) { CommandType = CommandType.StoredProcedure };
//        parameters?.Invoke(cmd.Parameters);
//        return cmd;
//    }

//    /// <summary>Returns the first row, or default(T) when nothing is found.</summary>
//    public async Task<T?> QuerySingleAsync<T>(string procedure,
//                                              Action<SqlParameterCollection>? parameters,
//                                              Func<SqlDataReader, T> map)
//    {
//        await using var cn = new SqlConnection(_connectionString);
//        await using var cmd = BuildCommand(cn, procedure, parameters);
//        await cn.OpenAsync();
//        await using var rd = await cmd.ExecuteReaderAsync(CommandBehavior.SingleRow);
//        return await rd.ReadAsync() ? map(rd) : default;
//    }

//    /// <summary>Returns every row of the first result set.</summary>
//    public async Task<List<T>> QueryListAsync<T>(string procedure,
//                                                 Action<SqlParameterCollection>? parameters,
//                                                 Func<SqlDataReader, T> map)
//    {
//        var list = new List<T>();
//        await using var cn = new SqlConnection(_connectionString);
//        await using var cmd = BuildCommand(cn, procedure, parameters);
//        await cn.OpenAsync();
//        await using var rd = await cmd.ExecuteReaderAsync();
//        while (await rd.ReadAsync()) list.Add(map(rd));
//        return list;
//    }

//    /// <summary>
//    /// ADDED FOR THE VILLAS MODULE.
//    ///
//    /// Hands the open reader to the caller so a procedure returning several
//    /// result sets can be consumed in one round trip. The caller walks them
//    /// with NextResultAsync. Used by usp_Villa_GetAll, which returns villas,
//    /// then their images, then their amenities.
//    ///
//    /// Without this, loading six villas with images and amenities would cost
//    /// thirteen round trips instead of one.
//    /// </summary>
//    public async Task<T> QueryMultipleAsync<T>(string procedure,
//                                               Action<SqlParameterCollection>? parameters,
//                                               Func<SqlDataReader, Task<T>> map)
//    {
//        await using var cn = new SqlConnection(_connectionString);
//        await using var cmd = BuildCommand(cn, procedure, parameters);
//        await cn.OpenAsync();
//        await using var rd = await cmd.ExecuteReaderAsync();
//        return await map(rd);
//    }

//    /// <summary>For procedures that SELECT one scalar value.</summary>
//    public async Task<T?> ExecuteScalarAsync<T>(string procedure,
//                                                Action<SqlParameterCollection>? parameters)
//    {
//        await using var cn = new SqlConnection(_connectionString);
//        await using var cmd = BuildCommand(cn, procedure, parameters);
//        await cn.OpenAsync();
//        var result = await cmd.ExecuteScalarAsync();
//        return result is null or DBNull
//            ? default
//            : (T)Convert.ChangeType(result, typeof(T));
//    }

//    public async Task<int> ExecuteNonQueryAsync(string procedure,
//                                                Action<SqlParameterCollection>? parameters)
//    {
//        await using var cn = new SqlConnection(_connectionString);
//        await using var cmd = BuildCommand(cn, procedure, parameters);
//        await cn.OpenAsync();
//        return await cmd.ExecuteNonQueryAsync();
//    }
//}


using AvioraResort.Security;
using System.Data;
using System.Globalization;
using System.Security.Claims;
using Microsoft.Data.SqlClient;

namespace AvioraResort.Data;

// One connection per operation. The helper holds no connection, user, or transaction across requests.
public sealed class SqlHelper
{
    private readonly string _connection;
    private readonly IHttpContextAccessor _http;
    public SqlHelper(string connectionString, IHttpContextAccessor http)
        => (_connection, _http) = (connectionString, http);

    // This capability is created only after atomic consumption of the inquiry email code.
    private static readonly object InquiryKey = new();
    internal static void PermitInquiry(HttpContext context, string reference, string email)
        => context.Items[InquiryKey] = (reference.Trim().ToUpperInvariant(), email.Trim().ToLowerInvariant());

    // Check the *bound* parameters, not route or browser-supplied role/owner fields.
    // Only named procedures are available to repositories. No text-query fallback.
    public static void Authorize(HttpContext ctx, string proc, SqlParameterCollection p)
    {
        var signedIn = ctx.User.Identity?.IsAuthenticated == true;
        var uid = signedIn && int.TryParse(ctx.User.FindFirstValue("uid"), out var id) ? id : 0;
        var admin = uid > 0 && BrowserSession.IsStaff(ctx.User) && ctx.Request.Path.StartsWithSegments("/api/admin");
        object? Value(string name) => p.Contains(name) ? p[name].Value : null;
        bool Own(string key) => uid > 0 && Value(key) is int actor && actor == uid;
        bool AnonymousOrOwn(string key) => Own(key) || (!signedIn && Value(key) is DBNull);
        bool AuthAction(params string[] names) => names.Any(name =>
            ctx.Request.Path.Equals(new PathString("/api/auth/" + name)));
        static void Require(bool allowed)
        {
            if (!allowed) throw new UnauthorizedAccessException();
        }

        if (proc.StartsWith("dbo.usp_Admin_", StringComparison.Ordinal))
        {
            // Review moderation is the only admin operation outside /api/admin.
            bool moderation = proc == "dbo.usp_Admin_Review_Delete" && uid > 0 &&
                BrowserSession.IsStaff(ctx.User) &&
                HttpMethods.IsDelete(ctx.Request.Method) && ctx.Request.Path.StartsWithSegments("/api/villas");
            Require(admin || moderation);
            foreach (var actor in new[] { "@AdminUserId", "@AuthorUserId", "@UploadedBy" })
                if (p.Contains(actor)) Require(Own(actor));
            return;
        }
        switch (proc)
        {
            case "dbo.usp_AvioraSignup_Code":
                Require((Value("@Verify") is true && AuthAction("register")) ||
                        (Value("@Verify") is false && AuthAction("signup-code")));
                return;
            case "dbo.usp_User_Register":
            case "dbo.usp_User_EmailExists":
                Require(AuthAction("register")); return;
            case "dbo.usp_User_GetByEmail":
                Require(AuthAction("login", "google")); return;
            case "dbo.usp_User_GetByGoogleSubject":
            case "dbo.usp_User_RegisterGoogle":
                Require(AuthAction("google")); return;
            case "dbo.usp_User_GetById":
                Require(Own("@UserId") || AuthAction("register", "google")); return;
            case "dbo.usp_User_LoginFailed":
            case "dbo.usp_User_LoginSucceeded":
            case "dbo.usp_LoginAudit_Insert":
                Require(AuthAction("login", "register", "google", "forgot-password", "reset-password")); return;
            case "dbo.usp_PasswordReset_Create":
                Require(AuthAction("forgot-password")); return;
            case "dbo.usp_PasswordReset_Consume":
                Require(AuthAction("reset-password")); return;
            case "dbo.usp_User_UpdatePassword":
                Require(Own("@UserId") && AuthAction("change-password"));
                return;
            case "dbo.usp_User_UpdateProfile":
            case "dbo.usp_Booking_GetByUser":
            case "dbo.usp_Booking_Create":
            case "dbo.usp_Dining_CreateReservation":
            case "dbo.usp_Dining_GetByUser":
            case "dbo.usp_Inquiry_GetByUser":
            case "dbo.usp_Review_Create":
            case "dbo.usp_Review_MarkHelpful":
                Require(Own("@UserId")); return;
            case "dbo.usp_Booking_GetByReference":
            case "dbo.usp_Booking_Cancel":
            case "dbo.usp_Dining_CancelReservation":
                if (Value("@IsAdmin") is true)
                {
                    Require(admin && p.Contains("@UserId"));
                    p["@UserId"].Value = uid; // Staff detail queries also need a verified actor in SQL.
                }
                else Require(Value("@IsAdmin") is false && Own("@UserId"));
                return;
            case "dbo.usp_Inquiry_Create":
                Require(AnonymousOrOwn("@UserId")); return;
            case "dbo.usp_Inquiry_GetByReference":
                Require(ctx.Items.TryGetValue(InquiryKey, out var value) &&
                    value is ValueTuple<string, string> proof &&
                    proof.Item1 == Value("@ReferenceId") as string && proof.Item2 == Value("@Email") as string);
                ctx.Items.Remove(InquiryKey);
                return;
            case "dbo.usp_Review_GetByVilla":
                Require(AnonymousOrOwn("@CurrentUserId")); return;
            case "dbo.usp_Gallery_GetImages":
            case "dbo.usp_Dining_GetVenues":
            case "dbo.usp_RatePlan_GetAll":
            case "dbo.usp_Addon_GetAll":
                Require(Value("@IncludeInactive") is false || admin); return;
            case "dbo.usp_Villa_GetAll":
            case "dbo.usp_Villa_GetByCode":
            case "dbo.usp_Villa_GetAmenities":
            case "dbo.usp_Villa_GetCategories":
            case "dbo.usp_Villa_CheckAvailability":
            case "dbo.usp_Villa_GetCalendar":
            case "dbo.usp_Booking_CalculateQuote":
            case "dbo.usp_Tax_GetComponents":
            case "dbo.usp_PromoCode_Validate":
            case "dbo.usp_Dining_GetAvailability":
                return;
            default:
                // No direct inventory mutations or Google account linking in this HTTP application.
                throw new UnauthorizedAccessException();
        }
    }

    private async Task<T> RunAsync<T>(string name, Action<SqlParameterCollection>? bind,
        Func<SqlCommand, Task<T>> operation)
    {
        var context = _http.HttpContext ?? throw new UnauthorizedAccessException();
        await using var db = new SqlConnection(_connection);
        await using var command = new SqlCommand(name, db)
        { CommandType = CommandType.StoredProcedure, CommandTimeout = 30 };
        bind?.Invoke(command.Parameters);
        Authorize(context, name, command.Parameters);
        if (name == "dbo.usp_User_UpdatePassword")
        {
            var digest = AvioraResort.Security.BrowserSession.Digest(context.Request)
                ?? throw new UnauthorizedAccessException();
            command.CommandText = "dbo.usp_Aviora_ChangePassword";
            command.Parameters.Add("@SessionHash", SqlDbType.Binary, 32).Value = digest;
        }
        await db.OpenAsync();
        return await operation(command);
    }

    public Task<int> ExecuteNonQueryAsync(string name, Action<SqlParameterCollection>? bind)
        => RunAsync(name, bind, cmd => cmd.ExecuteNonQueryAsync());

    public Task<T> ExecuteScalarAsync<T>(string name, Action<SqlParameterCollection>? bind)
        => RunAsync(name, bind, async cmd =>
        {
            var value = await cmd.ExecuteScalarAsync();
            if (value == null || value is DBNull) throw new DataException("Missing result.");
            return (T)Convert.ChangeType(value, typeof(T), CultureInfo.InvariantCulture);
        });

    public Task<T> QueryMultipleAsync<T>(string name, Action<SqlParameterCollection>? bind,
        Func<SqlDataReader, Task<T>> read) => RunAsync(name, bind, async cmd =>
        {
            await using var rows = await cmd.ExecuteReaderAsync();
            return await read(rows);
        });

    public Task<T?> QuerySingleAsync<T>(string name, Action<SqlParameterCollection>? bind,
        Func<SqlDataReader, T> map) => QueryMultipleAsync<T?>(name, bind, async rows =>
        {
            if (!await rows.ReadAsync()) return default;
            return map(rows);
        });

    public Task<List<T>> QueryListAsync<T>(string name, Action<SqlParameterCollection>? bind,
        Func<SqlDataReader, T> map) => QueryMultipleAsync(name, bind, async rows =>
        {
            var results = new List<T>();
            while (await rows.ReadAsync()) results.Add(map(rows));
            return results;
        });
}
