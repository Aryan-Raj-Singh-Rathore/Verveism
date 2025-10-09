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
    public class RatingsController : ControllerBase
    {
        private readonly BlogContext _context;

        public RatingsController(BlogContext context)
        {
            _context = context;
        }

        // POST: api/ratings/{blogId}
        [Authorize]
        [HttpPost("{blogId}")]
        public async Task<ActionResult> SubmitRating(int blogId, [FromBody] RatingSubmitDto ratingDto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "You must be logged in to submit a rating." });
            }

            // Validate rating
            if (ratingDto.Stars < 1 || ratingDto.Stars > 5)
            {
                return BadRequest(new { message = "Rating must be between 1 and 5 stars." });
            }

            // Check if blog exists
            var blogExists = await _context.Blogs.AnyAsync(b => b.Id == blogId);
            if (!blogExists)
            {
                return NotFound(new { message = "Blog not found." });
            }

            // Check if user already rated this blog
            var existingReview = await _context.Reviews
                .FirstOrDefaultAsync(r => r.BlogId == blogId && r.UserId == userId);

            if (existingReview != null)
            {
                // Update existing rating
                existingReview.Rating = ratingDto.Stars;
                existingReview.CreatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }
            else
            {
                // Create new rating
                var review = new Review
                {
                    Content = "", // Empty content for rating-only
                    Rating = ratingDto.Stars,
                    BlogId = blogId,
                    UserId = userId,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Reviews.Add(review);
                await _context.SaveChangesAsync();
            }

            // Calculate new average rating
            var ratings = await _context.Reviews
                .Where(r => r.BlogId == blogId)
                .Select(r => r.Rating)
                .ToListAsync();

            var averageRating = ratings.Any() ? ratings.Average() : 0;
            var ratingsCount = ratings.Count;

            return Ok(new
            {
                message = existingReview != null ? "Rating updated successfully" : "Rating submitted successfully",
                averageRating = Math.Round(averageRating, 1),
                ratingsCount = ratingsCount
            });
        }

        // GET: api/ratings/{blogId}/user
        [Authorize]
        [HttpGet("{blogId}/user")]
        public async Task<ActionResult> GetUserRating(int blogId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "You must be logged in." });
            }

            var review = await _context.Reviews
                .FirstOrDefaultAsync(r => r.BlogId == blogId && r.UserId == userId);

            if (review == null)
            {
                return NotFound(new { message = "No rating found." });
            }

            return Ok(new { stars = review.Rating });
        }

        // DELETE: api/ratings/{blogId}
        [Authorize]
        [HttpDelete("{blogId}")]
        public async Task<ActionResult> DeleteRating(int blogId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "You must be logged in." });
            }

            var review = await _context.Reviews
                .FirstOrDefaultAsync(r => r.BlogId == blogId && r.UserId == userId);

            if (review == null)
            {
                return NotFound(new { message = "Rating not found." });
            }

            _context.Reviews.Remove(review);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Rating deleted successfully" });
        }
    }
}
