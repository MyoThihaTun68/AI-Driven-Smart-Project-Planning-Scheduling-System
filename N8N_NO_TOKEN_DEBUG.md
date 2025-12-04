# Fix for "No Output Data" in Supabase Node

The error shows that the "Supabase - Get User Token" node is running successfully but returning **zero items**.

This means:
1.  The node is querying the `user_google_tokens` table.
2.  It is looking for a row where `user_id` matches the user who submitted the project.
3.  **It is finding NO match.**

## Why is this happening?

Even though you reconnected your calendar, it's possible that:
1.  The `user_id` in the webhook payload doesn't match the `user_id` in the `user_google_tokens` table.
2.  OR the token wasn't actually saved to Supabase (check the browser console for errors).

## Step 1: Verify Token in Supabase (Critical)

1.  Go to your Supabase Dashboard -> Table Editor -> `user_google_tokens`.
2.  Do you see a row there?
3.  If **YES**: Check the `user_id` column. Does it match the `user_id` coming from your webhook?
4.  If **NO**: The frontend code failed to save the token.

## Step 2: Fix n8n Node Configuration

Sometimes n8n's expression resolution is tricky with arrays.

1.  Open the **Supabase - Get User Token** node.
2.  Look at the **Value** field in the Filter.
3.  Change it to this expression to be safer:

```
{{ $('Webhook - Project Submission').first().json.body.user_id || $('Webhook - Project Submission').first().json.user_id }}
```

4.  **Important:** Toggle "Always Output Data" to **ON** in the node settings (Settings tab). This prevents the workflow from stopping completely if no token is found, allowing you to debug.

## Step 3: Add Fallback Logic

If the token is missing, we shouldn't crash. We should just skip the calendar step.

1.  Keep the **Check Token Exists** node you added (Good job!).
2.  Connect the **False** (bottom) output of "Check Token Exists" directly to "Supabase - Update Project Status".
    *   *This way, if no token is found, it just marks the project as completed without adding to calendar.*

## Immediate Fix for Testing

If you just want to see it work:
1.  Go to your app.
2.  Open the browser console (F12).
3.  Disconnect and Connect Google Calendar again.
4.  Watch the console. Do you see "Error saving Google tokens"? Or any network error?
5.  If it succeeds, try the n8n workflow again.
