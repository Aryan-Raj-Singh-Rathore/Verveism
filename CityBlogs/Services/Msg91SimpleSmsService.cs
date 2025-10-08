using System.Web;

namespace CityBlogs.Services
{
    public class Msg91SimpleSmsService : ISmsService
    {
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;

        public Msg91SimpleSmsService(IConfiguration configuration, HttpClient httpClient)
        {
            _configuration = configuration;
            _httpClient = httpClient;
        }

        public async Task SendSmsAsync(string phoneNumber, string message)
        {
            Console.WriteLine($"🔔 [MSG91] SMS Service called with phone: {phoneNumber}");
            try
            {
                var msg91Settings = _configuration.GetSection("Msg91Settings");
                var authKey = msg91Settings["AuthKey"];
                var senderId = msg91Settings["SenderId"] ?? "CITBGS"; // Default sender ID
                var route = msg91Settings["Route"] ?? "4"; // Default route (Transactional)
                
                Console.WriteLine($"🔧 [MSG91] AuthKey: {(string.IsNullOrEmpty(authKey) ? "MISSING" : "Present")}");
                Console.WriteLine($"🔧 [MSG91] SenderId: {senderId}, Route: {route}");
                
                // Clean phone number (remove + and country code for Indian numbers)
                var cleanPhoneNumber = phoneNumber.Replace("+", "").Replace(" ", "").Replace("-", "");
                
                // For Indian numbers, remove +91
                if (cleanPhoneNumber.StartsWith("91") && cleanPhoneNumber.Length > 10)
                {
                    cleanPhoneNumber = cleanPhoneNumber.Substring(2);
                }

                // URL encode the message
                var encodedMessage = HttpUtility.UrlEncode(message);

                // MSG91 SMS API endpoint (legacy API - simpler to use)
                var url = $"https://api.msg91.com/api/sendhttp.php?" +
                         $"authkey={authKey}" +
                         $"&mobiles={cleanPhoneNumber}" +
                         $"&message={encodedMessage}" +
                         $"&sender={senderId}" +
                         $"&route={route}" +
                         $"&country=91" +
                         $"&DLT_TE_ID=1007161581745889653"; // Add DLT Template ID for compliance

                var response = await _httpClient.GetAsync(url);
                var responseContent = await response.Content.ReadAsStringAsync();

                Console.WriteLine($"📤 [MSG91] Request URL: {url.Replace(authKey, "***HIDDEN***")}");
                Console.WriteLine($"📱 [MSG91] Sending to: +91{cleanPhoneNumber}");
                Console.WriteLine($"💬 [MSG91] Message: {message}");
                
                if (response.IsSuccessStatusCode)
                {
                    Console.WriteLine($"✅ SMS sent successfully via MSG91 to +91{cleanPhoneNumber}");
                    Console.WriteLine($"📋 MSG91 Response: {responseContent}");
                    
                    // Parse MSG91 response to check for actual success
                    if (responseContent.Contains("error") || responseContent.Contains("Error"))
                    {
                        Console.WriteLine($"⚠️ MSG91 returned error in response: {responseContent}");
                    }
                    else if (responseContent.Length > 10) // Valid response ID should be longer
                    {
                        Console.WriteLine($"🎉 SMS delivery initiated successfully! Response ID: {responseContent}");
                    }
                }
                else
                {
                    Console.WriteLine($"❌ MSG91 API HTTP Error: {response.StatusCode}");
                    Console.WriteLine($"📋 Response: {responseContent}");
                    Console.WriteLine($"🔄 [FALLBACK] SMS to {phoneNumber}: {message}");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Failed to send SMS via MSG91: {ex.Message}");
                // Fall back to console logging for development
                Console.WriteLine($"[FALLBACK] SMS to {phoneNumber}: {message}");
            }
        }
    }
}
