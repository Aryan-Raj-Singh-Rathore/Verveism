using CityBlogs.Data;
using CityBlogs.DTOs;
using CityBlogs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PlaceFeedbackController : ControllerBase
    {
        private readonly BlogContext _context;

        public PlaceFeedbackController(BlogContext context)
        {
            _context = context;
        }

        // POST: api/PlaceFeedback/Submit
        [HttpPost("Submit")]
        public async Task<IActionResult> SubmitFeedback([FromBody] PlaceFeedbackSubmitDto feedbackDto)
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "You must be logged in to submit feedback." });
                }

                var user = await _context.Users.FindAsync(int.Parse(userId));
                if (user == null)
                {
                    return Unauthorized(new { message = "User account not found. Please log in again." });
                }

                var feedback = new PlaceFeedback
                {
                    City = feedbackDto.City,
                    PlaceName = feedbackDto.PlaceName,
                    Category = feedbackDto.Category,
                    SubCategory = feedbackDto.SubCategory,
                    Description = feedbackDto.Description,
                    Location = feedbackDto.Location,
                    Images = string.Join(",", feedbackDto.Images),
                    SubmittedBy = user.Username,
                    SubmittedDate = DateTime.UtcNow,
                    IsApproved = false
                };

                _context.PlaceFeedbacks.Add(feedback);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Feedback submitted successfully", id = feedback.Id });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FEEDBACK SUBMIT ERROR]: {ex.Message}");
                Console.WriteLine($"[STACK TRACE]: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"[INNER EXCEPTION]: {ex.InnerException.Message}");
                }
                return StatusCode(500, new { message = "Failed to submit feedback. Please try again.", error = ex.Message });
            }
        }

        // GET: api/PlaceFeedback/Pending
        [HttpGet("Pending")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> GetPendingFeedback()
        {
            try
            {
                var pendingFeedback = await _context.PlaceFeedbacks
                    .Where(f => f.ApprovedDate == null) // Only show feedback that hasn't been reviewed yet
                    .OrderByDescending(f => f.SubmittedDate)
                    .Select(f => new PlaceFeedbackDto
                    {
                        Id = f.Id,
                        City = f.City,
                        PlaceName = f.PlaceName,
                        Category = f.Category,
                        SubCategory = f.SubCategory,
                        Description = f.Description,
                        Location = f.Location,
                        Images = f.Images.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                        SubmittedBy = f.SubmittedBy,
                        SubmittedDate = f.SubmittedDate,
                        IsApproved = f.IsApproved,
                        ApprovedBy = f.ApprovedBy,
                        ApprovedDate = f.ApprovedDate,
                        AdminNotes = f.AdminNotes
                    })
                    .ToListAsync();

                return Ok(pendingFeedback);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load pending feedback. Please try again later.", error = ex.Message });
            }
        }

        // GET: api/PlaceFeedback/Approved
        [HttpGet("Approved")]
        public async Task<IActionResult> GetApprovedFeedback()
        {
            try
            {
                var approvedFeedback = await _context.PlaceFeedbacks
                    .Where(f => f.IsApproved)
                    .OrderByDescending(f => f.ApprovedDate)
                    .Select(f => new UserSuggestionDto
                    {
                        Id = f.Id,
                        City = f.City,
                        PlaceName = f.PlaceName,
                        Category = f.Category,
                        SubCategory = f.SubCategory,
                        Description = f.Description,
                        Location = f.Location,
                        Images = f.Images.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                        SubmittedBy = f.SubmittedBy,
                        SubmittedDate = f.SubmittedDate
                    })
                    .ToListAsync();

                return Ok(approvedFeedback);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load approved feedback. Please try again later.", error = ex.Message });
            }
        }

        // PUT: api/PlaceFeedback/Approve/{id}
        [HttpPut("Approve/{id}")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> ApproveFeedback(int id, [FromBody] PlaceFeedbackApprovalDto approvalDto)
        {
            try
            {
                var feedback = await _context.PlaceFeedbacks.FindAsync(id);
                if (feedback == null)
                {
                    return NotFound(new { message = "Feedback not found. It may have been deleted." });
                }

                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "Admin authentication required." });
                }

                var admin = await _context.Users.FindAsync(int.Parse(userId));
                if (admin == null)
                {
                    return Unauthorized(new { message = "Admin account not found." });
                }

                feedback.IsApproved = approvalDto.IsApproved;
                feedback.ApprovedBy = admin.Username;
                feedback.ApprovedDate = DateTime.UtcNow;
                feedback.AdminNotes = approvalDto.AdminNotes;

                // If approved, create a blog post from the feedback
                if (approvalDto.IsApproved)
                {
                    // Find the city
                    var city = await _context.Cities.FirstOrDefaultAsync(c => c.Name.ToLower() == feedback.City.ToLower());
                    if (city != null)
                    {
                        // Get first image as cover image
                        var images = feedback.Images.Split(',', StringSplitOptions.RemoveEmptyEntries);
                        var coverImage = images.Length > 0 ? images[0].Trim() : null;

                        // Find the user who submitted the feedback
                        var submitter = await _context.Users.FirstOrDefaultAsync(u => u.Username == feedback.SubmittedBy);
                        var blogUserId = submitter?.Id ?? int.Parse(userId);

                        // Create blog post
                        var blog = new Blog
                        {
                            Title = feedback.PlaceName,
                            Summary = feedback.Description.Length > 200 
                                ? feedback.Description.Substring(0, 200) + "..." 
                                : feedback.Description,
                            Content = $"<h2>{feedback.PlaceName}</h2>\n<p>{feedback.Description}</p>\n" +
                                     (images.Length > 0 ? string.Join("\n", images.Select(img => $"<img src=\"{img.Trim()}\" alt=\"{feedback.PlaceName}\" />")) : ""),
                            Category = feedback.Category,
                            SubCategory = feedback.SubCategory,
                            Location = feedback.Location,
                            CoverImageUrl = coverImage,
                            CityId = city.Id,
                            UserId = blogUserId,
                            CreatedAt = DateTime.UtcNow,
                            Views = 0
                        };

                        _context.Blogs.Add(blog);
                    }
                }

                await _context.SaveChangesAsync();

                return Ok(new { message = $"Feedback {(approvalDto.IsApproved ? "approved and blog created" : "rejected")} successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to process feedback approval. Please try again later.", error = ex.Message });
            }
        }

        // GET: api/PlaceFeedback/ByCity/{cityName}
        [HttpGet("ByCity/{cityName}")]
        public async Task<IActionResult> GetApprovedFeedbackByCity(string cityName)
        {
            try
            {
                var cityFeedback = await _context.PlaceFeedbacks
                    .Where(f => f.IsApproved && f.City.ToLower() == cityName.ToLower())
                    .OrderByDescending(f => f.ApprovedDate)
                    .Select(f => new UserSuggestionDto
                    {
                        Id = f.Id,
                        City = f.City,
                        PlaceName = f.PlaceName,
                        Category = f.Category,
                        SubCategory = f.SubCategory,
                        Description = f.Description,
                        Location = f.Location,
                        Images = f.Images.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                        SubmittedBy = f.SubmittedBy,
                        SubmittedDate = f.SubmittedDate
                    })
                    .ToListAsync();

                return Ok(cityFeedback);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load city feedback. Please try again later.", error = ex.Message });
            }
        }

        // GET: api/PlaceFeedback/Stats
        [HttpGet("Stats")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> GetFeedbackStats()
        {
            try
            {
                var totalFeedback = await _context.PlaceFeedbacks.CountAsync();
                var pendingFeedback = await _context.PlaceFeedbacks.CountAsync(f => !f.IsApproved);
                var approvedFeedback = await _context.PlaceFeedbacks.CountAsync(f => f.IsApproved);

                var stats = new
                {
                    Total = totalFeedback,
                    Pending = pendingFeedback,
                    Approved = approvedFeedback
                };

                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load feedback statistics. Please try again later.", error = ex.Message });
            }
        }
    }
}
