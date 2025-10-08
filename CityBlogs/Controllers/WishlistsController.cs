using CityBlogs.Data;
using CityBlogs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WishlistsController : ControllerBase
    {
        private readonly BlogContext _context;

        public WishlistsController(BlogContext context)
        {
            _context = context;
        }

        // GET: api/Wishlists/user
        [HttpGet("user")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<int>>> GetUserWishlist()
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized(new { message = "User authentication failed." });
            }

            var wishlistBlogIds = await _context.Wishlists
                .Where(w => w.UserId == userId)
                .Select(w => w.BlogId)
                .ToListAsync();

            return Ok(wishlistBlogIds);
        }

        // GET: api/Wishlists/blogs
        [HttpGet("blogs")]
        [Authorize]
        public async Task<ActionResult> GetUserWishlistBlogs()
        {
            try
            {
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
                {
                    return Unauthorized(new { message = "User authentication failed." });
                }

                // Check if Wishlists table exists, if not return empty list
                try
                {
                    var wishlistBlogs = await _context.Wishlists
                    .Where(w => w.UserId == userId)
                    .Include(w => w.Blog)
                        .ThenInclude(b => b.City)
                    .Include(w => w.Blog)
                        .ThenInclude(b => b.User)
                    .Include(w => w.Blog)
                        .ThenInclude(b => b.Likes)
                    .Include(w => w.Blog)
                        .ThenInclude(b => b.Comments)
                    .OrderByDescending(w => w.CreatedAt)
                    .Select(w => new
                    {
                        w.Blog.Id,
                        w.Blog.Title,
                        w.Blog.Summary,
                        w.Blog.Category,
                        w.Blog.CoverImageUrl,
                        w.Blog.Views,
                        LikesCount = w.Blog.Likes.Count(),
                        CommentsCount = w.Blog.Comments.Count(),
                        w.Blog.CreatedAt,
                        CityName = w.Blog.City != null ? w.Blog.City.Name : string.Empty,
                        AuthorName = w.Blog.User != null ? w.Blog.User.Username : string.Empty,
                        AddedToWishlistAt = w.CreatedAt
                    })
                    .ToListAsync();

                    return Ok(wishlistBlogs);
                }
                catch (Exception dbEx)
                {
                    Console.WriteLine($"[WISHLIST DB ERROR]: {dbEx.Message}");
                    // Return empty list if table doesn't exist
                    return Ok(new List<object>());
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[WISHLIST ERROR]: {ex.Message}");
                return StatusCode(500, new { message = "Failed to load wishlist. Please try again later." });
            }
        }

        // POST: api/Wishlists/toggle/{blogId}
        [HttpPost("toggle/{blogId}")]
        [Authorize]
        public async Task<ActionResult> ToggleWishlist(int blogId)
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var existingWishlist = await _context.Wishlists
                .FirstOrDefaultAsync(w => w.UserId == userId && w.BlogId == blogId);

            if (existingWishlist != null)
            {
                // Remove from wishlist
                _context.Wishlists.Remove(existingWishlist);
                await _context.SaveChangesAsync();
                return Ok(new { isWishlisted = false, message = "Removed from wishlist" });
            }
            else
            {
                // Add to wishlist
                var wishlist = new Wishlist
                {
                    UserId = userId,
                    BlogId = blogId,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Wishlists.Add(wishlist);
                await _context.SaveChangesAsync();
                return Ok(new { isWishlisted = true, message = "Added to wishlist" });
            }
        }

        // GET: api/Wishlists/check/{blogId}
        [HttpGet("check/{blogId}")]
        [Authorize]
        public async Task<ActionResult<bool>> CheckWishlist(int blogId)
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            var isWishlisted = await _context.Wishlists
                .AnyAsync(w => w.UserId == userId && w.BlogId == blogId);

            return Ok(isWishlisted);
        }
    }
}
