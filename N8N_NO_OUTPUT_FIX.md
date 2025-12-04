# Fix for "No Output Data Returned" in n8n

The error **"No output data returned"** at the "Supabase - Get User Token" node means that n8n could not find any tokens for the user who submitted the project.

This is expected because you just added the "Save Token" feature, but you probably haven't re-connected your calendar yet to actually save the token to the database.

## Step 1: Fix the Data (Frontend)

1.  Go to your Focus Agent app (Integrations page).
2.  If it says "Connected", click **Disconnect**.
3.  Click **Connect** again and go through the Google login flow.
    *   *This will trigger the new code we just added to save the token to Supabase.*
4.  (Optional) Check your Supabase table `user_google_tokens` to confirm a row was created.

## Step 2: Fix n8n Workflow (Optional but Recommended)

To prevent the workflow from crashing if a user hasn't connected their calendar, you can enable "Always Output Data".

1.  Open the **Supabase - Get User Token** node.
2.  Click the **Settings** tab (or the gear icon).
3.  Toggle **Always Output Data** to `ON`.
4.  Now, add an **If** node after it to check if a token was found.

**However, for your immediate test:**
Just doing **Step 1** (Reconnecting in the UI) is the fastest fix. Once the token is in the database, the n8n node will find it and proceed successfully.
