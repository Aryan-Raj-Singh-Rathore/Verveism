using CityBlogs.DTOs;
using CityBlogs.Models;
using CityBlogs.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LikesController : ControllerBase
    {
        private readonly BlogContext _context;

        public LikesController(BlogContext context)
        {
            _context = context;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> AddLike(LikeDto likeDto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized(new { message = "You must be logged in to like posts." });
            }

            var userId = int.Parse(userIdClaim.Value);
            var existingLike = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == likeDto.BlogId && l.UserId == userId);

            if (existingLike != null)
            {
                return BadRequest(new { message = "You have already liked this post." });
            }

            var like = new Like
            {
                BlogId = likeDto.BlogId,
                UserId = userId
            };

            _context.Likes.Add(like);
            await _context.SaveChangesAsync();

            return Ok();
        }

        [HttpDelete]
        [Authorize]
        public async Task<IActionResult> RemoveLike(LikeDto likeDto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized(new { message = "You must be logged in to remove likes." });
            }

            var userId = int.Parse(userIdClaim.Value);
            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == likeDto.BlogId && l.UserId == userId);

            if (like == null)
            {
                return NotFound(new { message = "Like not found. You may not have liked this post yet." });
            }

            _context.Likes.Remove(like);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("check/{blogId}")]
        [Authorize]
        public async Task<IActionResult> CheckLike(int blogId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized(new { message = "You must be logged in to check like status." });
            }

            var userId = int.Parse(userIdClaim.Value);
            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == blogId && l.UserId == userId);

            return Ok(like != null);
        }

        [HttpPost("toggle/{blogId}")]
        [Authorize]
        public async Task<IActionResult> ToggleLike(int blogId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized(new { message = "You must be logged in to like or unlike posts." });
            }

            var userId = int.Parse(userIdClaim.Value);
            var existingLike = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == blogId && l.UserId == userId);

            if (existingLike != null)
            {
                // Unlike
                _context.Likes.Remove(existingLike);
                await _context.SaveChangesAsync();
                return Ok(new { isLiked = false, message = "Removed like" });
            }
            else
            {
                // Like
                var like = new Like
                {
                    BlogId = blogId,
                    UserId = userId
                };

                _context.Likes.Add(like);
                await _context.SaveChangesAsync();
                return Ok(new { isLiked = true, message = "Added like" });
            }
        }

        // GET: api/Likes/user/blogs
        [HttpGet("user/blogs")]
        [Authorize]
        public async Task<IActionResult> GetUserLikedBlogs()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                {
                    return Unauthorized(new { message = "You must be logged in to view liked posts." });
                }

                var userId = int.Parse(userIdClaim.Value);
                
                try
                {
                    var likedBlogs = await _context.Likes
                    .Where(l => l.UserId == userId)
                    .Include(l => l.Blog)
                        .ThenInclude(b => b.City)
                    .Include(l => l.Blog)
                        .ThenInclude(b => b.User)
                    .Include(l => l.Blog)
                        .ThenInclude(b => b.Likes)
                    .Include(l => l.Blog)
                        .ThenInclude(b => b.Comments)
                    .OrderByDescending(l => l.Blog.CreatedAt)
                    .Select(l => new
                    {
                        l.Blog.Id,
                        l.Blog.Title,
                        l.Blog.Summary,
                        l.Blog.Category,
                        l.Blog.CoverImageUrl,
                        l.Blog.Views,
                        LikesCount = l.Blog.Likes.Count(),
                        CommentsCount = l.Blog.Comments.Count(),
                        l.Blog.CreatedAt,
                        CityName = l.Blog.City != null ? l.Blog.City.Name : string.Empty,
                        AuthorName = l.Blog.User != null ? l.Blog.User.Username : string.Empty
                    })
                    .ToListAsync();

                    return Ok(likedBlogs);
                }
                catch (Exception dbEx)
                {
                    Console.WriteLine($"[LIKED BLOGS DB ERROR]: {dbEx.Message}");
                    // Return empty list if there's a database issue
                    return Ok(new List<object>());
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[LIKED BLOGS ERROR]: {ex.Message}");
                return StatusCode(500, new { message = "Failed to load liked blogs. Please try again later." });
            }
        }
    }
}
