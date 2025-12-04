
# n8n Workflow Fixes

## Issues Found in Your Workflow

### 1. ✅ Webhook URL - Already Configured
Your webhook URL is correct: `https://aaa123.app.n8n.cloud/webhook-test/project-task-generator`

### 2. ⚠️ Google Calendar Scheduling Issue
**Problem**: All tasks are scheduled at the same time using `$now`

**Current Code** (in Google Calendar node):
```
start: {{ $now.plus($json.estimated_duration, 'minutes').toISO() }}
end: {{ $now.plus($json.estimated_duration * 2, 'minutes').toISO() }}
```

**Fix**: Update the Google Calendar node with better scheduling logic

## Required Fixes

### Fix 1: Update Google Calendar Node

Replace the **Google Calendar - Create Event** node parameters with:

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
    "summary": "={{ $json.title }}"
  }
}
```

This will:
- Schedule all tasks starting tomorrow at 9 AM
- Each task duration is based on estimated_duration
- Includes priority and duration in description

### Fix 2: Add Sequential Scheduling (Optional but Recommended)

To schedule tasks one after another instead of all at 9 AM, add a new **Code** node before Google Calendar:

**Node Name**: "Calculate Schedule Time"
**Position**: Between "Supabase - Insert Task" and "Google Calendar - Create Event"

**Code**:
```javascript
// Get all items (tasks)
const items = $input.all();

// Start time: Tomorrow at 9 AM
let currentTime = new Date();
currentTime.setDate(currentTime.getDate() + 1);
currentTime.setHours(9, 0, 0, 0);

// Process each task and calculate its time slot
const scheduledItems = items.map((item, index) => {
  const task = item.json;
  
  // If not the first task, add previous task's duration
  if (index > 0) {
    const previousDuration = items[index - 1].json.estimated_duration || 60;
    currentTime = new Date(currentTime.getTime() + previousDuration * 60000);
    
    // Add 15-minute break between tasks
    currentTime = new Date(currentTime.getTime() + 15 * 60000);
  }
  
  const startTime = new Date(currentTime);
  const endTime = new Date(currentTime.getTime() + (task.estimated_duration || 60) * 60000);
  
  return {
    json: {
      ...task,
      scheduled_start: startTime.toISOString(),
      scheduled_end: endTime.toISOString()
    }
  };
});

return scheduledItems;
```

Then update **Google Calendar** node to use:
```
start: {{ $json.scheduled_start }}
end: {{ $json.scheduled_end }}
```

### Fix 3: Add Gemini API Key

In the **Workflow Configuration** node, replace the placeholder:

```
<__PLACEHOLDER_VALUE__Your Gemini API Key__>
```

With your actual Gemini API key from your `.env` file.

## Step-by-Step Update Instructions

### Option A: Quick Fix (Minimal Changes)

1. Open your n8n workflow
2. Click on **Google Calendar - Create Event** node
3. Update the **start** field to:
   ```
   {{ $now.plus(1, 'day').set({ hour: 9, minute: 0 }).toISO() }}
   ```
4. Update the **end** field to:
   ```
   {{ $now.plus(1, 'day').set({ hour: 9, minute: 0 }).plus($json.estimated_duration, 'minutes').toISO() }}
   ```
5. Click **Save**
6. Activate the workflow

### Option B: Full Fix (Sequential Scheduling)

1. Open your n8n workflow
2. Add a new **Code** node between "Supabase - Insert Task" and "Google Calendar"
3. Name it: "Calculate Schedule Time"
4. Paste the sequential scheduling code above
5. Update Google Calendar to use `scheduled_start` and `scheduled_end`
6. Update connections:
   - Supabase → Calculate Schedule Time → Google Calendar
7. Click **Save**
8. Activate the workflow

## Testing Your Workflow

1. Make sure the workflow is **Active** in n8n
2. Go to your Focus Agent app
3. Navigate to **AI Projects** page
4. Submit a test project:
   ```
   Title: Test Project
   Description: Create a simple website with 3 pages: home, about, and contact
   ```
5. Check n8n execution log
6. Verify tasks appear in your app
7. Check Google Calendar for scheduled events

## Troubleshooting

### Tasks not appearing in app
- Check Supabase connection in n8n
- Verify table names match exactly: `project_submissions` and `generated_tasks`
- Check n8n execution log for errors

### Calendar events not created
- Verify Google Calendar OAuth is connected in n8n
- Check if you have calendar write permissions
- Review the execution log

### Gemini AI not generating tasks
- Verify API key is correct
- Check API quota limits
- Test the HTTP Request node manually

## Current Workflow Status

✅ Webhook configured correctly
✅ Supabase connection set up
✅ Gemini AI integration ready
⚠️ Google Calendar scheduling needs update (use fixes above)
⚠️ Add your Gemini API key to Workflow Configuration node

Once you apply these fixes, your workflow will be fully functional!
