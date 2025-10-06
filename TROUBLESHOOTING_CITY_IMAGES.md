# Troubleshooting: City Images Not Showing

## Issue
City hero carousel is not visible on city pages.

## Possible Causes & Solutions

### 1. No Images Added Yet
**Check:** Have you added images to the city?

**Solution:**
1. Login as Admin
2. Go to Admin Dashboard → Manage Cities
3. Click on the city to expand
4. Add at least one image
5. Refresh the city page

### 2. Backend Not Running
**Check:** Is the backend API running?

**Test:**
```bash
# Check if backend is running
curl http://localhost:5091/api/cities
```

**Solution:**
```bash
cd CityBlogs
dotnet run
```

### 3. Database Migration Not Applied
**Check:** Did you run the migration?

**Solution:**
```bash
cd CityBlogs
dotnet ef database update
```

### 4. API Not Returning Images
**Check:** Open browser console (F12) and look for logs

**What to look for:**
```
All cities: [...]
Current city: {...}
City images: [...]
```

**If images array is empty or undefined:**
- Backend might not be including images in response
- Check CitiesController.cs includes `.Include(c => c.Images)`

### 5. Frontend API Type Mismatch
**Check:** Ensure City interface includes images

**File:** `frontend/src/services/api.ts`
```typescript
export interface City {
  id: number;
  name: string;
  images: CityImage[];  // ← This should be present
}
```

## Quick Test Steps

### Step 1: Verify Backend
```bash
# Terminal 1 - Start backend
cd CityBlogs
dotnet run

# Terminal 2 - Test API
curl http://localhost:5091/api/cities
```

**Expected Response:**
```json
[
  {
    "id": 1,
    "name": "Mumbai",
    "images": [
      {
        "id": 1,
        "imageUrl": "https://example.com/image.jpg",
        "displayOrder": 1
      }
    ]
  }
]
```

### Step 2: Verify Frontend
```bash
cd frontend
npm start
```

1. Open browser console (F12)
2. Navigate to a city page
3. Look for console logs:
   - "All cities: [...]"
   - "Current city: {...}"
   - "City images: [...]"

### Step 3: Add Test Images

**Option A: Via Admin UI**
1. Login as Admin
2. Admin Dashboard → Manage Cities
3. Click city → Add Image
4. Use a test URL: `https://images.unsplash.com/photo-1570168007204-dfb528c6958f`

**Option B: Via API**
```bash
# Get your admin token first (login as admin)
TOKEN="your-admin-token-here"

# Add image to city ID 1
curl -X POST http://localhost:5091/api/cities/1/images \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f",
    "displayOrder": 1
  }'
```

**Option C: Direct Database**
```sql
-- Add test image to city
INSERT INTO CityImages (ImageUrl, DisplayOrder, CityId)
VALUES ('https://images.unsplash.com/photo-1570168007204-dfb528c6958f', 1, 1);
```

## Debugging Checklist

- [ ] Backend is running (dotnet run)
- [ ] Frontend is running (npm start)
- [ ] Database migration applied (dotnet ef database update)
- [ ] At least one city exists
- [ ] At least one image added to the city
- [ ] Browser console shows city data with images
- [ ] No errors in browser console
- [ ] No errors in backend terminal

## Common Errors

### Error: "Cannot read property 'images' of undefined"
**Cause:** City data not loaded yet
**Solution:** Component already handles this with conditional rendering

### Error: "404 Not Found" for images
**Cause:** Invalid image URLs
**Solution:** Use valid, publicly accessible image URLs

### Error: "401 Unauthorized" when adding images
**Cause:** Not logged in as admin
**Solution:** Login with admin credentials

## Expected Behavior

### When Images Exist:
- Hero carousel shows at top of city page
- Images auto-rotate every 5 seconds
- Navigation arrows visible
- Dot indicators at bottom
- Image counter shows (e.g., "2 / 5")
- City name overlaid on images

### When No Images:
- Gradient background shown
- City name displayed in center
- Text: "Explore the beauty of this city"

## Test Image URLs

Use these free image URLs for testing:

```
https://images.unsplash.com/photo-1570168007204-dfb528c6958f
https://images.unsplash.com/photo-1477959858617-67f85cf4f1df
https://images.unsplash.com/photo-1514565131-fce0801e5785
https://images.unsplash.com/photo-1449824913935-59a10b8d2000
https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b
```

## Still Not Working?

1. **Clear browser cache:** Ctrl+Shift+Delete
2. **Restart backend:** Stop and run `dotnet run` again
3. **Restart frontend:** Stop and run `npm start` again
4. **Check browser console:** Look for any errors
5. **Check backend logs:** Look for any errors in terminal

## Contact Points

If issue persists, check:
1. Browser console logs
2. Backend terminal output
3. Database has CityImages table
4. API response includes images array
