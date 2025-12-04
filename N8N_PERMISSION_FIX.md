# Fix for "403 Forbidden" Error

The error `Request had insufficient authentication scopes` means your Google Calendar connection only had "Read Only" permission, but n8n is trying to "Write" (create) events.

## Step 1: Code Update (Completed)

I have updated `services/googleCalendarService.ts` to request full Calendar access (`https://www.googleapis.com/auth/calendar`) instead of just read-only access.

## Step 2: Re-Authenticate (Required)

For the new permission to take effect, you **MUST** reconnect your account.

1.  Go to the **Integrations** page in your Focus Agent app.
2.  Click **Disconnect**.
3.  Click **Connect**.
4.  **Important:** When the Google popup appears, make sure to **check the box** that says "See, edit, share, and permanently delete all the calendars you can access using Google Calendar".
    *   *If you don't see checkboxes, it might just ask for permission. Click "Allow".*

## Step 3: Test n8n Again

Once you have reconnected and granted the new permissions:

1.  Go back to n8n.
2.  Re-run the workflow (or just the failed node).
3.  It should now succeed because the new token in Supabase has "Write" permission.
