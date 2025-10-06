using System.ComponentModel.DataAnnotations;

namespace CityBlogs.DTOs
{
    public class BlogCreateDto
    {
        [Required(ErrorMessage = "Title is required.")]
        [StringLength(100, MinimumLength = 5, ErrorMessage = "Title must be between 5 and 100 characters.")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Summary is required.")]
        [StringLength(300, MinimumLength = 10, ErrorMessage = "Summary must be between 10 and 300 characters.")]
        public string Summary { get; set; } = string.Empty;

        [Required(ErrorMessage = "Content is required.")]
        public string Content { get; set; } = string.Empty;

        [Required(ErrorMessage = "Category is required.")]
        public string Category { get; set; } = string.Empty;

        [Required(ErrorMessage = "SubCategory is required.")]
        public string SubCategory { get; set; } = string.Empty;

        [Required(ErrorMessage = "Location is required.")]
        public string Location { get; set; } = string.Empty;

        public string? PhoneNumber { get; set; }

        [EmailAddress(ErrorMessage = "Invalid email format.")]
        public string? Email { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Price must be a positive value.")]
        public decimal? Price { get; set; }

        public string? CoverImageUrl { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid city.")]
        public int CityId { get; set; }
    }
}
