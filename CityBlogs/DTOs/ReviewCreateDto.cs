namespace CityBlogs.DTOs
{
    public class ReviewCreateDto
    {
        public string Content { get; set; } = string.Empty;
        public int Rating { get; set; } // 1-5
        public int BlogId { get; set; }
    }
}
