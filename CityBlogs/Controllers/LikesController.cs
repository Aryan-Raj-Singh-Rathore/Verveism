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
                return Unauthorized();
            }

            var userId = int.Parse(userIdClaim.Value);
            var existingLike = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == likeDto.BlogId && l.UserId == userId);

            if (existingLike != null)
            {
                return BadRequest("You have already liked this post.");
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
                return Unauthorized();
            }

            var userId = int.Parse(userIdClaim.Value);
            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.BlogId == likeDto.BlogId && l.UserId == userId);

            if (like == null)
            {
                return NotFound("Like not found.");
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
                return Unauthorized();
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
                return Unauthorized();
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
    }
}
