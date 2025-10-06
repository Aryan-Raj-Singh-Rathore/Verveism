using System;

namespace CityBlogs.Models
{
    public class Review
    {
        public int Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public int Rating { get; set; } // 1-5 stars
        public DateTime CreatedAt { get; set; }

        public int BlogId { get; set; }
        public Blog? Blog { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }
    }
}
