using System.Text.RegularExpressions;

namespace AvioraResort.Security;

internal static class ReceiptPolicy
{
    internal static bool ValidReceipt(string? receipt) => receipt is not null &&
        Regex.IsMatch(receipt, @"\A(?![0-9]{13,19}\z)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}\z") &&
        !(Regex.IsMatch(receipt, @"\A[0-9._/\-]+\z") && Regex.Replace(receipt, @"[^0-9]", "").Length is >= 13 and <= 19);
}
