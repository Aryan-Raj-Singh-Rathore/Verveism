namespace CityBlogs.DTOs
{
    public class UserLoginDto
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string VerificationMethod { get; set; } = "email"; // "email" or "sms"
    }
}
