namespace CityBlogs.Models
{
    public class CityImage
    {
        public int Id { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
        public int CityId { get; set; }
        public City City { get; set; } = null!;
    }
}
