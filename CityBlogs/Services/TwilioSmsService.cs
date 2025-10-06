using Twilio;
using Twilio.Rest.Api.V2010.Account;
using Twilio.Types;

namespace CityBlogs.Services
{
    public class TwilioSmsService : ISmsService
    {
        private readonly IConfiguration _configuration;

        public TwilioSmsService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendSmsAsync(string phoneNumber, string message)
        {
            try
            {
                var twilioSettings = _configuration.GetSection("TwilioSettings");
                var accountSid = twilioSettings["AccountSid"];
                var authToken = twilioSettings["AuthToken"];
                var fromPhoneNumber = twilioSettings["PhoneNumber"];

                TwilioClient.Init(accountSid, authToken);

                var messageResource = await MessageResource.CreateAsync(
                    body: message,
                    from: new PhoneNumber(fromPhoneNumber),
                    to: new PhoneNumber(phoneNumber)
                );

                Console.WriteLine($"✅ SMS sent successfully to {phoneNumber}. SID: {messageResource.Sid}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Failed to send SMS: {ex.Message}");
                // Fall back to console logging for development
                Console.WriteLine($"[FALLBACK] SMS to {phoneNumber}: {message}");
            }
        }
    }
}
