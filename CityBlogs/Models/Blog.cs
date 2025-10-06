namespace CityBlogs.Models
{
    public class Blog
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Summary { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty; // Mandatory
        public string Location { get; set; } = string.Empty; // Mandatory
        public string? PhoneNumber { get; set; }
        public string? Email { get; set; }
        public decimal? Price { get; set; }
        public string? CoverImageUrl { get; set; }
        public int Views { get; set; }
        public DateTime CreatedAt { get; set; }

        public int CityId { get; set; }
        public City? City { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<Like> Likes { get; set; } = new List<Like>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
