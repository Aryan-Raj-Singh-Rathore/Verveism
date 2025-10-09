namespace CityBlogs.DTOs
{
    public class BlogDetailsDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Summary { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string? Email { get; set; }
        public decimal? Price { get; set; }
        public string? CoverImageUrl { get; set; }
        public int Views { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CityName { get; set; } = string.Empty;
        public string AuthorName { get; set; } = string.Empty;
        public List<CommentDto> Comments { get; set; } = new List<CommentDto>();
        public int LikesCount { get; set; }
        public double AverageRating { get; set; }
        public int RatingsCount { get; set; }
        public int? UserRating { get; set; }
    }
}
