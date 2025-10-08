using CityBlogs.Data;
using CityBlogs.DTOs;
using CityBlogs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CityBlogs.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReviewsController : ControllerBase
    {
        private readonly BlogContext _context;

        public ReviewsController(BlogContext context)
        {
            _context = context;
        }

        // GET: api/reviews/blog/{blogId}
        [HttpGet("blog/{blogId}")]
        public async Task<ActionResult<IEnumerable<ReviewDto>>> GetReviewsByBlog(int blogId)
        {
            var reviews = await _context.Reviews
                .Where(r => r.BlogId == blogId)
                .Include(r => r.User)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReviewDto
                {
                    Id = r.Id,
                    Content = r.Content,
                    Rating = r.Rating,
                    CreatedAt = r.CreatedAt,
                    UserName = r.User != null ? r.User.Username : "Unknown"
                })
                .ToListAsync();

            return Ok(reviews);
        }

        // POST: api/reviews
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<ReviewDto>> CreateReview(ReviewCreateDto reviewDto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "You must be logged in to submit a review." });
            }

            // Validate rating
            if (reviewDto.Rating < 1 || reviewDto.Rating > 5)
            {
                return BadRequest(new { message = "Rating must be between 1 and 5 stars." });
            }

            // Check if blog exists
            var blogExists = await _context.Blogs.AnyAsync(b => b.Id == reviewDto.BlogId);
            if (!blogExists)
            {
                return NotFound(new { message = "Blog not found. It may have been deleted." });
            }

            // Check if user already reviewed this blog
            var existingReview = await _context.Reviews
                .FirstOrDefaultAsync(r => r.BlogId == reviewDto.BlogId && r.UserId == userId);
            
            if (existingReview != null)
            {
                return BadRequest(new { message = "You have already reviewed this blog. You can edit your existing review instead." });
            }

            var review = new Review
            {
                Content = reviewDto.Content,
                Rating = reviewDto.Rating,
                BlogId = reviewDto.BlogId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            var user = await _context.Users.FindAsync(userId);

            var result = new ReviewDto
            {
                Id = review.Id,
                Content = review.Content,
                Rating = review.Rating,
                CreatedAt = review.CreatedAt,
                UserName = user?.Username ?? "Unknown"
            };

            return CreatedAtAction(nameof(GetReviewsByBlog), new { blogId = review.BlogId }, result);
        }

        // DELETE: api/reviews/{id}
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReview(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "You must be logged in to delete reviews." });
            }

            var review = await _context.Reviews.FindAsync(id);
            if (review == null)
            {
                return NotFound(new { message = "Review not found. It may have already been deleted." });
            }

            // Check if user owns the review or is admin
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            if (review.UserId != userId && userRole != "Admin")
            {
                return StatusCode(403, new { message = "You can only delete your own reviews." });
            }

            _context.Reviews.Remove(review);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
