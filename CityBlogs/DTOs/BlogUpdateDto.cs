namespace CityBlogs.DTOs
{
    public class BlogUpdateDto
    {
        public string Title { get; set; } = string.Empty;
        public string Summary { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int CityId { get; set; }
        public string? Category { get; set; }
        public string? SubCategory { get; set; }
        public string? Location { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Email { get; set; }
        public decimal? Price { get; set; }
        public string? CoverImageUrl { get; set; }
    }
}
