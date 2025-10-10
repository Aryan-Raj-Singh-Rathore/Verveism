@echo off
echo ========================================
echo Installing Azure Blob Storage Package
echo ========================================
echo.

cd CityBlogs

echo Installing Azure.Storage.Blobs NuGet package...
dotnet add package Azure.Storage.Blobs

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Add your Azure connection string to appsettings.json
echo 2. See AZURE_BLOB_COMPLETE_GUIDE.md for full setup
echo.
pause
