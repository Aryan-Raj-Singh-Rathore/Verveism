using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.Extensions.Configuration;

namespace CityBlogs.Services
{
    public interface IAzureBlobStorageService
    {
        Task<string> UploadImageAsync(IFormFile file, string containerName = "images");
        Task<bool> DeleteImageAsync(string imageUrl, string containerName = "images");
        Task<Stream> DownloadImageAsync(string blobName, string containerName = "images");
        string GetImageUrl(string blobName, string containerName = "images");
    }

    public class AzureBlobStorageService : IAzureBlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;
        private readonly IConfiguration _configuration;
        private readonly string _storageAccountUrl;

        public AzureBlobStorageService(IConfiguration configuration)
        {
            _configuration = configuration;
            var connectionString = _configuration["AzureBlobStorage:ConnectionString"];
            _storageAccountUrl = _configuration["AzureBlobStorage:StorageAccountUrl"];

            if (string.IsNullOrEmpty(connectionString))
            {
                throw new InvalidOperationException("Azure Blob Storage connection string is not configured.");
            }

            _blobServiceClient = new BlobServiceClient(connectionString);
        }

        public async Task<string> UploadImageAsync(IFormFile file, string containerName = "images")
        {
            if (file == null || file.Length == 0)
            {
                throw new ArgumentException("File is empty or null");
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            
            if (!allowedExtensions.Contains(extension))
            {
                throw new ArgumentException($"File type {extension} is not allowed. Allowed types: {string.Join(", ", allowedExtensions)}");
            }

            // Create container if it doesn't exist
            var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            await containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob);

            // Generate unique blob name
            var blobName = $"{Guid.NewGuid()}{extension}";
            var blobClient = containerClient.GetBlobClient(blobName);

            // Set content type
            var blobHttpHeaders = new BlobHttpHeaders
            {
                ContentType = file.ContentType
            };

            // Upload file
            using (var stream = file.OpenReadStream())
            {
                await blobClient.UploadAsync(stream, new BlobUploadOptions
                {
                    HttpHeaders = blobHttpHeaders
                });
            }

            // Return the full URL
            return blobClient.Uri.ToString();
        }

        public async Task<bool> DeleteImageAsync(string imageUrl, string containerName = "images")
        {
            try
            {
                if (string.IsNullOrEmpty(imageUrl))
                {
                    return false;
                }

                // Extract blob name from URL
                var uri = new Uri(imageUrl);
                var blobName = Path.GetFileName(uri.LocalPath);

                var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);
                var blobClient = containerClient.GetBlobClient(blobName);

                return await blobClient.DeleteIfExistsAsync();
            }
            catch
            {
                return false;
            }
        }

        public async Task<Stream> DownloadImageAsync(string blobName, string containerName = "images")
        {
            var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            var blobClient = containerClient.GetBlobClient(blobName);

            var response = await blobClient.DownloadAsync();
            return response.Value.Content;
        }

        public string GetImageUrl(string blobName, string containerName = "images")
        {
            if (string.IsNullOrEmpty(blobName))
            {
                return string.Empty;
            }

            // If it's already a full URL, return it
            if (blobName.StartsWith("http://") || blobName.StartsWith("https://"))
            {
                return blobName;
            }

            // Construct the full URL
            return $"{_storageAccountUrl}/{containerName}/{blobName}";
        }
    }
}
