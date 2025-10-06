namespace CityBlogs.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string? PasswordHash { get; set; }
        public string Role { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? GoogleId { get; set; }
        public string? ProfilePicture { get; set; }
        public string? AuthProvider { get; set; } // "local", "google"
        public string? PhoneNumber { get; set; }
        public bool EmailConfirmed { get; set; }
        public bool PhoneNumberConfirmed { get; set; }
        public string? Otp { get; set; }
        public DateTime? OtpExpiry { get; set; }
        public ICollection<Blog> Blogs { get; set; } = new List<Blog>();
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<Like> Likes { get; set; } = new List<Like>();
    }
}
