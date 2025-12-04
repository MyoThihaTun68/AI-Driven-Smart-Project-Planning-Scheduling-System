# Fix Google Calendar Integration

## ✅ Quick Fix Applied

I've updated the code to:
1. **Skip Google API initialization on page load** - This prevents the 403 error
2. **Only initialize when connecting** - Google API loads only when you click "Connect"
3. **Check connection from Supabase only** - The button state is determined by database records

## Current Status

After the migration and code updates:
- ✅ Database schema fixed (user_id is now UUID)
- ✅ RLS policies updated
- ✅ Connection check works without Google API errors
- ✅ Button should now show "Disconnect" if you're connected

## How to Test

1. **Refresh your app**
2. **Check the browser console** (F12) - You should see:
   ```
   [Integrations] Current user: [your-user-id]
   [Integrations] Checked Google Tokens for user: [user-id] {access_token: "...", ...}
   [Integrations] ✅ Connection found - button should show DISCONNECT
   ```
3. **The button should now show "Disconnect"**

## Optional: Fix Google API Key (For Future)

If you want to properly configure the Google API key to avoid the 403 error:

### Step 1: Go to Google Cloud Console
1. Visit: https://console.cloud.google.com/
2. Select your project

### Step 2: Enable Calendar API
1. Go to **APIs & Services** > **Library**
2. Search for "Google Calendar API"
3. Click **Enable**

### Step 3: Configure API Key Restrictions
1. Go to **APIs & Services** > **Credentials**
2. Find your API key (the one in your .env file)
3. Click **Edit**
4. Under **API restrictions**:
   - Select "Restrict key"
   - Check "Google Calendar API"
5. Click **Save**

### Step 4: Add Authorized Domains
1. In the same API key settings
2. Under **Application restrictions**:
   - Select "HTTP referrers"
   - Add: `http://localhost:*/*`
   - Add: `https://yourdomain.com/*` (if deployed)
3. Click **Save**

## Troubleshooting

If the button still shows "Connect":
1. Check browser console for the logs
2. Run this SQL in Supabase to verify data:
   ```sql
   SELECT * FROM user_google_tokens WHERE user_id = auth.uid();
   ```
3. Make sure you're logged in to the app
4. Try hard refresh (Ctrl+Shift+R)
