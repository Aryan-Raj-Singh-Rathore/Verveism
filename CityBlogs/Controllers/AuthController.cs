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
            Console.WriteLine($"🔍 [REGISTER] Received registration request:");
            Console.WriteLine($"   Username: {userRegisterDto.Username}");
            Console.WriteLine($"   Email: {userRegisterDto.Email}");
            Console.WriteLine($"   PhoneNumber: '{userRegisterDto.PhoneNumber}'");
            Console.WriteLine($"   VerificationMethod: '{userRegisterDto.VerificationMethod}'");
            Console.WriteLine($"   PhoneNumber IsNullOrEmpty: {string.IsNullOrEmpty(userRegisterDto.PhoneNumber)}");
            
            try
            {
                // Check if username already exists
                var existingUsername = await _context.Users.FirstOrDefaultAsync(u => u.Username == userRegisterDto.Username);
                if (existingUsername != null)
                {
                    return BadRequest(new { message = "This username is already taken. Please choose a different username." });
                }

                // Check if email already exists
                var existingEmail = await _context.Users.FirstOrDefaultAsync(u => u.Email == userRegisterDto.Email);
                if (existingEmail != null)
                {
                    return BadRequest(new { message = "This email is already registered. Please use a different email or try logging in." });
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
                    Console.WriteLine($"[REGISTRATION SMS] Sending OTP to phone: {userRegisterDto.PhoneNumber}");
                    await _smsService.SendSmsAsync(userRegisterDto.PhoneNumber, $"Your CityBlogs verification OTP is: {otp}. Valid for 10 minutes.");
                    return Ok(new { message = "Registration successful. Please check your phone for OTP.", verificationMethod = "sms", contact = userRegisterDto.PhoneNumber });
                }
                else
                {
                    Console.WriteLine($"[REGISTRATION EMAIL] Sending OTP to email: {user.Email}");
                    Console.WriteLine($"[DEBUG] VerificationMethod: {userRegisterDto.VerificationMethod}, PhoneNumber: '{userRegisterDto.PhoneNumber}'");
                    await _emailService.SendEmailAsync(user.Email, "Verify your email", $"Your OTP is {otp}");
                    return Ok(new { message = "Registration successful. Please check your email for OTP.", verificationMethod = "email", contact = user.Email });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[REGISTER ERROR]: {ex.Message}");
                Console.WriteLine(ex.StackTrace);
                return StatusCode(500, new { message = "An unexpected error occurred during registration. Please try again later." });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UserLoginDto userLoginDto)
        {
            Console.WriteLine($"🔍 [LOGIN] Received login request:");
            Console.WriteLine($"   Username: {userLoginDto.Username}");
            Console.WriteLine($"   VerificationMethod: '{userLoginDto.VerificationMethod}'");
            
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == userLoginDto.Username);
            
            if (user != null)
            {
                Console.WriteLine($"🔍 [LOGIN] User found - PhoneNumber: '{user.PhoneNumber}' (IsEmpty: {string.IsNullOrEmpty(user.PhoneNumber)})");
            }

            if (user == null)
            {
                return Unauthorized(new { message = "No account found with this username. Please check your username or register for a new account." });
            }

            if (user.PasswordHash == null || !BCrypt.Net.BCrypt.Verify(userLoginDto.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Incorrect password. Please try again or reset your password." });
            }

            if (!user.EmailConfirmed)
            {
                return Unauthorized(new { message = "Please verify your email or phone number first. Check your inbox for the verification code." });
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
                Console.WriteLine($"[SMS] Sending OTP to phone: {user.PhoneNumber}");
                await _smsService.SendSmsAsync(user.PhoneNumber, $"Your CityBlogs login OTP is: {otp}. Valid for 10 minutes.");
                return Ok(new { message = "OTP sent to your phone. Please verify to login.", verificationMethod = "sms", contact = user.PhoneNumber });
            }
            else if (userLoginDto.VerificationMethod == "sms" && string.IsNullOrEmpty(user.PhoneNumber))
            {
                Console.WriteLine($"[SMS] User requested SMS but no phone number found for user: {user.Username}");
                return BadRequest(new { message = "SMS verification requested but no phone number is associated with your account. Please use email verification or update your profile with a phone number." });
            }
            else
            {
                if (string.IsNullOrEmpty(user.Email))
                {
                    return BadRequest(new { message = "Your account does not have an email address. Please contact support." });
                }
                Console.WriteLine($"[EMAIL] Sending OTP to email: {user.Email}");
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
                    return BadRequest(new { message = "Invalid Google authentication. Please try again." });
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
                return NotFound(new { message = "No account found with this email address." });
            }

            // Generate a random 6-digit OTP
            var random = new Random();
            var otp = random.Next(100000, 999999).ToString();
            user.Otp = otp;
            user.OtpExpiry = DateTime.UtcNow.AddMinutes(10);
            await _context.SaveChangesAsync();

            if (string.IsNullOrEmpty(user.Email))
            {
                return BadRequest(new { message = "Your account does not have an email address. Please contact support." });
            }

            await _emailService.SendEmailAsync(user.Email, "Your OTP", $"Your OTP is {otp}");

            return Ok(new { message = "OTP sent to your email." });
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp(OtpVerifyDto otpVerifyDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == otpVerifyDto.Email);
            if (user == null)
            {
                return NotFound(new { message = "No account found with this email address." });
            }

            if (user.Otp != otpVerifyDto.Otp)
            {
                return BadRequest(new { message = "Invalid OTP code. Please check the code and try again." });
            }

            if (user.OtpExpiry < DateTime.UtcNow)
            {
                return BadRequest(new { message = "This OTP has expired. Please request a new one." });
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
                return NotFound(new { message = "No account found with this email address." });
            }

            if (user.Otp != loginWithOtpDto.Otp)
            {
                return BadRequest(new { message = "Invalid OTP code. Please check the code and try again." });
            }

            if (user.OtpExpiry < DateTime.UtcNow)
            {
                return BadRequest(new { message = "This OTP has expired. Please request a new one." });
            }

            user.Otp = null;
            user.OtpExpiry = null;
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            var userDto = new { user.Id, user.Username, user.Role };
            return Ok(new { token, user = userDto });
        }

        [HttpGet("profile")]
        [Authorize]
        public async Task<IActionResult> GetUserProfile()
        {
            try
            {
                var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
                {
                    return Unauthorized(new { message = "User authentication failed." });
                }

                var user = await _context.Users
                    .Include(u => u.Blogs)
                    .Include(u => u.Likes)
                    .FirstOrDefaultAsync(u => u.Id == userId);

                if (user == null)
                {
                    return NotFound(new { message = "User not found." });
                }

                // Get user statistics safely
                var blogsCount = user.Blogs?.Count ?? 0;
                var likesGivenCount = user.Likes?.Count ?? 0;
                
                var commentsCount = 0;
                var wishlistCount = 0;
                var totalLikesReceived = 0;
                
                try
                {
                    commentsCount = await _context.Comments.CountAsync(c => c.UserId == userId);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[PROFILE] Comments count error: {ex.Message}");
                }
                
                try
                {
                    wishlistCount = await _context.Wishlists.CountAsync(w => w.UserId == userId);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[PROFILE] Wishlist count error: {ex.Message}");
                }
                
                try
                {
                    // Get total likes received on user's blogs
                    if (user.Blogs != null && user.Blogs.Any())
                    {
                        var blogIds = user.Blogs.Select(b => b.Id).ToList();
                        totalLikesReceived = await _context.Likes
                            .Where(l => blogIds.Contains(l.BlogId))
                            .CountAsync();
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[PROFILE] Likes received count error: {ex.Message}");
                }

                var profileData = new
                {
                    user.Id,
                    user.Username,
                    user.Email,
                    user.PhoneNumber,
                    user.Role,
                    user.ProfilePicture,
                    user.AuthProvider,
                    JoinedDate = (user.Blogs != null && user.Blogs.Any()) ? user.Blogs.Min(b => b.CreatedAt) : DateTime.UtcNow,
                    Statistics = new
                    {
                        BlogsWritten = blogsCount,
                        LikesGiven = likesGivenCount,
                        LikesReceived = totalLikesReceived,
                        CommentsPosted = commentsCount,
                        WishlistItems = wishlistCount
                    }
                };

                return Ok(profileData);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[PROFILE ERROR]: {ex.Message}");
                return StatusCode(500, new { message = "Failed to load profile data. Please try again later." });
            }
        }

        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateUserProfile([FromBody] UpdateProfileDto updateProfileDto)
        {
            try
            {
                var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
                {
                    return Unauthorized(new { message = "User authentication failed." });
                }

                var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
                if (user == null)
                {
                    return NotFound(new { message = "User not found." });
                }

                // Check if username is being changed and if it's already taken
                if (!string.IsNullOrEmpty(updateProfileDto.Username) && updateProfileDto.Username != user.Username)
                {
                    var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == updateProfileDto.Username && u.Id != userId);
                    if (existingUser != null)
                    {
                        return BadRequest(new { message = "This username is already taken. Please choose a different username." });
                    }
                    user.Username = updateProfileDto.Username;
                }

                // Update phone number
                if (updateProfileDto.PhoneNumber != null)
                {
                    user.PhoneNumber = string.IsNullOrWhiteSpace(updateProfileDto.PhoneNumber) ? null : updateProfileDto.PhoneNumber;
                }

                // Update profile picture
                if (updateProfileDto.ProfilePicture != null)
                {
                    user.ProfilePicture = string.IsNullOrWhiteSpace(updateProfileDto.ProfilePicture) ? null : updateProfileDto.ProfilePicture;
                }

                await _context.SaveChangesAsync();

                Console.WriteLine($"[PROFILE UPDATE] User {userId} profile updated successfully");

                return Ok(new { message = "Profile updated successfully." });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[PROFILE UPDATE ERROR]: {ex.Message}");
                return StatusCode(500, new { message = "Failed to update profile. Please try again later." });
            }
        }

        [HttpPost("test-sms")]
        public async Task<IActionResult> TestSms([FromBody] dynamic request)
        {
            try
            {
                string phoneNumber = request.phoneNumber;
                string message = request.message ?? "Test SMS from CityBlogs";
                
                Console.WriteLine($"🧪 [TEST SMS] Testing SMS to: {phoneNumber}");
                await _smsService.SendSmsAsync(phoneNumber, message);
                
                return Ok(new { message = "SMS test initiated. Check console logs for results.", phoneNumber });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ [TEST SMS] Error: {ex.Message}");
                return StatusCode(500, new { message = "SMS test failed", error = ex.Message });
            }
        }
    }
}
