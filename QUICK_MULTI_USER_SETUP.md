
# Quick Multi-User Calendar Setup (5 Minutes)

## Easiest Approach: Email Notifications + Single Calendar

This is the **fastest way** to add multi-user support without complex OAuth token management.

### What You Get:
✅ Tasks created in your (admin) Google Calendar
✅ Email notifications sent to each user
✅ Popup/email reminders for events
✅ Works immediately, no token storage needed

### Setup Steps:

#### 1. Add Email Notification Node in n8n

After the "Supabase - Insert Task" node, add:

**Node Name**: "Send Email - Task Created"
**Type**: Send Email (or Gmail node)

**Configuration**:
```
To: {{ $('Webhook - Project Submission').first().json.user_email }}
Subject: ✨ New Task Created: {{ $json.title }}

Email Body:
Hi there!

A new task has been created for your project "{{ $('Webhook - Project Submission').first().json.title }}":

📋 Task: {{ $json.title }}
📝 Description: {{ $json.description }}
⏱️ Duration: {{ $json.estimated_duration }} minutes
🎯 Priority: {{ $json.priority }}

This task has been added to your schedule. View all your tasks in Focus Agent.

Best regards,
Focus Agent Team
```

#### 2. Update Google Calendar Node to Add Reminders

In your existing "Google Calendar - Create Event" node, update the configuration:

```json
{
  "calendar": {
    "__rl": true,
    "mode": "id",
    "value": "primary"
  },
  "start": "={{ $now.plus(1, 'day').set({ hour: 9, minute: 0 }).toISO() }}",
  "end": "={{ $now.plus(1, 'day').set({ hour: 9, minute: 0 }).plus($json.estimated_duration, 'minutes').toISO() }}",
  "additionalFields": {
    "description": "={{ $json.description }}\n\nPriority: {{ $json.priority }}\nEstimated Duration: {{ $json.estimated_duration }} minutes",
    "summary": "={{ $json.title }}",
    "sendNotifications": true,
    "attendees": "={{ $('Webhook - Project Submission').first().json.user_email }}",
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
}
```

**Key additions**:
- `sendNotifications: true` - Sends calendar invites
- `attendees` - Adds user as attendee (they get calendar invite!)
- `reminders` - Email 30 min before, popup 15 min before

#### 3. Update Frontend to Send User Email

In `n8nService.ts`, update the `submitProject` function:

```typescript
// Get user email
const { data: { user } } = await supabase.auth.getUser();

// Send to n8n webhook
const response = await fetch(N8N_WEBHOOK_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    project_id: project.id,
    user_id: userId,
    user_email: user?.email || '', // Add this line
    title,
    description,
    file: fileData,
    timestamp: new Date().toISOString(),
  }),
});
```

#### 4. Test It!

1. Submit a project in Focus Agent
2. Check your email for task notification
3. Check your Google Calendar - user should be added as attendee
4. User will receive calendar invite with reminders

### What Users Get:

1. **Email notification** when task is created
2. **Google Calendar invite** (they can accept/decline)
3. **Email reminder** 30 minutes before task
4. **Popup reminder** 15 minutes before task
5. **View in app** - All tasks visible in Focus Agent

### Advantages:

✅ **Simple** - No token storage needed
✅ **Fast** - 5-minute setup
✅ **Reliable** - Uses your calendar (always works)
✅ **Notifications** - Users get emails and reminders
✅ **Calendar invites** - Users can add to their own calendar

### Limitations:

⚠️ Events are in YOUR calendar (not theirs)
⚠️ Users need to accept calendar invite
⚠️ All users see same calendar (if shared)

---

## For Full Multi-User Calendars

If you want each user to have events in THEIR OWN calendar, see `MULTI_USER_CALENDAR.md` for the complete implementation.

That requires:
- Storing OAuth tokens per user
- Token refresh logic
- HTTP Request instead of Google Calendar node
- More complex but better user experience

---

## Recommended: Start with Email Notifications

**Start with this simple approach**, then upgrade to full multi-user calendars later if needed.

Most users are happy with:
- Email notifications ✅
- Calendar invites ✅
- Reminders ✅
- Tasks visible in app ✅

You can always upgrade later!
