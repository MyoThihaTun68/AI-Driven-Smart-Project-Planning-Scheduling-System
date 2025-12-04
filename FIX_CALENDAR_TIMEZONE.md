# Fix: Google Calendar Showing Wrong Times

## Problem
Your calendar shows:
- "4:00 PM - 4:45 PM" 
- "5:45 PM - 6:45 PM"
- etc.

But you want:
- "9:00 AM - 9:45 AM"
- "10:45 AM - 11:45 AM"
- etc.

## Root Cause
The n8n workflow is sending times in **UTC** format, but Google Calendar is displaying them in **Myanmar Time (UTC+6:30)**.

Example:
- n8n sends: `09:00:00.000Z` (9 AM UTC)
- Google shows: `3:30 PM` (9 AM + 6.5 hours = 3:30 PM Myanmar Time)

## Solution

The times being sent are actually **already in Myanmar time**, but they have a `.000Z` suffix which tells Google Calendar they're in UTC.

### Option 1: Remove the Timezone Indicator (Recommended)

In your **"Create Calendar Event (Dynamic)"** node, the times should be sent **without** the `Z` suffix and **with** the timezone specified.

Update the node's JSON body to use this format:

```json
{
  "summary": "...",
  "description": "...",
  "start": {
    "dateTime": "{{ $('Supabase - Insert Task').item.json.scheduled_start.slice(0, -5) }}",
    "timeZone": "Asia/Yangon"
  },
  "end": {
    "dateTime": "{{ $('Supabase - Insert Task').item.json.scheduled_end.slice(0, -5) }}",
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

**Key Change**: `.slice(0, -5)` removes the `.000Z` from the end of the timestamp.

### Option 2: Use a Code Node to Convert Times

Add a new **Code** node between "Supabase - Insert Task" and "Create Calendar Event":

```javascript
const items = $input.all();

return items.map(item => {
  // Remove the Z suffix and milliseconds
  const scheduledStart = item.json.scheduled_start.replace('.000Z', '');
  const scheduledEnd = item.json.scheduled_end.replace('.000Z', '');
  
  return {
    json: {
      ...item.json,
      scheduled_start: scheduledStart,
      scheduled_end: scheduledEnd
    }
  };
});
```

## Quick Test

After applying the fix:
1. Create a new test project
2. Check the calendar
3. Times should now show as:
   - 9:00 AM - 9:45 AM ✓
   - 10:00 AM - 10:30 AM ✓
   - etc.

## Why This Works

- **Before**: `2025-12-04T09:00:00.000Z` → Google sees "Z" (UTC) → Adds 6.5 hours → Shows 3:30 PM
- **After**: `2025-12-04T09:00:00` + `timeZone: "Asia/Yangon"` → Google knows it's already Myanmar time → Shows 9:00 AM

The `.slice(0, -5)` removes `.000Z` from the end, so Google Calendar treats it as local time in the specified timezone.
