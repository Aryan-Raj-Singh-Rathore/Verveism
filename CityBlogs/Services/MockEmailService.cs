using MailKit.Net.Smtp;
using MimeKit;
using Microsoft.Extensions.Configuration;

namespace CityBlogs.Services
{
    public class MockEmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public MockEmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmailAsync(string to, string subject, string body)
        {
            try
            {
                var emailSettings = _configuration.GetSection("EmailSettings");
                var smtpServer = emailSettings["SmtpServer"];
                var smtpPortString = emailSettings["SmtpPort"];
                if (string.IsNullOrEmpty(smtpPortString) || !int.TryParse(smtpPortString, out var smtpPort))
                {
                    Console.WriteLine("Invalid SMTP port configuration, using default port 587");
                    smtpPort = 587;
                }
                var senderEmail = emailSettings["SenderEmail"];
                var senderName = emailSettings["SenderName"];
                var username = emailSettings["Username"];
                var password = emailSettings["Password"];

                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(senderName, senderEmail));
                message.To.Add(new MailboxAddress(to, to));
                message.Subject = subject;

                var builder = new BodyBuilder
                {
                    HtmlBody = $@"
                        <html>
                        <body style='font-family: Arial, sans-serif; padding: 20px;'>
                            <h2 style='color: #6366f1;'>CityBlogs Authentication</h2>
                            <p>{body}</p>
                            <p style='color: #666; font-size: 12px; margin-top: 20px;'>
                                This OTP will expire in 10 minutes.
                            </p>
                        </body>
                        </html>
                    "
                };

                message.Body = builder.ToMessageBody();

                using var client = new SmtpClient();
                await client.ConnectAsync(smtpServer, smtpPort, MailKit.Security.SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(username, password);
                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                Console.WriteLine($"✅ Email sent successfully to {to}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Failed to send email: {ex.Message}");
                // Fall back to console logging for development
                Console.WriteLine($"[FALLBACK] Email to {to}: {subject} - {body}");
            }
        }
    }
}
