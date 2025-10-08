# Error Fixes Guide

## Summary of Errors Fixed

### 1. ✅ WebOTP API Errors (FIXED)
**Error**: `AbortError: signal is aborted without reason` and `InvalidStateError: OTP retrieval timed out`

**Cause**: WebOTP API was logging errors to console when timing out or being aborted during component cleanup.

**Fix Applied**: Updated both OtpVerification components to silently handle expected errors (AbortError and InvalidStateError) while only logging unexpected errors.

**Files Modified**:
- `frontend-details/src/components/OtpVerification.tsx`
- `frontend/src/components/auth/OtpVerification.tsx`

---

### 2. ⚠️ Google Sign-In 403 Error (REQUIRES MANUAL FIX)
**Error**: `Failed to load resource: the server responded with a status of 403` and `The given origin is not allowed for the given client ID`

**Cause**: The Google OAuth Client ID is not configured to allow requests from `http://localhost:3000` (or your current origin).

**Solution**: You need to add your origin to the Google Cloud Console:

#### Steps to Fix:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to: **APIs & Services** → **Credentials**
4. Find your OAuth 2.0 Client ID: `760635353521-2p5ve4vla1n59ggaqtbtc3h7i69vmjcm.apps.googleusercontent.com`
5. Click on it to edit
6. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000` (for development)
   - `http://localhost:3001` (if using different port)
   - Your production domain when deploying
7. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000` (for development)
   - Your production domain when deploying
8. Click **Save**
9. Wait 5-10 minutes for changes to propagate
10. Clear browser cache and try again

**Alternative**: If you don't have access to this Google Cloud project, you can:
- Create your own Google OAuth Client ID
- Update the `.env` file with your new Client ID:
  ```
  REACT_APP_GOOGLE_CLIENT_ID=your-new-client-id.apps.googleusercontent.com
  ```

---

### 3. ⚠️ 404 Error on `/api/auth/login-with-otp` (NEEDS VERIFICATION)
**Error**: `POST http://localhost:5091/api/auth/login-with-otp 404 (Not Found)`

**Cause**: Backend server might not be running or the endpoint is not accessible.

**Backend Endpoint Exists**: ✅ Confirmed in `AuthController.cs` line 304-325

**Solution**: Verify backend is running:

#### Steps to Verify:
1. **Check if backend is running**:
   ```powershell
   # Navigate to backend directory
   cd "c:\Users\window 10\Desktop\CityBlogs\CityBlogs"
   
   # Run the backend
   dotnet run
   ```

2. **Verify the endpoint is accessible**:
   ```powershell
   # Test if API is responding
   curl http://localhost:5091/api/auth/whoami
   ```

3. **Check for CORS issues** - Ensure your backend has CORS configured for `http://localhost:3000`

4. **Verify the backend is listening on port 5091**

---

## Testing the Fixes

### Test WebOTP Fix:
1. Open browser console (F12)
2. Navigate to login page
3. Enter credentials and submit
4. You should NO LONGER see:
   - ❌ `WebOTP API error: AbortError: signal is aborted without reason`
   - ❌ `WebOTP API error: InvalidStateError: OTP retrieval timed out`

### Test Google Sign-In:
1. After configuring Google Cloud Console (see steps above)
2. Navigate to register page
3. Click "Sign up with Google"
4. You should NO LONGER see:
   - ❌ `Failed to load resource: the server responded with a status of 403`
   - ❌ `The given origin is not allowed for the given client ID`

### Test Login with OTP:
1. Ensure backend is running on port 5091
2. Navigate to login page
3. Enter valid credentials
4. Submit form to receive OTP
5. Enter OTP and verify
6. You should NO LONGER see:
   - ❌ `POST http://localhost:5091/api/auth/login-with-otp 404 (Not Found)`

---

## Quick Start Commands

### Start Backend:
```powershell
cd "c:\Users\window 10\Desktop\CityBlogs\CityBlogs"
dotnet run
```

### Start Frontend (frontend-details):
```powershell
cd "c:\Users\window 10\Desktop\CityBlogs\frontend-details"
npm start
```

---

## Additional Notes

- **WebOTP API** is an optional browser feature that auto-fills OTP from SMS. It's normal for it to timeout if no SMS is received.
- **Google Sign-In** requires proper configuration in Google Cloud Console. This is a one-time setup.
- **Backend must be running** before testing login/register functionality.
- Both frontend folders exist (`frontend` and `frontend-details`). Make sure you're running the correct one.

---

## Status Summary

| Issue | Status | Action Required |
|-------|--------|-----------------|
| WebOTP Errors | ✅ Fixed | None - Code updated |
| Google OAuth 403 | ⚠️ Needs Config | Configure Google Cloud Console |
| Login OTP 404 | ⚠️ Needs Verification | Start backend server |

---

## Need Help?

If issues persist:
1. Check browser console for new errors
2. Check backend console for errors
3. Verify all environment variables are set correctly
4. Clear browser cache and localStorage
5. Restart both frontend and backend servers
