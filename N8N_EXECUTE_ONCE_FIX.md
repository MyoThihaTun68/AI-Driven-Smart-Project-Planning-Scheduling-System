# Fix for "No Output Data" & Multiple Execution Warning

You are seeing two things:
1.  **"This node runs multiple times"**: This is because the previous node ("Calculate Schedule Time") outputs 6 items (your 6 tasks). n8n tries to run "Get User Token" 6 times, once for each task.
2.  **"No output data returned"**: The query is failing to find the token.

## The Solution: Execute Once

We don't need to fetch the user token 6 times. We only need it **once** for the whole batch.

### Step 1: Change Node Settings

1.  Open the **Supabase - Get User Token** node.
2.  Click the **Settings** tab (gear icon).
3.  Toggle **Execute Once** to `ON`.
    *   *This fixes the "runs multiple times" warning and is much more efficient.*

### Step 2: Fix the Filter Logic

Since we are now executing once, we need to make sure we get the `user_id` from the **Webhook** node directly, not from the "Calculate Schedule Time" items (which might be confusing the expression).

1.  In the **Supabase - Get User Token** node (Parameters tab):
2.  Ensure the **Value** in your filter is strictly pointing to the Webhook:
    ```
    {{ $('Webhook - Project Submission').first().json.body.user_id || $('Webhook - Project Submission').first().json.user_id }}
    ```
    *   *Do NOT use $json.user_id here if possible, use the direct reference to the Webhook node.*

### Step 3: Handle "No Token Found"

If it still returns "No output data", it confirms the token is missing from the database.

1.  **Enable "Always Output Data"**: In the Settings tab of the Supabase node, turn this `ON`.
2.  **Check the Output**: When you run it, if it finds nothing, it will output an empty item.
3.  **Update "Check Token Exists" Node**:
    *   Your logic is: `access_token` is `notEmpty`.
    *   If the Supabase node returns an empty item (because of "Always Output Data"), `access_token` will be undefined.
    *   The "Check Token Exists" node will go to the **False** branch.
4.  **Connect False Branch**: Ensure the **False** output of "Check Token Exists" is connected to "Supabase - Update Project Status".

## Summary of Fixes

1.  **Supabase - Get User Token**: Set `Execute Once` = **ON**.
2.  **Supabase - Get User Token**: Set `Always Output Data` = **ON**.
3.  **Check Token Exists**: Connect `False` branch to the end node.

This ensures the workflow completes even if the token is missing, and it optimizes the database calls.
