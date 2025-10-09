using CityBlogs.DTOs;
using CityBlogs.Models;
using CityBlogs.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BlogsController : ControllerBase
    {
        private readonly BlogContext _context;

        public BlogsController(BlogContext context)
        {
            _context = context;
        }

        private string? ExtractFirstImageFromContent(string content)
        {
            if (string.IsNullOrEmpty(content))
                return null;

            // Try to match image URL pattern
            var urlMatch = System.Text.RegularExpressions.Regex.Match(content, @"https?://.*?\.(jpg|jpeg|png|gif|webp|svg)", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
            if (urlMatch.Success)
            {
                return urlMatch.Value;
            }

            // Try to match img tag
            var imgTagMatch = System.Text.RegularExpressions.Regex.Match(content, @"<img[^>]+src=[""']([^""']+)[""']", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
            if (imgTagMatch.Success && imgTagMatch.Groups.Count > 1)
            {
                return imgTagMatch.Groups[1].Value;
            }

            return null;
        }

        [HttpGet("summary/city/{cityId}")]
        public async Task<ActionResult<IEnumerable<BlogSummaryDto>>> GetBlogSummariesByCity(int cityId)
        {
            return await _context.Blogs
                .Where(b => b.CityId == cityId)
                .Include(b => b.City)
                .Include(b => b.User)
                .Include(b => b.Reviews)
                .Select(b => new BlogSummaryDto
                {
                    Id = b.Id,
                    Title = b.Title,
                    Summary = b.Summary,
                    Category = b.Category,
                    SubCategory = b.SubCategory,
                    Location = b.Location,
                    PhoneNumber = b.PhoneNumber,
                    Email = b.Email,
                    Price = b.Price,
                    CoverImageUrl = b.CoverImageUrl,
                    Views = b.Views,
                    LikesCount = b.Likes.Count(),
                    CommentsCount = b.Comments.Count(),
                    AverageRating = b.Reviews.Any() ? Math.Round(b.Reviews.Average(r => r.Rating), 1) : 0,
                    RatingsCount = b.Reviews.Count(),
                    CreatedAt = b.CreatedAt,
                    CityName = b.City != null ? b.City.Name : string.Empty,
                    AuthorName = b.User != null ? b.User.Username : string.Empty
                })
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BlogDetailsDto>> GetBlog(int id)
        {
            var blog = await _context.Blogs
                .Include(b => b.City)
                .Include(b => b.User)
                .Include(b => b.Comments)
                .ThenInclude(c => c.User)
                .Include(b => b.Likes)
                .Include(b => b.Reviews)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (blog == null)
            {
                return NotFound(new { message = "Blog not found. It may have been deleted or the ID is incorrect." });
            }

            blog.Views++;
            await _context.SaveChangesAsync();

            // Get current user's rating if authenticated
            int? userRating = null;
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(userIdClaim) && int.TryParse(userIdClaim, out int userId))
            {
                var userReview = blog.Reviews.FirstOrDefault(r => r.UserId == userId);
                userRating = userReview?.Rating;
            }

            var blogDetails = new BlogDetailsDto
            {
                Id = blog.Id,
                Title = blog.Title,
                Summary = blog.Summary,
                Content = blog.Content,
                Category = blog.Category,
                SubCategory = blog.SubCategory,
                Location = blog.Location,
                PhoneNumber = blog.PhoneNumber,
                Email = blog.Email,
                Price = blog.Price,
                CoverImageUrl = blog.CoverImageUrl,
                Views = blog.Views,
                CreatedAt = blog.CreatedAt,
                CityName = blog.City?.Name ?? string.Empty,
                AuthorName = blog.User?.Username ?? string.Empty,
                Comments = blog.Comments.Select(c => new CommentDto
                {
                    Id = c.Id,
                    Content = c.Content,
                    CreatedAt = c.CreatedAt,
                    UserName = c.User?.Username ?? string.Empty
                }).ToList(),
                LikesCount = blog.Likes.Count(),
                AverageRating = blog.Reviews.Any() ? Math.Round(blog.Reviews.Average(r => r.Rating), 1) : 0,
                RatingsCount = blog.Reviews.Count(),
                UserRating = userRating
            };

            return blogDetails;
        }

        [HttpPost]
        [Authorize(Roles = "Admin,admin")]
        public async Task<ActionResult<Blog>> PostBlog(BlogCreateDto blogCreateDto)
        {
            // Debug: Log user claims and role information
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            var isInAdminRole = User.IsInRole("Admin");
            var isInAdminRoleLower = User.IsInRole("admin");
            var allClaims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
            
            Console.WriteLine($"User Role: '{userRole}'");
            Console.WriteLine($"Is In Admin Role (Admin): {isInAdminRole}");
            Console.WriteLine($"Is In Admin Role (admin): {isInAdminRoleLower}");
            Console.WriteLine($"All Claims: {string.Join(", ", allClaims.Select(c => $"{c.Type}={c.Value}"))}");

            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            // Get user ID from claims - try multiple possible claim types
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? 
                              User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value ??
                              User.FindFirst("nameid")?.Value ??
                              User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value; // Now 'sub' contains user ID
            
            Console.WriteLine($"User ID String: '{userIdString}'");
            Console.WriteLine($"NameIdentifier Claim: '{User.FindFirst(ClaimTypes.NameIdentifier)?.Value}'");
            Console.WriteLine($"Full URI NameIdentifier: '{User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value}'");
            Console.WriteLine($"All Claims: {string.Join(", ", User.Claims.Select(c => $"{c.Type}={c.Value}"))}");
            
            if (string.IsNullOrEmpty(userIdString))
            {
                return Unauthorized(new { message = "Authentication failed. Please log in again." });
            }
            
            if (!int.TryParse(userIdString, out var userId))
            {
                return Unauthorized(new { message = "Invalid authentication token. Please log in again." });
            }
            // Validate that the city exists
            var cityExists = await _context.Cities.AnyAsync(c => c.Id == blogCreateDto.CityId);
            if (!cityExists)
            {
                return BadRequest(new { message = $"City with ID {blogCreateDto.CityId} does not exist. Please select a valid city." });
            }

            // Extract first image from content if no cover image provided
            var coverImageUrl = blogCreateDto.CoverImageUrl;
            if (string.IsNullOrEmpty(coverImageUrl))
            {
                coverImageUrl = ExtractFirstImageFromContent(blogCreateDto.Content);
            }

            var blog = new Blog
            {
                Title = blogCreateDto.Title,
                Summary = blogCreateDto.Summary,
                Content = blogCreateDto.Content,
                Category = blogCreateDto.Category,
                SubCategory = blogCreateDto.SubCategory,
                Location = blogCreateDto.Location,
                PhoneNumber = blogCreateDto.PhoneNumber,
                Email = blogCreateDto.Email,
                Price = blogCreateDto.Price,
                CoverImageUrl = coverImageUrl,
                CityId = blogCreateDto.CityId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Blogs.Add(blog);
            await _context.SaveChangesAsync();

            return Ok(blog);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> PutBlog(int id, BlogUpdateDto blogUpdateDto)
        {
            var blog = await _context.Blogs.FindAsync(id);
            if (blog == null)
            {
                return NotFound(new { message = "Blog not found. It may have been deleted or the ID is incorrect." });
            }

            blog.Title = blogUpdateDto.Title;
            blog.Summary = blogUpdateDto.Summary;
            blog.Content = blogUpdateDto.Content;
            blog.CityId = blogUpdateDto.CityId;

            if (!string.IsNullOrEmpty(blogUpdateDto.Category))
            {
                blog.Category = blogUpdateDto.Category;
            }

            if (!string.IsNullOrEmpty(blogUpdateDto.SubCategory))
            {
                blog.SubCategory = blogUpdateDto.SubCategory;
            }

            if (!string.IsNullOrEmpty(blogUpdateDto.Location))
            {
                blog.Location = blogUpdateDto.Location;
            }

            blog.PhoneNumber = blogUpdateDto.PhoneNumber;
            blog.Email = blogUpdateDto.Email;
            blog.Price = blogUpdateDto.Price;

            // Update cover image or extract from content
            if (!string.IsNullOrEmpty(blogUpdateDto.CoverImageUrl))
            {
                blog.CoverImageUrl = blogUpdateDto.CoverImageUrl;
            }
            else
            {
                // Extract first image from content if no cover image provided
                var extractedImage = ExtractFirstImageFromContent(blogUpdateDto.Content);
                if (!string.IsNullOrEmpty(extractedImage))
                {
                    blog.CoverImageUrl = extractedImage;
                }
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<IActionResult> DeleteBlog(int id)
        {
            var blog = await _context.Blogs.FindAsync(id);
            if (blog == null)
            {
                return NotFound(new { message = "Blog not found. It may have already been deleted." });
            }

            _context.Blogs.Remove(blog);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("update-cover-images")]
        [Authorize(Roles = "Admin,admin")]
        public async Task<ActionResult<object>> UpdateAllCoverImages()
        {
            var blogs = await _context.Blogs.ToListAsync();
            int updatedCount = 0;

            foreach (var blog in blogs)
            {
                // Only update if no cover image exists
                if (string.IsNullOrEmpty(blog.CoverImageUrl))
                {
                    var extractedImage = ExtractFirstImageFromContent(blog.Content);
                    if (!string.IsNullOrEmpty(extractedImage))
                    {
                        blog.CoverImageUrl = extractedImage;
                        updatedCount++;
                    }
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Successfully updated {updatedCount} blogs with cover images",
                totalBlogs = blogs.Count,
                updatedBlogs = updatedCount
            });
        }
    }
}
