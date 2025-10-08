namespace CityBlogs.DTOs
{
    public class PlaceFeedbackSubmitDto
    {
        public string City { get; set; } = string.Empty;
        public string PlaceName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public List<string> Images { get; set; } = new();
        public string SubmittedBy { get; set; } = string.Empty;
    }

    public class PlaceFeedbackDto
    {
        public int Id { get; set; }
        public string City { get; set; } = string.Empty;
        public string PlaceName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public List<string> Images { get; set; } = new();
        public string SubmittedBy { get; set; } = string.Empty;
        public DateTime SubmittedDate { get; set; }
        public bool IsApproved { get; set; }
        public string ApprovedBy { get; set; } = string.Empty;
        public DateTime? ApprovedDate { get; set; }
        public string AdminNotes { get; set; } = string.Empty;
    }

    public class PlaceFeedbackApprovalDto
    {
        public bool IsApproved { get; set; }
        public string AdminNotes { get; set; } = string.Empty;
        public string ApprovedBy { get; set; } = string.Empty;
    }

    public class UserSuggestionDto
    {
        public int Id { get; set; }
        public string City { get; set; } = string.Empty;
        public string PlaceName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string SubCategory { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public List<string> Images { get; set; } = new();
        public string SubmittedBy { get; set; } = string.Empty;
        public DateTime SubmittedDate { get; set; }
    }
}
