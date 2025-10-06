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
                return Unauthorized();
            }

            var wishlistBlogIds = await _context.Wishlists
                .Where(w => w.UserId == userId)
                .Select(w => w.BlogId)
                .ToListAsync();

            return Ok(wishlistBlogIds);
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
