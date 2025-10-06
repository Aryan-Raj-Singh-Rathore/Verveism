namespace CityBlogs.DTOs
{
    public class CommentCreateDto
    {
        public string Content { get; set; } = string.Empty;
        public int BlogId { get; set; }
    }
}
