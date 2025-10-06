namespace CityBlogs.DTOs
{
    public class CityDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public List<CityImageDto> Images { get; set; } = new List<CityImageDto>();
    }
}
