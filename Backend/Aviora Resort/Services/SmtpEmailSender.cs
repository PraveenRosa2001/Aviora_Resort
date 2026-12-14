using System.Diagnostics;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

namespace AvioraResort.Services;

public class SmtpEmailSender : IEmailSender
{
    private readonly EmailSettings _settings;
    private readonly ILogger<SmtpEmailSender> _logger;

    public SmtpEmailSender(IOptions<EmailSettings> settings, ILogger<SmtpEmailSender> logger)
    {
        _settings = settings.Value;
        _logger = logger;
    }

    public bool IsConfigured => _settings.IsConfigured;

    public Task<EmailResult> SendAsync(string toAddress, string toName, string subject,
        string htmlBody, string plainTextBody, string? replyTo = null,
        CancellationToken cancellationToken = default) =>
        SendCoreAsync(toAddress, toName, subject, htmlBody, plainTextBody, replyTo, null, null, cancellationToken);

    public Task<EmailResult> SendWithPdfAsync(string toAddress, string toName, string subject,
        string htmlBody, string plainTextBody, byte[] pdf, string filename,
        CancellationToken cancellationToken = default) =>
        SendCoreAsync(toAddress, toName, subject, htmlBody, plainTextBody, null, pdf, filename, cancellationToken);

    private bool IsGmail => string.Equals(_settings.Host?.Trim(), "smtp.gmail.com", StringComparison.OrdinalIgnoreCase);
    private string Password => IsGmail
        ? string.Concat((_settings.Password ?? "").Where(c => !char.IsWhiteSpace(c)))
        : _settings.Password ?? "";

    private string? ConfigurationError()
    {
        if (!IsConfigured) return "[SMTP_CONFIG] Email is disabled or the SMTP host/sender is missing.";
        if (_settings.Port is < 1 or > 65535) return "[SMTP_PORT] The configured SMTP port is invalid.";
        if (!MailboxAddress.TryParse(_settings.FromAddress.Trim(), out _)) return "[SMTP_FROM] The configured sender address is invalid.";
        if (IsGmail && (string.IsNullOrWhiteSpace(_settings.Username) || _settings.Port is not (465 or 587)))
            return "[SMTP_CONFIG] Gmail requires an SMTP username and port 587 (STARTTLS) or 465 (TLS).";
        if (!string.IsNullOrWhiteSpace(_settings.Username) && string.IsNullOrEmpty(Password))
            return "[SMTP_PASSWORD] Email:Password is missing. Configure it securely and restart the backend.";
        return null;
    }

    private SecureSocketOptions SocketOptions => _settings.Port == 465
        ? SecureSocketOptions.SslOnConnect
        : (_settings.UseStartTls || !string.IsNullOrWhiteSpace(_settings.Username) || IsGmail)
            ? SecureSocketOptions.StartTls
            : SecureSocketOptions.Auto;

    private async Task ConnectAsync(SmtpClient client, CancellationToken token) =>
        await client.ConnectAsync(_settings.Host.Trim(), _settings.Port, SocketOptions, token);

    private async Task AuthenticateAsync(SmtpClient client, CancellationToken token)
    {
        if (!string.IsNullOrWhiteSpace(_settings.Username))
            await client.AuthenticateAsync(_settings.Username.Trim(), Password, token);
    }

    private async Task DisconnectSafelyAsync(SmtpClient client)
    {
        try
        {
            if (client.IsConnected)
            {
                using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(3));
                await client.DisconnectAsync(true, timeout.Token);
            }
        }
        catch (Exception) { _logger.LogWarning("SMTP disconnect did not complete cleanly."); }
    }

    private EmailResult Failure(string stage, Exception ex)
    {
        if (ex is SmtpCommandException command)
        {
            var code = (int)command.StatusCode;
            _logger.LogWarning("SMTP rejected {Stage}, status {Code}, category {Category}.", stage, code, command.ErrorCode);
            return EmailResult.Failure($"[{stage}] Mail server rejected the SMTP command (status {code}, {command.ErrorCode})." +
                (stage == "SMTP_AUTH" ? " Verify the SMTP username and app password." : " Verify delivery before retrying."));
        }
        if (ex is AuthenticationException)
        {
            _logger.LogWarning("SMTP authentication failed at {Stage}.", stage);
            return EmailResult.Failure("[SMTP_AUTH] SMTP authentication failed. Verify the username and valid app password.");
        }
        _logger.LogWarning("SMTP failed at {Stage} ({ExceptionType}).", stage, ex.GetType().Name);
        if (ex is OperationCanceledException or TimeoutException)
            return EmailResult.Failure($"[{stage}] The SMTP operation timed out or was cancelled." +
                (stage == "SMTP_SEND" ? " Acceptance is uncertain; verify delivery before retrying." : " No message was submitted at this stage."));
        return EmailResult.Failure(stage switch
        {
            "SMTP_CONNECT" => "[SMTP_CONNECT] Cannot connect securely to the SMTP server. Check host, port, firewall and TLS certificate trust.",
            "SMTP_AUTH" => "[SMTP_AUTH] SMTP authentication could not complete. Check the configured credentials and mail server logs.",
            "SMTP_SEND" => "[SMTP_SEND] SMTP submission failed or acceptance could not be confirmed. Verify delivery before retrying.",
            _ => "[SMTP_MESSAGE] The email or PDF attachment could not be prepared. Check the sender configuration and attachment."
        });
    }

    public async Task<EmailResult> ProbeAsync(CancellationToken cancellationToken = default)
    {
        var error = ConfigurationError();
        if (error is not null) return EmailResult.Failure(error);
        var stage = "SMTP_CONNECT";
        using var client = new SmtpClient { Timeout = 25000 };
        try
        {
            await ConnectAsync(client, cancellationToken);
            stage = "SMTP_AUTH";
            await AuthenticateAsync(client, cancellationToken);
            await DisconnectSafelyAsync(client);
            return EmailResult.Success();
        }
        catch (Exception ex) { return Failure(stage, ex); }
    }

    private async Task<EmailResult> SendCoreAsync(string toAddress, string toName, string subject,
        string htmlBody, string plainTextBody, string? replyTo, byte[]? pdf, string? filename,
        CancellationToken cancellationToken)
    {
        var error = ConfigurationError();
        if (error is not null) return EmailResult.Failure(error);
        var stage = "SMTP_MESSAGE";
        using var client = new SmtpClient { Timeout = 25000 };
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(_settings.FromName, _settings.FromAddress.Trim()));
            message.To.Add(new MailboxAddress(toName, toAddress.Trim()));
            message.Subject = subject;
            var replyAddress = !string.IsNullOrWhiteSpace(replyTo) ? replyTo :
                !string.IsNullOrWhiteSpace(_settings.ReplyTo) ? _settings.ReplyTo : _settings.FromAddress;
            message.ReplyTo.Add(MailboxAddress.Parse(replyAddress.Trim()));
            var body = new BodyBuilder { TextBody = plainTextBody, HtmlBody = htmlBody };
            if (pdf is not null)
            {
                if (pdf.Length is < 100 or > 5000000 || string.IsNullOrWhiteSpace(filename) ||
                    !pdf.AsSpan(0, 5).SequenceEqual("%PDF-"u8))
                    return EmailResult.Failure("[PDF_ATTACHMENT] Invalid PDF attachment or attachment exceeds the 5 MB limit.");
                body.Attachments.Add(filename, pdf, new ContentType("application", "pdf"));
            }
            message.Body = body.ToMessageBody();
            stage = "SMTP_CONNECT";
            await ConnectAsync(client, cancellationToken);
            stage = "SMTP_AUTH";
            await AuthenticateAsync(client, cancellationToken);
            stage = "SMTP_SEND";
            if (pdf is not null)
            {
                client.Timeout = 600_000;
                var progress = new AttachmentTransferProgress(_logger);
                var timer = Stopwatch.StartNew();
                _logger.LogInformation("SMTP authenticated. Submitting PDF attachment ({PdfBytes} bytes).", pdf.Length);
                try
                {
                    await client.SendAsync(message, cancellationToken, progress);
                }
                catch (Exception)
                {
                    _logger.LogWarning("SMTP PDF submission stopped after {Seconds:F1} seconds; reported transfer {TransferredBytes}/{TotalBytes} bytes; cancellation requested: {Cancelled}.",
                        timer.Elapsed.TotalSeconds, progress.TransferredBytes, progress.TotalBytes, cancellationToken.IsCancellationRequested);
                    throw;
                }
            }
            else
            {
                await client.SendAsync(message, cancellationToken);
            }
            _logger.LogInformation("SMTP accepted the email{Attachment}.", pdf is null ? "" : " with PDF attachment");
            await DisconnectSafelyAsync(client);
            return EmailResult.Success();
        }
        catch (Exception ex) { return Failure(stage, ex); }
    }

    private sealed class AttachmentTransferProgress : MailKit.ITransferProgress
    {
        private readonly ILogger _logger;
        private long _lastLogged;
        private bool _started;
        public long TransferredBytes { get; private set; }
        public long? TotalBytes { get; private set; }

        public AttachmentTransferProgress(ILogger logger) => _logger = logger;

        public void Report(long bytesTransferred) => Update(bytesTransferred, null);
        public void Report(long bytesTransferred, long totalSize) => Update(bytesTransferred, totalSize);

        private void Update(long bytesTransferred, long? totalSize)
        {
            TransferredBytes = bytesTransferred;
            if (totalSize.HasValue && totalSize.Value >= 0) TotalBytes = totalSize;
            if (!_started || bytesTransferred - _lastLogged >= 262_144 ||
                (TotalBytes.HasValue && bytesTransferred >= TotalBytes.Value && bytesTransferred != _lastLogged))
            {
                _started = true;
                _lastLogged = bytesTransferred;
                _logger.LogInformation("SMTP attachment transfer: {TransferredBytes}/{TotalBytes} bytes reported. Transfer progress is not SMTP acceptance.", bytesTransferred, TotalBytes);
            }
        }
    }
}
