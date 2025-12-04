
# Google Calendar Integration Setup

To enable Google Calendar integration in your Focus Agent, follow these steps:

## 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Calendar API**:
   - Go to **APIs & Services** → **Library**
   - Search for "Google Calendar API"
   - Click **Enable**

## 2. Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Configure the OAuth consent screen if prompted:
   - User Type: External
   - App name: FocusAgent
   - User support email: Your email
   - Developer contact: Your email
4. Create OAuth Client ID:
   - Application type: **Web application**
   - Name: FocusAgent Web Client
   - Authorized JavaScript origins:
     - `http://localhost:5173` (for development)
     - Add your production URL when deploying
   - Authorized redirect URIs:
     - `http://localhost:5173` (for development)
     - Add your production URL when deploying
5. Click **Create**
6. Copy the **Client ID**

## 3. Create API Key

1. In **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **API key**
3. Copy the API key
4. (Optional) Restrict the key to only Google Calendar API for security

## 4. Configure Environment Variables

Add the following to your `.env.local` file:

```env
VITE_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
VITE_GOOGLE_API_KEY=your_api_key_here
```

## 5. Restart Your Application

```bash
npm run dev
```

## Using the Integration

1. Navigate to the **Integrations** page in your app
2. Click **Connect** on the Google Calendar card
3. Sign in with your Google account and grant permissions
4. Your calendar events will now appear in the **Adaptive Schedule** on the dashboard

## Features

- **Auto-sync**: Calendar events are automatically fetched and displayed
- **Real-time updates**: Refresh button to manually sync latest events
- **Smart categorization**: Events are automatically categorized as meetings, focus time, breaks, or routine tasks
- **Status tracking**: Events show as completed, current, or upcoming based on time

## Troubleshooting

- **"Failed to connect"**: Check that your Client ID and API Key are correct
- **No events showing**: Make sure you have events in your Google Calendar for today
- **Popup blocked**: Allow popups for the authentication window
- **CORS errors**: Ensure your authorized origins are correctly configured in Google Cloud Console
