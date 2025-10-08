using CityBlogs.Data;
using CityBlogs.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SetupController : ControllerBase
    {
        private readonly BlogContext _context;

        public SetupController(BlogContext context)
        {
            _context = context;
        }

        // POST: api/Setup/CreateAdminUser
        // This is a one-time setup endpoint - should be removed in production
        [HttpPost("CreateAdminUser")]
        public async Task<IActionResult> CreateAdminUser()
        {
            try
            {
                // Check if Verveism user already exists
                var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == "Verveism");

                string passwordHash = BCrypt.Net.BCrypt.HashPassword("verveism@dev", 11);

                if (existingUser != null)
                {
                    // Update existing user
                    existingUser.PasswordHash = passwordHash;
                    existingUser.Role = "Admin";
                    existingUser.Email = "verveism@gmail.com";
                    existingUser.EmailConfirmed = true;
                    existingUser.AuthProvider = "local";

                    await _context.SaveChangesAsync();

                    return Ok(new
                    {
                        message = "Admin user 'Verveism' updated successfully!",
                        username = "Verveism",
                        password = "verveism@dev",
                        email = "verveism@gmail.com",
                        role = "Admin"
                    });
                }
                else
                {
                    // Create new admin user
                    var adminUser = new User
                    {
                        Username = "Verveism",
                        PasswordHash = passwordHash,
                        Role = "Admin",
                        Email = "verveism@gmail.com",
                        EmailConfirmed = true,
                        PhoneNumberConfirmed = false,
                        AuthProvider = "local"
                    };

                    _context.Users.Add(adminUser);
                    await _context.SaveChangesAsync();

                    return Ok(new
                    {
                        message = "Admin user 'Verveism' created successfully!",
                        username = "Verveism",
                        password = "verveism@dev",
                        email = "verveism@gmail.com",
                        role = "Admin"
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Failed to create admin user",
                    error = ex.Message
                });
            }
        }

        // GET: api/Setup/CheckAdmin
        [HttpGet("CheckAdmin")]
        public async Task<IActionResult> CheckAdmin()
        {
            try
            {
                var adminUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == "Verveism");

                if (adminUser == null)
                {
                    return NotFound(new { message = "Admin user 'Verveism' not found" });
                }

                return Ok(new
                {
                    username = adminUser.Username,
                    email = adminUser.Email,
                    role = adminUser.Role,
                    emailConfirmed = adminUser.EmailConfirmed,
                    authProvider = adminUser.AuthProvider,
                    hasPassword = !string.IsNullOrEmpty(adminUser.PasswordHash)
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error checking admin user", error = ex.Message });
            }
        }
    }
}
