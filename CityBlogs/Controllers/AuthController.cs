using CityBlogs.DTOs;
using CityBlogs.Models;
using CityBlogs.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BCrypt.Net;
using Microsoft.AspNetCore.Authorization;
using Google.Apis.Auth;
using CityBlogs.Services;

namespace CityBlogs.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly BlogContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;
        private readonly ISmsService _smsService;

        public AuthController(BlogContext context, IConfiguration configuration, IEmailService emailService, ISmsService smsService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
            _smsService = smsService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(UserRegisterDto userRegisterDto)
        {
            try
            {
                var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == userRegisterDto.Username || u.Email == userRegisterDto.Email);
                if (existingUser != null)
                {
                    return BadRequest("A user with this username or email already exists.");
                }

                // Generate a random 6-digit OTP
                var random = new Random();
                var otp = random.Next(100000, 999999).ToString();

                var user = new User
                {
                    Username = userRegisterDto.Username,
                    Email = userRegisterDto.Email,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(userRegisterDto.Password),
                    Role = userRegisterDto.Role,
                    AuthProvider = "local",
                    PhoneNumber = userRegisterDto.PhoneNumber,
                    Otp = otp,
                    OtpExpiry = DateTime.UtcNow.AddMinutes(10)
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                // Send OTP via chosen method
                if (userRegisterDto.VerificationMethod == "sms" && !string.IsNullOrEmpty(userRegisterDto.PhoneNumber))
                {
                    await _smsService.SendSmsAsync(userRegisterDto.PhoneNumber, $"Your CityBlogs verification OTP is: {otp}. Valid for 10 minutes.");
                    return Ok(new { message = "Registration successful. Please check your phone for OTP.", verificationMethod = "sms", contact = userRegisterDto.PhoneNumber });
                }
                else
                {
                    await _emailService.SendEmailAsync(user.Email, "Verify your email", $"Your OTP is {otp}");
                    return Ok(new { message = "Registration successful. Please check your email for OTP.", verificationMethod = "email", contact = user.Email });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[REGISTER ERROR]: {ex.Message}");
                Console.WriteLine(ex.StackTrace);
                return StatusCode(500, "An unexpected error occurred during registration.");
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UserLoginDto userLoginDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == userLoginDto.Username);

            if (user == null || user.PasswordHash == null || !BCrypt.Net.BCrypt.Verify(userLoginDto.Password, user.PasswordHash))
            {
                return Unauthorized("Invalid username or password.");
            }

            if (!user.EmailConfirmed)
            {
                return Unauthorized("Please verify your email first.");
            }

            // Generate a random 6-digit OTP
            var random = new Random();
            var otp = random.Next(100000, 999999).ToString();
            user.Otp = otp;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(10);
            await _context.SaveChangesAsync();

            // Send OTP via chosen method
            if (userLoginDto.VerificationMethod == "sms" && !string.IsNullOrEmpty(user.PhoneNumber))
            {
                await _smsService.SendSmsAsync(user.PhoneNumber, $"Your CityBlogs login OTP is: {otp}. Valid for 10 minutes.");
                return Ok(new { message = "OTP sent to your phone. Please verify to login.", verificationMethod = "sms", contact = user.PhoneNumber });
            }
            else
            {
                await _emailService.SendEmailAsync(user.Email, "Your Login OTP", $"Your OTP is {otp}");
                return Ok(new { message = "OTP sent to your email. Please verify to login.", verificationMethod = "email", contact = user.Email });
            }
        }

        [HttpPost("google")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginDto googleLoginDto)
        {
            try
            {
                // Verify the Google token
                var payload = await GoogleJsonWebSignature.ValidateAsync(googleLoginDto.IdToken, new GoogleJsonWebSignature.ValidationSettings());

                if (payload == null)
                {
                    return BadRequest("Invalid Google token");
                }

                // Check if user exists
                var user = await _context.Users.FirstOrDefaultAsync(u => u.GoogleId == payload.Subject);

                if (user == null)
                {
                    // Create new user
                    user = new User
                    {
                        Username = payload.Email.Split('@')[0] + "_" + Guid.NewGuid().ToString().Substring(0, 8),
                        Email = payload.Email,
                        GoogleId = payload.Subject,
                        ProfilePicture = payload.Picture,
                        AuthProvider = "google",
                        Role = "User",
                        PasswordHash = null // No password for OAuth users
                    };

                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();
                }
                else
                {
                    // Update profile picture if changed
                    if (user.ProfilePicture != payload.Picture)
                    {
                        user.ProfilePicture = payload.Picture;
                        await _context.SaveChangesAsync();
                    }
                }

                var token = GenerateJwtToken(user);
                var userDto = new { user.Id, user.Username, user.Role, user.Email, user.ProfilePicture };
                return Ok(new { token, user = userDto });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Google authentication failed", error = ex.Message });
            }
        }

        [HttpGet("whoami")]
        [Authorize]
        public IActionResult WhoAmI()
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value });
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            var isInAdminRole = User.IsInRole("Admin");
            
            return Ok(new { 
                claims = claims,
                userRole = userRole,
                isInAdminRole = isInAdminRole,
                identity = User.Identity?.Name
            });
        }

        [HttpGet("test-admin")]
        [Authorize(Roles = "Admin,admin")]
        public IActionResult TestAdmin()
        {
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? 
                        User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value ??
                        User.FindFirst("nameid")?.Value;
            
            return Ok(new { 
                message = "Admin access successful!", 
                user = User.Identity?.Name,
                role = userRole,
                userId = userId,
                isAdminUpper = User.IsInRole("Admin"),
                isAdminLower = User.IsInRole("admin"),
                allClaims = User.Claims.Select(c => new { c.Type, c.Value }).ToList()
            });
        }

        [HttpGet("debug-claims")]
        [Authorize]
        public IActionResult DebugClaims()
        {
            return Ok(new {
                allClaims = User.Claims.Select(c => new { c.Type, c.Value }).ToList(),
                identity = User.Identity?.Name,
                isAuthenticated = User.Identity?.IsAuthenticated
            });
        }

        private string GenerateJwtToken(User user)
        {
            var jwtKey = _configuration["Jwt:Key"];
            if (string.IsNullOrEmpty(jwtKey))
            {
                throw new InvalidOperationException("JWT Key not found in configuration.");
            }

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()), // Fixed: Use user.Id instead of user.Username
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username), // Add username as Name claim
                new Claim(ClaimTypes.Role, user.Role)
            };
            
            // Debug: Log the role being added to JWT
            Console.WriteLine($"Adding role to JWT: '{user.Role}'");

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(120),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [HttpPost("request-otp")]
        public async Task<IActionResult> RequestOtp(OtpRequestDto otpRequestDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == otpRequestDto.Email);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            // Generate a random 6-digit OTP
            var random = new Random();
            var otp = random.Next(100000, 999999).ToString();
            user.Otp = otp;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(10);
            await _context.SaveChangesAsync();

            await _emailService.SendEmailAsync(user.Email, "Your OTP", $"Your OTP is {otp}");

            return Ok(new { message = "OTP sent to your email." });
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp(OtpVerifyDto otpVerifyDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == otpVerifyDto.Email);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.Otp != otpVerifyDto.Otp || user.OtpExpiry < DateTime.UtcNow)
            {
                return BadRequest("Invalid or expired OTP.");
            }

            user.EmailConfirmed = true;
            user.Otp = null;
            user.OtpExpiry = null;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Email verified successfully." });
        }

        [HttpPost("login-with-otp")]
        public async Task<IActionResult> LoginWithOtp(LoginWithOtpDto loginWithOtpDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == loginWithOtpDto.Email);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.Otp != loginWithOtpDto.Otp || user.OtpExpiry < DateTime.UtcNow)
            {
                return BadRequest("Invalid or expired OTP.");
            }

            user.Otp = null;
            user.OtpExpiry = null;
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            var userDto = new { user.Id, user.Username, user.Role };
            return Ok(new { token, user = userDto });
        }
    }
}
