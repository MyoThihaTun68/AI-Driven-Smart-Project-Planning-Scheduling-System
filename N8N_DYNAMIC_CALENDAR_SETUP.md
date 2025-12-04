# How to Set Up Dynamic Google Calendar in n8n

You are correct that the standard "Google Calendar" node in n8n uses a fixed account. To make it dynamic (so it posts to the *user's* calendar), we must use the **HTTP Request** node with the user's token we saved in Supabase.

## Phase 1: Frontend Update (Completed)

I have already updated your `IntegrationsPage.tsx` to save the user's Google OAuth token to Supabase when they connect their calendar.

## Phase 2: n8n Workflow Update

You need to modify your n8n workflow to fetch this token and use it.

### Step 1: Add "Supabase - Get User Token" Node

Add this node **before** the calendar creation step (e.g., after "Calculate Schedule Time").

*   **Type**: Supabase
*   **Operation**: Get (or Get Many)
*   **Table**: `user_google_tokens`
*   **Filters**:
    *   `user_id` = `{{ $('Webhook - Project Submission').first().json.user_id }}`
*   **Return All**: Checked (or limit to 1)

### Step 2: Replace "Google Calendar" Node

Delete your existing "Google Calendar - Create Event" node and replace it with an **HTTP Request** node.

*   **Node Name**: Create Calendar Event
*   **Method**: POST
*   **URL**: `https://www.googleapis.com/calendar/v3/calendars/primary/events`
*   **Authentication**: None (Important! Do not select Google Calendar here)
*   **Headers**:
    *   `Authorization`: `Bearer {{ $('Supabase - Get User Token').first().json.access_token }}`
    *   `Content-Type`: `application/json`
*   **Body Content**: JSON
*   **Body Parameters**:

```json
{
  "summary": "{{ $json.title }}",
  "description": "Project: {{ $('Webhook - Project Submission').first().json.title }}\n\n{{ $json.description }}",
  "start": {
    "dateTime": "{{ $json.scheduled_start }}",
    "timeZone": "Asia/Yangon"
  },
  "end": {
    "dateTime": "{{ $json.scheduled_end }}",
    "timeZone": "Asia/Yangon"
  },
  "reminders": {
    "useDefault": false,
    "overrides": [
      { "method": "email", "minutes": 30 },
      { "method": "popup", "minutes": 15 }
    ]
  }
}
```

*Note: Change "Asia/Yangon" to your desired timezone if needed, or pass it dynamically.*

### Step 3: Handle Token Expiry (Optional but Recommended)

Google Access Tokens expire after 1 hour. If you want this to work reliably for offline tasks, you need to use the `refresh_token`.

However, for the MVP where the user just connected their calendar (fresh token), the above setup works fine.

## Summary of Flow

1.  **User** connects Google Calendar on Frontend -> Token saved to Supabase.
2.  **User** submits Project -> Webhook sends `user_id`.
3.  **n8n** receives `user_id`.
4.  **n8n** fetches Token from Supabase using `user_id`.
5.  **n8n** uses HTTP Request + Token to create event in **User's** calendar.
