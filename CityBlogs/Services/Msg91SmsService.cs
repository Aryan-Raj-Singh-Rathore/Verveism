using System.Text;
using System.Text.Json;

namespace CityBlogs.Services
{
    public class Msg91SmsService : ISmsService
    {
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;

        public Msg91SmsService(IConfiguration configuration, HttpClient httpClient)
        {
            _configuration = configuration;
            _httpClient = httpClient;
        }

        public async Task SendSmsAsync(string phoneNumber, string message)
        {
            try
            {
                var msg91Settings = _configuration.GetSection("Msg91Settings");
                var authKey = msg91Settings["AuthKey"];
                var senderId = msg91Settings["SenderId"];
                var templateId = msg91Settings["TemplateId"];
                
                // Clean phone number (remove + and spaces)
                var cleanPhoneNumber = phoneNumber.Replace("+", "").Replace(" ", "").Replace("-", "");
                
                // Extract OTP from message (assuming format "Your CityBlogs verification OTP is: 123456...")
                var otp = ExtractOtpFromMessage(message);

                // MSG91 API endpoint
                var url = $"https://control.msg91.com/api/v5/flow/";

                // Build request payload for MSG91 Flow API
                var payload = new
                {
                    template_id = templateId,
                    short_url = "0",
                    recipients = new[]
                    {
                        new
                        {
                            mobiles = cleanPhoneNumber,
                            var1 = otp  // OTP variable for template
                        }
                    }
                };

                var jsonPayload = JsonSerializer.Serialize(payload);
                var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                // Add auth key to header
                _httpClient.DefaultRequestHeaders.Clear();
                _httpClient.DefaultRequestHeaders.Add("authkey", authKey);

                var response = await _httpClient.PostAsync(url, content);
                var responseContent = await response.Content.ReadAsStringAsync();

                if (response.IsSuccessStatusCode)
                {
                    Console.WriteLine($"✅ SMS sent successfully via MSG91 to {phoneNumber}");
                    Console.WriteLine($"Response: {responseContent}");
                }
                else
                {
                    Console.WriteLine($"⚠️ MSG91 API returned error: {response.StatusCode}");
                    Console.WriteLine($"Response: {responseContent}");
                    // Fall back to console logging
                    Console.WriteLine($"[FALLBACK] SMS to {phoneNumber}: {message}");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Failed to send SMS via MSG91: {ex.Message}");
                // Fall back to console logging for development
                Console.WriteLine($"[FALLBACK] SMS to {phoneNumber}: {message}");
            }
        }

        private string ExtractOtpFromMessage(string message)
        {
            // Try to extract 6-digit OTP from message
            var match = System.Text.RegularExpressions.Regex.Match(message, @"\b\d{6}\b");
            return match.Success ? match.Value : "123456"; // Default fallback
        }
    }
}
