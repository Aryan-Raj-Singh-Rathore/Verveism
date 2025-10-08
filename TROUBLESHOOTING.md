# CityBlogs Troubleshooting Guide

## Current Errors and Solutions

### 1. Google OAuth 403 Error ❌

**Error Message:**
```
accounts.google.com/gsi/status?client_id=760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com:1 
Failed to load resource: the server responded with a status of 403 ()
[GSI_LOGGER]: The given origin is not allowed for the given client ID.
```

**Root Cause:**
Your current application origin is not authorized in Google Cloud Console for the Google OAuth client ID.

**Solution:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Credentials**
3. Find your OAuth 2.0 Client ID: `760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com`
4. Click **Edit** (pencil icon)
5. Under **Authorized JavaScript origins**, add your current origin:
   - Check your browser's address bar to see the exact origin (e.g., `http://localhost:3000`, `http://localhost:3001`, etc.)
   - Click **+ ADD URI**
   - Enter the exact origin (including protocol and port)
   - Common origins to add:
     - `http://localhost:3000`
     - `http://localhost:3001`
     - `http://localhost:3002`
6. Under **Authorized redirect URIs**, add the same origins
7. Click **Save**
8. Wait 5-10 minutes for changes to propagate
9. Clear browser cache and reload the page

**Quick Check:**
- Current origins allowed in backend CORS: `http://localhost:3000`, `http://localhost:3001`, `http://localhost:3002`
- Make sure your frontend is running on one of these ports
- Make sure Google Console has the same origins configured

---

### 2. WebOTP AbortError ✅ FIXED

**Error Message:**
```
OtpVerification.tsx:29 WebOTP API error: AbortError: signal is aborted without reason
```

**Root Cause:**
React's StrictMode in development causes components to mount/unmount twice, triggering the abort controller cleanup before the WebOTP promise resolves.

**Solution Applied:**
Modified `OtpVerification.tsx` to ignore `AbortError` exceptions since they're expected during cleanup:

```typescript
.catch(err => {
  // Ignore abort errors as they're expected during cleanup
  if (err.name !== 'AbortError') {
    console.error('WebOTP API error:', err);
  }
});
```

**Status:** ✅ Fixed - Error will no longer appear in console

---

### 3. Login with OTP 404 Error ✅ FIXED

**Error Message:**
```
:5091/api/auth/login-with-otp:1 Failed to load resource: the server responded with a status of 404 (Not Found)
```

**Root Cause:**
The login response returns `contact` field (not `email`), which could be either email or phone number depending on verification method. The frontend was trying to use `response.email` which didn't exist.

**Solution Applied:**
Modified `Login.tsx` to use the correct field:

```typescript
// Before
setEmail(response.email);

// After
setEmail(response.contact || response.email);
```

**Backend Endpoint Verified:**
- ✅ Endpoint exists: `POST /api/auth/login-with-otp`
- ✅ DTO exists: `LoginWithOtpDto.cs`
- ✅ Controller method exists: `AuthController.LoginWithOtp()`

**Status:** ✅ Fixed - Should now work correctly

---

## How to Verify Fixes

### 1. Test Google OAuth
1. Ensure backend is running on port 5091
2. Ensure frontend is running on an authorized port (3000, 3001, or 3002)
3. Navigate to `/login`
4. Click "Sign in with Google"
5. Should see Google account selector (no 403 error)

### 2. Test OTP Login Flow
1. Navigate to `/login`
2. Enter username and password
3. Select verification method (Email or SMS)
4. Click "Sign In"
5. Should see OTP verification screen
6. Enter the OTP received
7. Should successfully log in without 404 error

### 3. Check Console
- No more WebOTP AbortError messages
- No more 403 errors from Google
- No more 404 errors on login-with-otp

---

## Common Issues and Solutions

### Backend Not Running
**Symptoms:** All API calls return 404 or connection refused

**Solution:**
```bash
cd CityBlogs
dotnet run
```
Should see: `Now listening on: http://localhost:5091`

### Frontend Not Running
**Symptoms:** Cannot access the application

**Solution:**
```bash
cd frontend
npm start
```
Should see: `Compiled successfully!` and browser opens to `http://localhost:3000`

### CORS Errors
**Symptoms:** Browser console shows CORS policy errors

**Solution:**
1. Check `Program.cs` has correct origins (lines 18-22)
2. Ensure frontend port matches one of the allowed origins
3. Restart backend after changing CORS configuration

### JWT Token Issues
**Symptoms:** 401 Unauthorized errors after login

**Solution:**
1. Check `appsettings.json` has valid JWT configuration
2. Ensure token is being stored in localStorage
3. Check browser DevTools > Application > Local Storage for `token` key

### Database Connection Issues
**Symptoms:** 500 errors on API calls involving database

**Solution:**
1. Check connection string in `appsettings.json`
2. Ensure SQL Server is running
3. Run migrations if needed:
   ```bash
   cd CityBlogs
   dotnet ef database update
   ```

---

## Environment Setup Checklist

### Backend (.NET)
- [ ] `appsettings.json` configured with:
  - [ ] Database connection string
  - [ ] JWT settings (Key, Issuer, Audience)
  - [ ] Twilio settings (if using SMS)
- [ ] NuGet packages restored: `dotnet restore`
- [ ] Database migrated: `dotnet ef database update`
- [ ] Running on port 5091: `dotnet run`

### Frontend (React)
- [ ] `.env` file created with:
  - [ ] `REACT_APP_API_URL=http://localhost:5091/api`
  - [ ] `REACT_APP_GOOGLE_CLIENT_ID=your-client-id`
- [ ] npm packages installed: `npm install`
- [ ] Running on port 3000/3001/3002: `npm start`

### Google OAuth
- [ ] OAuth 2.0 Client ID created in Google Cloud Console
- [ ] Authorized JavaScript origins added (matching frontend port)
- [ ] Authorized redirect URIs added (matching frontend port)
- [ ] Client ID added to frontend `.env` file

---

## Debug Commands

### Check if backend is running
```bash
curl http://localhost:5091/api/cities
```

### Check JWT token in browser console
```javascript
localStorage.getItem('token')
```

### Check user data in browser console
```javascript
JSON.parse(localStorage.getItem('user'))
```

### Test Google OAuth endpoint
```bash
curl -X POST http://localhost:5091/api/auth/google \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test-token"}'
```

---

## Contact & Support

If issues persist:
1. Check browser console for detailed error messages
2. Check backend console for server-side errors
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed
5. Try clearing browser cache and localStorage

## Recent Changes

### 2025-10-07
- ✅ Fixed WebOTP AbortError by ignoring expected abort exceptions
- ✅ Fixed login-with-otp 404 by using correct response field (`contact` instead of `email`)
- ⚠️ Google OAuth 403 requires manual fix in Google Cloud Console (add authorized origins)
