# Azure Blob Storage Setup Guide

## 1. Azure Configuration

### Add to `appsettings.json`:
```json
{
  "AzureBlobStorage": {
    "ConnectionString": "YOUR_AZURE_STORAGE_CONNECTION_STRING",
    "StorageAccountUrl": "https://yourstorageaccount.blob.core.windows.net",
    "ContainerName": "images"
  }
}
```

### Get Connection String from Azure Portal:
1. Go to Azure Portal (portal.azure.com)
2. Navigate to your Storage Account
3. Go to "Access keys" under Security + networking
4. Copy "Connection string" from key1 or key2

## 2. Install NuGet Package

Run in Package Manager Console:
```bash
dotnet add package Azure.Storage.Blobs
```

## 3. Register Service in Program.cs

Add this line in `Program.cs`:
```csharp
builder.Services.AddScoped<IAzureBlobStorageService, AzureBlobStorageService>();
```

## 4. Update Controllers

Replace file upload logic in controllers with:
```csharp
private readonly IAzureBlobStorageService _blobService;

// In constructor
public YourController(IAzureBlobStorageService blobService)
{
    _blobService = blobService;
}

// Upload image
var imageUrl = await _blobService.UploadImageAsync(file);

// Delete image
await _blobService.DeleteImageAsync(oldImageUrl);
```

## 5. Frontend Configuration

Images will be served directly from Azure Blob Storage URLs.
No changes needed in frontend - URLs will be absolute Azure URLs.

## 6. Migration from Local Storage

To migrate existing images:
1. Upload all files from `uploads/` folder to Azure Blob Storage
2. Update database image URLs to Azure URLs
3. Run migration script (see below)

## 7. Benefits

✅ Scalable storage
✅ CDN integration ready
✅ Automatic backups
✅ Global distribution
✅ No server disk space usage
✅ Better performance
