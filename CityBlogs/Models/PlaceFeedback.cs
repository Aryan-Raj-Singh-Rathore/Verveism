using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CityBlogs.Models
{
    public class PlaceFeedback
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string PlaceName { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Category { get; set; } = string.Empty;

        [StringLength(100)]
        public string SubCategory { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [StringLength(500)]
        public string Location { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Images { get; set; } = string.Empty; // Comma-separated image URLs

        [Required]
        public string SubmittedBy { get; set; } = string.Empty;

        [Required]
        public DateTime SubmittedDate { get; set; } = DateTime.UtcNow;

        public bool IsApproved { get; set; } = false;

        public string ApprovedBy { get; set; } = string.Empty;

        public DateTime? ApprovedDate { get; set; }

        public string AdminNotes { get; set; } = string.Empty;
    }
}
