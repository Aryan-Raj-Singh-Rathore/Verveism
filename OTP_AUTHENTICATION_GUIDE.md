# OTP Authentication Implementation Guide

## ✅ What Has Been Implemented

### Backend (ASP.NET Core)
1. **User Model Updates**
   - Added `PhoneNumber`, `EmailConfirmed`, `PhoneNumberConfirmed`, `Otp`, `OtpExpiry` fields
   - Database migration applied successfully

2. **Authentication Endpoints**
   - `POST /api/auth/register` - Registers user and sends OTP
   - `POST /api/auth/login` - Validates credentials and sends OTP
   - `POST /api/auth/verify-otp` - Verifies OTP for registration
   - `POST /api/auth/login-with-otp` - Verifies OTP and returns JWT token

3. **OTP Generation**
   - 6-digit random OTP
   - 10-minute expiry time
   - Stored securely in database

4. **Email Service**
   - Mock implementation (prints OTP to console)
   - Ready to be replaced with real email service (SMTP, SendGrid, etc.)

### Frontend (React + TypeScript)
1. **OTP Verification Component**
   - 6-digit input fields
   - Auto-focus on next field
   - WebOTP API support for auto-detection
   - Error handling

2. **Updated Registration Flow**
   - Step 1: Fill registration form
   - Step 2: Enter OTP to verify email
   - Step 3: Redirected to login

3. **Updated Login Flow**
   - Step 1: Enter username/password
   - Step 2: Enter OTP to complete login
   - Step 3: Receive JWT token and access app

## 🚀 How to Test

### Registration Process

1. **Start the backend server:**
   ```bash
   cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
   dotnet run
   ```

2. **Start the frontend:**
   ```bash
   cd c:\Users\window 10\Desktop\CityBlogs\frontend
   npm start
   ```

3. **Register a new user:**
   - Go to http://localhost:3000/register
   - Fill in the form with **NEW credentials** (not used before)
   - Click "Create Account"

4. **Check backend console:**
   - Look for output like: `Sending email to user@email.com with subject 'Verify your email' and body 'Your OTP is 123456'`
   - **Copy the 6-digit OTP**

5. **Enter OTP:**
   - Enter the 6-digit code in the OTP input fields
   - Click "Verify"
   - You should see: "Email verified successfully!"
   - You'll be redirected to the login page

### Login Process

1. **Go to login page:**
   - Enter the username and password you just registered

2. **Submit the form:**
   - Backend will validate credentials
   - A new OTP will be generated

3. **Check backend console again:**
   - Look for: `Sending email to user@email.com with subject 'Your Login OTP' and body 'Your OTP is 654321'`
   - **Copy this NEW 6-digit OTP**

4. **Enter the login OTP:**
   - Enter the 6-digit code
   - Click "Verify"
   - You should be logged in and redirected to the home page

## 🐛 Common Issues and Solutions

### Issue: "A user with this username or email already exists"
**Solution:** Use completely new credentials that haven't been registered before.

### Issue: "Please verify your email first"
**Solution:** Complete the OTP verification during registration before trying to log in.

### Issue: "Invalid or expired OTP"
**Solutions:**
- Make sure you're copying the OTP from the backend console
- OTPs expire after 10 minutes
- Each OTP is unique - don't reuse registration OTP for login
- Make sure you're entering all 6 digits correctly

### Issue: Backend not starting
**Solution:** 
```bash
# Make sure the database is up to date
dotnet ef database update
```

### Issue: Frontend shows connection refused
**Solution:** Make sure the backend is running on port 5091

## 📝 OTP Codes Explained

- **Registration OTP**: Used to verify your email address after signing up
- **Login OTP**: Used as 2FA (two-factor authentication) when logging in
- **Both are different**: You cannot reuse a registration OTP for login

## 🔄 Complete Flow Diagram

```
REGISTRATION:
User fills form → Submit → Backend generates OTP → OTP shown in console
→ User enters OTP → Backend verifies → Email marked as confirmed
→ User redirected to login page

LOGIN:
User enters credentials → Submit → Backend validates → Backend generates NEW OTP
→ OTP shown in console → User enters OTP → Backend verifies
→ JWT token generated → User logged in → Redirected to home
```

## 🎯 Next Steps (Optional Enhancements)

1. **Replace Mock Email Service:**
   - Integrate with SendGrid, AWS SES, or SMTP
   - Update `MockEmailService` to send real emails

2. **Add SMS OTP:**
   - Integrate with Twilio or similar service
   - Send OTP via SMS to phone number

3. **Add Resend OTP:**
   - Allow users to request a new OTP if they didn't receive it

4. **Rate Limiting:**
   - Prevent brute-force attacks on OTP verification
   - Limit OTP generation requests

5. **Remember Device:**
   - Skip OTP for trusted devices

## 🔍 Debugging Tips

1. **Always check the backend console** for OTP values
2. **Use browser DevTools Network tab** to see API requests/responses
3. **Check browser console** for JavaScript errors
4. **Verify database state** if OTP verification fails

## ✅ Success Criteria

You know everything is working when:
- ✓ New user can register and receive OTP
- ✓ OTP verification redirects to login page
- ✓ User can log in with credentials
- ✓ Login OTP verification logs user in
- ✓ JWT token is stored and user can access protected routes
