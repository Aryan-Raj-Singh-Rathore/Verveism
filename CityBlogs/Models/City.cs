namespace CityBlogs.Models
{
    public class City
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public ICollection<Blog> Blogs { get; set; } = new List<Blog>();
        public ICollection<CityImage> Images { get; set; } = new List<CityImage>();
    }
}
