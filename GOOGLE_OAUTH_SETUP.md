# Google OAuth Setup Guide

## Overview
This guide will help you set up Google OAuth authentication for the CityBlogs application.

## Prerequisites
- Google Cloud Console account
- Backend and Frontend projects set up

## Step 1: Create Google OAuth Credentials

### 1.1 Go to Google Cloud Console
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one

### 1.2 Enable Google+ API
1. Go to **APIs & Services** > **Library**
2. Search for "Google+ API"
3. Click **Enable**

### 1.3 Create OAuth 2.0 Credentials
1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in the required fields:
     - App name: `CityBlogs`
     - User support email: Your email
     - Developer contact email: Your email
   - Click **Save and Continue**
   - Skip the Scopes section (click **Save and Continue**)
   - Add test users if needed
   - Click **Save and Continue**

4. Create OAuth Client ID:
   - Application type: **Web application**
   - Name: `CityBlogs Web Client`
   - Authorized JavaScript origins:
     - `http://localhost:3000`
     - `http://localhost:3001` (if you have another port)
   - Authorized redirect URIs:
     - `http://localhost:3000`
     - `http://localhost:3001`
   - Click **Create**

5. Copy the **Client ID** (it will look like: `xxxxx.apps.googleusercontent.com`)

## Step 2: Configure Frontend

### 2.1 Install Dependencies
```bash
cd frontend
npm install
```

This will install the `@react-oauth/google` package that was added to package.json.

### 2.2 Create Environment File
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Google Client ID:
   ```
   REACT_APP_API_URL=http://localhost:5091/api
   REACT_APP_GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
   ```

## Step 3: Configure Backend

### 3.1 Restore NuGet Packages
```bash
cd CityBlogs
dotnet restore
```

This will install the `Google.Apis.Auth` package.

### 3.2 Build the Project
```bash
dotnet build
```

## Step 4: Run the Application

### 4.1 Start Backend
```bash
cd CityBlogs
dotnet run
```

The backend should start on `http://localhost:5091`

### 4.2 Start Frontend
```bash
cd frontend
npm start
```

The frontend should start on `http://localhost:3000`

## Step 5: Test Google Login

1. Navigate to `http://localhost:3000/login`
2. You should see:
   - Traditional username/password login form
   - "Or continue with" divider
   - Google Sign-In button
3. Click the Google Sign-In button
4. Select your Google account
5. You should be logged in and redirected to the home page

## How It Works

### Frontend Flow
1. User clicks "Sign in with Google" button
2. Google OAuth popup opens
3. User selects their Google account
4. Google returns an ID token (JWT)
5. Frontend sends the ID token to backend `/api/auth/google` endpoint
6. Backend validates the token and returns a JWT
7. Frontend stores the JWT and user info

### Backend Flow
1. Receives Google ID token from frontend
2. Validates the token using Google's library
3. Extracts user info (email, name, picture, Google ID)
4. Checks if user exists in database by Google ID
5. If new user:
   - Creates new user account
   - Sets AuthProvider to "google"
   - No password required
6. If existing user:
   - Updates profile picture if changed
7. Generates JWT token
8. Returns JWT and user info to frontend

## Database Changes

The User model already includes these fields for OAuth:
- `Email` - User's email from Google
- `GoogleId` - Unique Google user identifier
- `ProfilePicture` - URL to user's Google profile picture
- `AuthProvider` - "local" or "google"
- `PasswordHash` - Nullable (null for OAuth users)

## Security Notes

1. **Never commit `.env` file** - It contains your Google Client ID
2. **Client ID is public** - It's safe to expose in frontend code
3. **Token validation** - Backend validates all Google tokens
4. **HTTPS in production** - Always use HTTPS for OAuth in production
5. **Authorized domains** - Add your production domain to Google Console

## Troubleshooting

### "Google login failed" error
- Check that your Google Client ID is correct in `.env`
- Verify the frontend is running on `http://localhost:3000`
- Check browser console for detailed errors

### "Invalid Google token" error
- Ensure backend can reach Google's servers
- Check that `Google.Apis.Auth` package is installed
- Verify the token is being sent correctly

### Module not found errors
- Run `npm install` in the frontend directory
- Run `dotnet restore` in the backend directory
- Restart both servers

### CORS errors
- Check that CORS is configured in backend `Program.cs`
- Verify the frontend URL is allowed

## Additional Features

### One-Tap Sign-In
The Google button is configured with `useOneTap` which shows a popup for returning users to sign in with one click.

### Profile Pictures
User profile pictures from Google are automatically saved and can be displayed in the UI.

### Email Verification
Google accounts are already verified, so no additional email verification is needed.

## Next Steps

1. Add Google login to the Register page (optional)
2. Display user profile pictures in the navbar
3. Allow users to link/unlink Google accounts
4. Add more OAuth providers (Facebook, GitHub, etc.)
5. Implement account merging for users with same email

## Support

For issues or questions:
1. Check the browser console for errors
2. Check the backend console for errors
3. Verify all environment variables are set
4. Ensure all packages are installed
