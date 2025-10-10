# 🚀 Azure Blob Storage Complete Implementation Guide

## ✅ What Has Been Implemented

### Backend Changes:
1. ✅ **AzureBlobStorageService.cs** - Complete Azure Blob Storage service
2. ✅ **FilesController.cs** - Updated with Azure support + local fallback
3. ✅ **Program.cs** - Service registration added
4. ✅ **appsettings.json** - Azure configuration section added

### Features:
- ✅ Upload images to Azure Blob Storage
- ✅ Delete images from Azure Blob Storage
- ✅ Automatic fallback to local storage if Azure not configured
- ✅ Support for JPG, JPEG, PNG, GIF, WEBP formats
- ✅ 5MB file size limit
- ✅ Unique file naming with GUID
- ✅ Public blob access for direct image URLs

---

## 📦 Step 1: Install Azure Storage NuGet Package

### Option A: Using .NET CLI (Recommended)
```bash
cd CityBlogs
dotnet add package Azure.Storage.Blobs
```

### Option B: Using Package Manager Console in Visual Studio
```powershell
Install-Package Azure.Storage.Blobs
```

### Option C: Using Visual Studio NuGet Manager
1. Right-click on **CityBlogs** project
2. Select **Manage NuGet Packages**
3. Search for **Azure.Storage.Blobs**
4. Click **Install**

---

## ☁️ Step 2: Create Azure Storage Account

### 2.1 Create Storage Account in Azure Portal

1. Go to [Azure Portal](https://portal.azure.com)
2. Click **Create a resource**
3. Search for **Storage account**
4. Click **Create**

### 2.2 Configuration Settings:
- **Subscription**: Choose your subscription
- **Resource Group**: Create new or use existing
- **Storage account name**: `verveismstorage` (must be globally unique)
- **Region**: Choose closest to your users (e.g., Central India)
- **Performance**: Standard
- **Redundancy**: LRS (Locally-redundant storage) for development

### 2.3 Click **Review + Create**, then **Create**

---

## 🔑 Step 3: Get Connection String

1. Go to your Storage Account in Azure Portal
2. In left menu, under **Security + networking**, click **Access keys**
3. Click **Show** next to **Connection string** under **key1**
4. Copy the entire connection string

**Example format:**
```
DefaultEndpointsProtocol=https;AccountName=verveismstorage;AccountKey=YOUR_KEY_HERE;EndpointSuffix=core.windows.net
```

---

## ⚙️ Step 4: Update appsettings.json

Replace the empty values in `appsettings.json`:

```json
"AzureBlobStorage": {
  "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=verveismstorage;AccountKey=YOUR_KEY;EndpointSuffix=core.windows.net",
  "StorageAccountUrl": "https://verveismstorage.blob.core.windows.net",
  "ContainerName": "images"
}
```

### Important:
- Replace `YOUR_KEY` with your actual key
- Replace `verveismstorage` with your storage account name
- The container `images` will be created automatically

---

## 🧪 Step 5: Test the Implementation

### 5.1 Start the Backend
```bash
cd CityBlogs
dotnet run
```

### 5.2 Test Upload Endpoint

Using Postman or curl:
```bash
POST http://localhost:5000/api/files/upload
Content-Type: multipart/form-data
Body: file (select an image)
```

**Expected Response:**
```json
{
  "url": "https://verveismstorage.blob.core.windows.net/images/abc123.jpg",
  "storage": "azure"
}
```

### 5.3 Test Delete Endpoint
```bash
DELETE http://localhost:5000/api/files/delete?imageUrl=YOUR_IMAGE_URL
```

---

## 🔄 Step 6: Migration from Local Storage (Optional)

If you have existing images in the `uploads/` folder:

### 6.1 Upload Existing Images to Azure

Create a migration script or use Azure Storage Explorer:

1. Download [Azure Storage Explorer](https://azure.microsoft.com/features/storage-explorer/)
2. Connect to your storage account
3. Navigate to the `images` container
4. Upload all files from `uploads/` folder

### 6.2 Update Database URLs

Run SQL script to update image URLs:
```sql
-- Update blog cover images
UPDATE Blogs 
SET CoverImageUrl = REPLACE(CoverImageUrl, 
    'http://localhost:5000/uploads/', 
    'https://verveismstorage.blob.core.windows.net/images/')
WHERE CoverImageUrl LIKE 'http://localhost:5000/uploads/%';

-- Update city images
UPDATE CityImages 
SET ImageUrl = REPLACE(ImageUrl, 
    'http://localhost:5000/uploads/', 
    'https://verveismstorage.blob.core.windows.net/images/')
WHERE ImageUrl LIKE 'http://localhost:5000/uploads/%';
```

---

## 🎯 How It Works

### Upload Flow:
1. User uploads image via frontend
2. Backend checks if Azure is configured
3. **If Azure configured**: Upload to Azure Blob Storage → Return Azure URL
4. **If not configured**: Upload to local `uploads/` folder → Return local URL
5. Frontend receives URL and displays image

### Delete Flow:
1. User deletes image
2. Backend checks if URL is Azure URL
3. **If Azure URL**: Delete from Azure Blob Storage
4. **If local URL**: Delete from local `uploads/` folder

---

## 🔒 Security Best Practices

### 1. Use Environment Variables (Production)
Instead of hardcoding in `appsettings.json`, use:

```bash
# Set environment variable
export AzureBlobStorage__ConnectionString="your-connection-string"
```

### 2. Use Azure Key Vault (Recommended for Production)
```csharp
builder.Configuration.AddAzureKeyVault(
    new Uri($"https://{keyVaultName}.vault.azure.net/"),
    new DefaultAzureCredential());
```

### 3. Enable CORS on Storage Account
In Azure Portal → Storage Account → Resource sharing (CORS):
- Allowed origins: `http://localhost:3000,http://localhost:3001`
- Allowed methods: `GET, POST, DELETE`
- Allowed headers: `*`

---

## 📊 Benefits of Azure Blob Storage

✅ **Scalability**: Handle millions of images
✅ **Performance**: Fast global CDN delivery
✅ **Reliability**: 99.9% uptime SLA
✅ **Cost-effective**: Pay only for what you use
✅ **Security**: Encrypted at rest and in transit
✅ **Backup**: Automatic geo-redundancy options
✅ **No server storage**: Saves disk space

---

## 💰 Pricing Estimate

**For small to medium apps:**
- Storage: ~$0.02 per GB/month
- Operations: ~$0.004 per 10,000 operations
- Data transfer: First 100 GB free

**Example monthly cost for 10GB storage + 100K operations:**
- Storage: $0.20
- Operations: $0.04
- **Total: ~$0.24/month** 💵

---

## 🐛 Troubleshooting

### Error: "Azure Blob Storage connection string is not configured"
**Solution**: Add connection string to `appsettings.json`

### Error: "The remote name could not be resolved"
**Solution**: Check internet connection and storage account name

### Error: "403 Forbidden"
**Solution**: Verify connection string and access keys

### Images not loading in frontend
**Solution**: Check CORS settings on storage account

---

## 🎉 You're All Set!

Your application now supports Azure Blob Storage with automatic fallback to local storage. Images will be stored in the cloud and served globally with high performance!

### Next Steps:
1. Install NuGet package: `dotnet add package Azure.Storage.Blobs`
2. Add Azure connection string to `appsettings.json`
3. Test upload/delete functionality
4. Deploy to production with environment variables

---

## 📞 Need Help?

- Azure Storage Documentation: https://docs.microsoft.com/azure/storage/
- Azure Storage Explorer: https://azure.microsoft.com/features/storage-explorer/
- Pricing Calculator: https://azure.microsoft.com/pricing/calculator/
