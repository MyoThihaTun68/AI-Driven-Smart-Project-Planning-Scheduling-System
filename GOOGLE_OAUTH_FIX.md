
# Fixing "Access blocked: App not verified" Error

This error occurs because your Google OAuth app is in testing mode and you haven't added yourself as a test user.

## Quick Fix Steps

### 1. Go to OAuth Consent Screen
1. Open [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **OAuth consent screen**

### 2. Set Publishing Status to Testing
- Make sure **Publishing status** is set to **Testing** (not Production)
- If it says "In production", click **Back to Testing**

### 3. Add Test Users
1. Scroll down to **Test users** section
2. Click **+ ADD USERS**
3. Add your email: `myothihatun004@gmail.com`
4. Click **Save**

### 4. Try Again
- Go back to your app
- Try connecting Google Calendar again
- You should now be able to authenticate

## Alternative: Skip Verification (Development Only)

If you see a warning screen during OAuth:
1. Click **Advanced** (bottom left)
2. Click **Go to FocusAgent (unsafe)**
3. Grant permissions

This is safe for your own development app.

## Important Notes

- **Testing mode** allows up to 100 test users
- Only test users can access the app
- No verification needed for testing mode
- For production (public use), you'll need Google verification (takes 1-2 weeks)

## Current Setup
- Your email: `myothihatun004@gmail.com`
- App status: Should be "Testing"
- Authorized origins: `http://localhost:5173`
- Authorized redirect URIs: `http://localhost:5173`

After adding yourself as a test user, the authentication should work immediately!
