# ☁️ Azure Deployment Configuration Guide

## 🎯 Azure URLs

### Backend
```
https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net
```

### Frontend - Cities
```
https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net
```

### Frontend - Blogs
```
https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net
```

## ✅ Changes Made

### 1. Frontend Configuration (`/frontend`)
**File**: `frontend/.env`

```env
REACT_APP_API_URL=https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api
REACT_APP_GOOGLE_CLIENT_ID=760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com
```

### 2. Frontend-Details Configuration (`/frontend-details`)
**File**: `frontend-details/.env`

```env
REACT_APP_API_URL=https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api
REACT_APP_GOOGLE_CLIENT_ID=760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com
```

### 3. Backend CORS Configuration
**File**: `CityBlogs/Program.cs`

Added Azure frontend URLs to CORS policy:
```csharp
policy.WithOrigins(
    "http://localhost:3000", 
    "http://localhost:3001", 
    "http://localhost:3002",
    "https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net",
    "https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net"
)
```

## 🚀 Deployment Steps

### Backend Deployment

#### 1. Prepare for Deployment
```bash
cd CityBlogs
dotnet publish -c Release -o ./publish
```

#### 2. Deploy to Azure
```bash
# Using Azure CLI
az webapp deployment source config-zip \
  --resource-group YourResourceGroup \
  --name backendverveism-g6f5fghjeeavawfw \
  --src ./publish.zip
```

#### 3. Configure App Settings in Azure Portal
Go to Azure Portal → App Service → Configuration → Application Settings:

```
ConnectionStrings__DefaultConnection = Your Azure SQL Connection String
Jwt__Key = your_super_secret_key_that_is_long_enough_for_security
Jwt__Issuer = CityBlogs
Jwt__Audience = CityBlogs
AzureBlobStorage__ConnectionString = Your Azure Storage Connection String
AzureBlobStorage__ContainerName = images
EmailSettings__SmtpServer = smtp.gmail.com
EmailSettings__SmtpPort = 587
EmailSettings__SenderEmail = verveism@gmail.com
EmailSettings__Username = verveism@gmail.com
EmailSettings__Password = Your App Password
Msg91Settings__AuthKey = Your MSG91 Auth Key
```

### Frontend Deployment (Cities)

#### 1. Build the Project
```bash
cd frontend
npm install
npm run build
```

#### 2. Deploy to Azure
```bash
# Using Azure Static Web Apps or App Service
az webapp deployment source config-zip \
  --resource-group YourResourceGroup \
  --name citiesverveism-hagjebh8g2eheqh2 \
  --src ./build.zip
```

#### 3. Configure Environment Variables
In Azure Portal → App Service → Configuration:
```
REACT_APP_API_URL = https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api
REACT_APP_GOOGLE_CLIENT_ID = 760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com
```

### Frontend Deployment (Blogs)

#### 1. Build the Project
```bash
cd frontend-details
npm install
npm run build
```

#### 2. Deploy to Azure
```bash
az webapp deployment source config-zip \
  --resource-group YourResourceGroup \
  --name blogsverveism-evdhfqgbgtdtbad5 \
  --src ./build.zip
```

#### 3. Configure Environment Variables
Same as Cities frontend above.

## 🔧 Post-Deployment Configuration

### 1. Database Migration
Run migrations on Azure SQL:
```bash
# From local machine with Azure SQL connection string
dotnet ef database update --connection "Your Azure SQL Connection String"
```

### 2. Verify CORS Settings
Test from browser console:
```javascript
fetch('https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api/cities')
  .then(r => r.json())
  .then(console.log)
```

### 3. Test Authentication
- Login from frontend
- Check JWT token is being sent
- Verify protected routes work

### 4. Check Azure Blob Storage
- Verify images upload correctly
- Check container permissions
- Test image URLs

## 🔍 Troubleshooting

### CORS Errors
**Issue**: "Access-Control-Allow-Origin" error

**Solution**:
1. Verify CORS origins in `Program.cs`
2. Restart Azure App Service
3. Clear browser cache

### API Connection Errors
**Issue**: Frontend can't connect to backend

**Solution**:
1. Check `.env` file has correct URL
2. Verify backend is running (visit `/api/cities`)
3. Check network tab in browser DevTools

### Authentication Issues
**Issue**: 401 Unauthorized errors

**Solution**:
1. Verify JWT settings in Azure App Settings
2. Check token expiration
3. Ensure Authorization header is sent

### Database Connection Errors
**Issue**: SQL connection fails

**Solution**:
1. Check connection string in Azure App Settings
2. Verify Azure SQL firewall rules allow Azure services
3. Test connection from Azure portal

## 📊 Monitoring

### Application Insights
Enable in Azure Portal:
1. Go to App Service → Application Insights
2. Enable Application Insights
3. View logs and metrics

### Health Checks
```bash
# Backend health
curl https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api/cities

# Frontend health
curl https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net
curl https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net
```

## 🔐 Security Checklist

- [ ] HTTPS enabled on all services
- [ ] JWT secret key is strong and secure
- [ ] Database connection string is encrypted
- [ ] API keys are in Azure Key Vault or App Settings
- [ ] CORS is restricted to specific origins
- [ ] SQL firewall rules are configured
- [ ] Blob storage has appropriate access levels
- [ ] Authentication is working correctly

## 🌐 Custom Domain (Optional)

### Add Custom Domain
1. Go to Azure Portal → App Service → Custom domains
2. Add your domain (e.g., `api.verveism.com`)
3. Configure DNS records
4. Enable SSL certificate

### Update Configuration
After adding custom domain, update:
- Frontend `.env` files with new API URL
- Backend CORS policy with new frontend URLs
- Google OAuth redirect URIs

## 📝 Environment Variables Summary

### Backend (Azure App Settings)
```
ConnectionStrings__DefaultConnection
Jwt__Key
Jwt__Issuer
Jwt__Audience
AzureBlobStorage__ConnectionString
AzureBlobStorage__ContainerName
EmailSettings__SmtpServer
EmailSettings__SmtpPort
EmailSettings__SenderEmail
EmailSettings__Username
EmailSettings__Password
Msg91Settings__AuthKey
SmsProvider
```

### Frontend (Both Apps)
```
REACT_APP_API_URL
REACT_APP_GOOGLE_CLIENT_ID
```

## 🚦 Testing Checklist

After deployment, test:

- [ ] Homepage loads correctly
- [ ] Search functionality works
- [ ] User registration works
- [ ] User login works
- [ ] Google OAuth works
- [ ] Blog creation works
- [ ] Image upload works
- [ ] Comments work
- [ ] Likes/ratings work
- [ ] Wishlist works
- [ ] Admin dashboard accessible
- [ ] All API endpoints respond
- [ ] Mobile responsiveness works

## 📞 Support

### Azure Resources
- [Azure App Service Documentation](https://docs.microsoft.com/azure/app-service/)
- [Azure SQL Database](https://docs.microsoft.com/azure/azure-sql/)
- [Azure Blob Storage](https://docs.microsoft.com/azure/storage/blobs/)

### Logs
View logs in Azure Portal:
1. App Service → Log stream
2. Application Insights → Logs
3. Diagnose and solve problems

## 🎉 Deployment Complete!

Your CityBlogs application is now running on Azure:

- **Backend API**: https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net
- **Cities Frontend**: https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net
- **Blogs Frontend**: https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net

---

**Happy Deploying! ☁️🚀**
