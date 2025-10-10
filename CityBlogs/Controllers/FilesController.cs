using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Hosting;
using CityBlogs.Services;
using Microsoft.Extensions.Configuration;
using System;
using System.IO;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class FilesController : ControllerBase
{
    private readonly IWebHostEnvironment _env;
    private readonly IAzureBlobStorageService? _blobStorageService;
    private readonly IConfiguration _configuration;
    private readonly bool _useAzureStorage;

    public FilesController(
        IWebHostEnvironment env, 
        IConfiguration configuration,
        IAzureBlobStorageService? blobStorageService = null)
    {
        _env = env;
        _configuration = configuration;
        _blobStorageService = blobStorageService;
        
        // Check if Azure Storage is configured and service is available
        _useAzureStorage = !string.IsNullOrEmpty(_configuration["AzureBlobStorage:ConnectionString"]) 
                           && _blobStorageService != null;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file selected. Please choose a file to upload." });

        if (file.Length > 5 * 1024 * 1024) // 5 MB limit
            return BadRequest(new { message = "File size exceeds the 5MB limit. Please choose a smaller image." });

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !allowedExtensions.Contains(extension))
        {
            return BadRequest(new { message = "Invalid file type. Only JPG, JPEG, PNG, GIF, and WEBP files are allowed." });
        }

        try
        {
            string fileUrl;

            if (_useAzureStorage)
            {
                // Upload to Azure Blob Storage
                fileUrl = await _blobStorageService.UploadImageAsync(file);
            }
            else
            {
                // Fallback to local storage
                var uploadsFolderPath = Path.Combine(_env.ContentRootPath, "uploads");
                if (!Directory.Exists(uploadsFolderPath))
                {
                    Directory.CreateDirectory(uploadsFolderPath);
                }

                var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
                var filePath = Path.Combine(uploadsFolderPath, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/{uniqueFileName}";
            }

            return Ok(new { url = fileUrl, storage = _useAzureStorage ? "azure" : "local" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Failed to upload image. Please try again later.", error = ex.Message });
        }
    }

    [HttpDelete("delete")]
    public async Task<IActionResult> DeleteImage([FromQuery] string imageUrl)
    {
        if (string.IsNullOrEmpty(imageUrl))
            return BadRequest(new { message = "Image URL is required." });

        try
        {
            if (_useAzureStorage && (imageUrl.Contains("blob.core.windows.net")))
            {
                // Delete from Azure Blob Storage
                var deleted = await _blobStorageService.DeleteImageAsync(imageUrl);
                return Ok(new { success = deleted, message = deleted ? "Image deleted successfully" : "Image not found" });
            }
            else
            {
                // Delete from local storage
                var fileName = Path.GetFileName(new Uri(imageUrl).LocalPath);
                var filePath = Path.Combine(_env.ContentRootPath, "uploads", fileName);
                
                if (System.IO.File.Exists(filePath))
                {
                    System.IO.File.Delete(filePath);
                    return Ok(new { success = true, message = "Image deleted successfully" });
                }
                
                return NotFound(new { success = false, message = "Image not found" });
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Failed to delete image.", error = ex.Message });
        }
    }
}
