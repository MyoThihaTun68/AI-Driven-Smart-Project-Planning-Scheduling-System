
# Multi-User Google Calendar Support

## Overview

This guide explains how to enable **multi-user calendar support** in your n8n workflow, so each user's tasks are added to their own Google Calendar.

## Problem

Currently, the n8n workflow uses a single Google Calendar account. When User A submits a project, the tasks go to your calendar, not theirs.

## Solution

We'll modify the workflow to:
1. Store each user's Google OAuth tokens in Supabase
2. Use those tokens dynamically in n8n to create events in the correct calendar
3. Add calendar event reminders/alerts

## Setup Steps

### Step 1: Run Database Migration

Execute `supabase_google_tokens.sql` in your Supabase SQL Editor to create the `user_google_tokens` table.

### Step 2: Update n8n Workflow

#### Option A: Simple Approach (Recommended for Testing)

Keep the current setup where all events go to your calendar, but add **email notifications** to users.

**Add Email Node** after "Supabase - Insert Task":

```
Node: Send Email
Type: n8n-nodes-base.emailSend

To: {{ $('Webhook - Project Submission').first().json.user_email }}
Subject: New Task Created: {{ $json.title }}
Body:
Hi!

A new task has been created for your project:

Title: {{ $json.title }}
Description: {{ $json.description }}
Estimated Duration: {{ $json.estimated_duration }} minutes
Priority: {{ $json.priority }}
Scheduled: {{ $json.scheduled_date }}

View your tasks in Focus Agent: https://your-app-url.com/projects

Best regards,
Focus Agent
```

#### Option B: Full Multi-User Calendar (Advanced)

This requires each user to connect their own Google Calendar in the Focus Agent app.

**Modified Workflow Structure:**

```
1. Webhook - Project Submission
2. Workflow Configuration
3. Supabase - Get User Google Tokens
4. Gemini AI - Generate Tasks
5. Parse AI Response
6. Split Tasks
7. Supabase - Insert Task
8. HTTP Request - Create Google Calendar Event (using user's token)
9. Supabase - Update Project Status
```

**New Node: Supabase - Get User Google Tokens**

Add this node after "Workflow Configuration":

```
Type: Supabase
Operation: Get
Table: user_google_tokens

Filter:
  user_id: {{ $('Webhook - Project Submission').first().json.user_id }}
```

**Update: Google Calendar Node**

Replace the Google Calendar node with an **HTTP Request** node:

```
Type: HTTP Request
Method: POST
URL: https://www.googleapis.com/calendar/v3/calendars/primary/events

Authentication: None (we'll use the token from Supabase)

Headers:
  Authorization: Bearer {{ $('Supabase - Get User Google Tokens').first().json.access_token }}
  Content-Type: application/json

Body (JSON):
{
  "summary": "{{ $json.title }}",
  "description": "{{ $json.description }}\n\nPriority: {{ $json.priority }}\nEstimated Duration: {{ $json.estimated_duration }} minutes",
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
      {
        "method": "email",
        "minutes": 30
      },
      {
        "method": "popup",
        "minutes": 15
      }
    ]
  }
}
```

### Step 3: Update Frontend to Save Tokens

When users connect Google Calendar in the app, we need to save their tokens.

**Update IntegrationsPage.tsx:**

```typescript
import { saveGoogleTokens } from '../services/googleCalendarService';
import { supabase } from '../services/supabaseClient';

const handleGoogleConnect = async () => {
  setIsLoading(true);
  setError(null);
  
  try {
    await authenticateGoogle();
    
    // Get the token
    const token = (window as any).gapi.client.getToken();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user && token) {
      // Save tokens to Supabase
      await saveGoogleTokens(user.id, {
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        expiry_date: token.expiry_date,
        email: user.email
      });
    }
    
    setIsGoogleConnected(true);
    setLastSynced('Just now');
  } catch (err: any) {
    console.error('Google authentication failed:', err);
    setError('Failed to connect to Google Calendar. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

### Step 4: Add Calendar Event Reminders

The HTTP Request approach above already includes reminders:
- **Email reminder**: 30 minutes before
- **Popup reminder**: 15 minutes before

You can customize these in the `reminders` section.

### Step 5: Update Project Submission to Include User Email

**Update n8nService.ts:**

```typescript
async submitProject(
  userId: string,
  title: string,
  description: string,
  fileData?: { name: string; content: string; type: string }
): Promise<ProjectSubmission> {
  try {
    // Get user email
    const { data: { user } } = await supabase.auth.getUser();
    
    // ... existing code ...
    
    // Send to n8n webhook
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project_id: project.id,
        user_id: userId,
        user_email: user?.email, // Add this
        title,
        description,
        file: fileData,
        timestamp: new Date().toISOString(),
      }),
    });
    
    // ... rest of code ...
  }
}
```

## Testing Multi-User Setup

### Test 1: Single User (You)
1. Connect your Google Calendar in Focus Agent
2. Submit a project
3. Check that tasks appear in YOUR calendar
4. Verify email/popup reminders work

### Test 2: Multiple Users
1. Have another user sign up
2. They connect their Google Calendar
3. They submit a project
4. Verify tasks go to THEIR calendar, not yours

## Reminder Options

You can customize reminders in the HTTP Request body:

```json
"reminders": {
  "useDefault": false,
  "overrides": [
    {
      "method": "email",      // or "popup", "sms"
      "minutes": 30           // minutes before event
    },
    {
      "method": "popup",
      "minutes": 15
    },
    {
      "method": "popup",
      "minutes": 5            // Last-minute reminder
    }
  ]
}
```

Available reminder methods:
- `email` - Email notification
- `popup` - Browser/mobile popup
- `sms` - SMS (if enabled in Google Calendar)

## Token Refresh Handling

Google OAuth tokens expire after 1 hour. To handle this:

**Add Token Refresh Node** (before HTTP Request):

```
Type: Code
Language: JavaScript

Code:
const userTokens = $('Supabase - Get User Google Tokens').first().json;
const now = new Date();
const expiry = new Date(userTokens.token_expiry);

// If token expired or expiring soon
if (now >= expiry || (expiry - now) < 5 * 60 * 1000) {
  // Refresh token logic here
  // You'll need to implement OAuth refresh flow
  throw new Error('Token expired - user needs to reconnect');
}

return { json: userTokens };
```

## Troubleshooting

### Events not appearing in user's calendar
- Check that user has connected Google Calendar
- Verify tokens are saved in `user_google_tokens` table
- Check n8n execution log for errors

### "Invalid credentials" error
- Token may have expired
- User needs to reconnect Google Calendar
- Check that access_token is being passed correctly

### Reminders not working
- Verify user has enabled notifications in Google Calendar settings
- Check that reminder times are valid (not negative)
- Ensure calendar API has notification permissions

## Summary

**Quick Setup (Recommended)**:
- Keep single calendar
- Add email notifications to users
- Fastest to implement

**Full Multi-User**:
- Each user's own calendar
- Requires token storage
- More complex but better UX

Choose based on your needs!
