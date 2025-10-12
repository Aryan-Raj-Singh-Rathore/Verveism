using CityBlogs.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Security.Claims;
using System.Text;
using CityBlogs.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000", 
                "http://localhost:3001", 
                "http://localhost:3002",
                "https://gentle-desert-05b77b900.1.azurestaticapps.net",
                "https://agreeable-moss-0763c7700.1.azurestaticapps.net"
                "http://gentle-desert-05b77b900.1.azurestaticapps.net",
                "http://agreeable-moss-0763c7700.1.azurestaticapps.net"
              )
              .AllowCredentials()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo 
    { 
        Title = "CityBlogs API", 
        Version = "v1" 
    });

    // Add JWT Authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});
builder.Services.AddSingleton<IWebHostEnvironment>(builder.Environment);

// Add DbContext
builder.Services.AddDbContext<BlogContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddSingleton<IEmailService, MockEmailService>();

// Register Azure Blob Storage Service (only if configured)
try
{
    var azureConnectionString = builder.Configuration["AzureBlobStorage:ConnectionString"];
    if (!string.IsNullOrEmpty(azureConnectionString))
    {
        builder.Services.AddScoped<IAzureBlobStorageService, AzureBlobStorageService>();
        Console.WriteLine("✅ Azure Blob Storage: Configured");
    }
    else
    {
        Console.WriteLine("ℹ️  Azure Blob Storage: Not configured (using local storage)");
    }
}
catch (Exception ex)
{
    Console.WriteLine($"⚠️  Azure Blob Storage: Failed to register - {ex.Message}");
    Console.WriteLine("   Using local storage as fallback");
}

// Register HttpClient for SMS services
builder.Services.AddHttpClient();

// Register SMS Service based on configuration
var smsProvider = builder.Configuration["SmsProvider"]?.ToLower() ?? "twilio";
if (smsProvider == "msg91")
{
    builder.Services.AddSingleton<ISmsService, Msg91SimpleSmsService>();
    Console.WriteLine("🔔 SMS Provider: MSG91 (Supports Indian numbers)");
}
else
{
    builder.Services.AddSingleton<ISmsService, TwilioSmsService>();
    Console.WriteLine("🔔 SMS Provider: Twilio");
}

// Add JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrEmpty(jwtKey))
{
    throw new InvalidOperationException("JWT Key not found in configuration.");
}

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            RoleClaimType = ClaimTypes.Role,
            NameClaimType = ClaimTypes.NameIdentifier
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    
}
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "CityBlogs API v1");
    c.RoutePrefix = string.Empty; // optional: makes swagger load at root "/"
});
app.UseHttpsRedirection();

var uploadsPath = Path.Combine(builder.Environment.ContentRootPath, "uploads");
if (!Directory.Exists(uploadsPath))
{
    Directory.CreateDirectory(uploadsPath);
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(builder.Environment.ContentRootPath, "uploads")),
    RequestPath = "/uploads"
});
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
