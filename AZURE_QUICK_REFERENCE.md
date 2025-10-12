# ☁️ Azure Deployment - Quick Reference

## 🌐 Your Azure URLs

| Service | URL |
|---------|-----|
| **Backend API** | `https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net` |
| **Cities Frontend** | `https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net` |
| **Blogs Frontend** | `https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net` |

## ✅ Files Updated

### 1. Frontend Configuration
- ✅ `frontend/.env` → Updated API URL to Azure backend
- ✅ `frontend-details/.env` → Updated API URL to Azure backend

### 2. Backend Configuration
- ✅ `CityBlogs/Program.cs` → Added Azure frontend URLs to CORS

## 🚀 Quick Deploy Commands

### Backend
```bash
cd CityBlogs
dotnet publish -c Release -o ./publish
# Then deploy ./publish folder to Azure
```

### Frontend (Cities)
```bash
cd frontend
npm install
npm run build
# Then deploy ./build folder to Azure
```

### Frontend (Blogs)
```bash
cd frontend-details
npm install
npm run build
# Then deploy ./build folder to Azure
```

## 🔧 Important Notes

### Before Deploying
1. **Rebuild frontend** after changing `.env`:
   ```bash
   npm run build
   ```

2. **Restart backend** after CORS changes in Azure Portal

3. **Update Google OAuth** redirect URIs:
   - Add: `https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net`
   - Add: `https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net`

### Azure App Settings (Backend)
Must configure in Azure Portal → App Service → Configuration:
- `ConnectionStrings__DefaultConnection` (Azure SQL)
- `Jwt__Key` (Your secret key)
- `AzureBlobStorage__ConnectionString` (For images)
- `EmailSettings__*` (Email configuration)
- `Msg91Settings__AuthKey` (SMS service)

## 🧪 Quick Test

### Test Backend
```bash
curl https://backendverveism-g6f5fghjeeavawfw.centralindia-01.azurewebsites.net/api/cities
```

### Test Frontend
Open in browser:
- https://citiesverveism-hagjebh8g2eheqh2.centralindia-01.azurewebsites.net
- https://blogsverveism-evdhfqgbgtdtbad5.centralindia-01.azurewebsites.net

## 🔍 Troubleshooting

### CORS Error
1. Check `Program.cs` has correct URLs
2. Restart Azure App Service
3. Clear browser cache

### Can't Connect to API
1. Verify `.env` has correct URL
2. Rebuild frontend: `npm run build`
3. Redeploy to Azure

### 401 Unauthorized
1. Check JWT settings in Azure
2. Verify token is being sent
3. Check browser console for errors

## 📝 Checklist

- [ ] Updated `frontend/.env`
- [ ] Updated `frontend-details/.env`
- [ ] Updated `Program.cs` CORS
- [ ] Rebuilt frontend apps
- [ ] Deployed backend to Azure
- [ ] Deployed frontend apps to Azure
- [ ] Configured Azure App Settings
- [ ] Tested all endpoints
- [ ] Updated Google OAuth URIs
- [ ] Verified CORS works
- [ ] Tested authentication
- [ ] Checked image uploads

## 🎯 Next Steps

1. **Deploy Backend**:
   - Build and publish
   - Upload to Azure
   - Configure App Settings
   - Run database migrations

2. **Deploy Frontends**:
   - Build both apps
   - Upload to Azure
   - Verify environment variables

3. **Test Everything**:
   - Login/Register
   - Create blogs
   - Upload images
   - Test all features

4. **Monitor**:
   - Enable Application Insights
   - Check logs regularly
   - Monitor performance

---

**All configurations are ready for Azure deployment! 🚀**
