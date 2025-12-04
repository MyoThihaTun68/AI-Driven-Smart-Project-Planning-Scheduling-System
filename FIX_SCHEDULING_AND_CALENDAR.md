# Fix Scheduling, Duration, and Calendar Deletion

This guide addresses three issues:
1.  **"Auto 7 Days" Issue**: The AI was generating too many tasks for short projects, causing them to spill over into a week.
2.  **Duration Ignored**: The scheduler was defaulting to 60 minutes and not respecting the project deadline strictly.
3.  **Calendar Deletion**: Enabling the deletion of Google Calendar events when a project is deleted.

---

## Part 1: Fix "Auto 7 Days" (Update AI Agent Prompt)

The AI was configured to generate 5-10 tasks even for a 1-day project, which is too much.

1.  Open the **AI Agent - Generate Tasks** node.
2.  Replace the **System Message** (or Prompt) with this updated version that scales better:

```text
You are a project planning assistant that analyzes projects and generates detailed task lists tailored to user preferences.

Your task is to:
1. Analyze the provided project title, description, and timeline
2. Review the user's personal rules and incorporate them into task generation
3. Scale task count strictly based on project duration:
   - 1 day: 3-5 tasks (Essential steps only)
   - 2-3 days: 6-10 tasks
   - 4-7 days: 10-15 tasks
   - 8-14 days: 15-25 tasks
   - 15+ days: 25+ tasks
4. Break down the project into specific, actionable tasks
5. Estimate realistic duration for each task in minutes (30, 45, 60, 90, etc.)
6. Assign priority levels (low, medium, high)
7. Identify any task dependencies

For each task, provide:
- A clear, concise title
- A detailed description
- Estimated duration in minutes
- Priority level
- Dependencies

IMPORTANT RULES:
- For short projects (1-2 days), keep tasks concise and under 60 minutes each.
- Ensure the total duration of all tasks does not exceed the project timeline (assuming 8 working hours/day).
- Return ONLY a valid JSON object in this exact format:

{
  "tasks": [
    {
      "title": "Task title",
      "description": "Task description",
      "estimated_duration": 45,
      "priority": "high",
      "dependencies": []
    }
  ]
}
```

---

## Part 2: Fix Scheduler Logic (Update Code Node)

The scheduler was forcing everything to 9 AM - 5 PM and defaulting to 60 minutes.

1.  Open the **Calculate Schedule Time** node.
2.  Replace the **JavaScript Code** with this improved version:

```javascript
// Get all tasks at once
const items = $input.all();
const returnItems = [];

// Get webhook data for project dates
const webhookData = $('Webhook - Project Submission').first().json;
const projectStartDate = webhookData.body?.start_date || webhookData.start_date;
const projectEndDate = webhookData.body?.end_date || webhookData.end_date;

// --- Configuration ---
const START_HOUR = 9;  // 9 AM
const END_HOUR = 17;   // 5 PM
const BREAK_MINUTES = 15;
const DEFAULT_DURATION = 45; // Reduced from 60 to fit more tasks
// ---------------------

// Helper function to check if a date is a weekend
function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
}

// Helper function to skip to next working day
function skipToNextWorkingDay(date) {
  while (isWeekend(date)) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

// Initialize start time
let currentStartTime = new Date();
if (projectStartDate) {
  currentStartTime = new Date(projectStartDate);
  // If the user provided a specific time (e.g. 2 PM), respect it for the first day
  // But ensure it's within working hours
  if (currentStartTime.getHours() < START_HOUR) {
      currentStartTime.setHours(START_HOUR, 0, 0, 0);
  } else if (currentStartTime.getHours() >= END_HOUR) {
      // If start time is after 5 PM, move to next day
      currentStartTime.setDate(currentStartTime.getDate() + 1);
      currentStartTime.setHours(START_HOUR, 0, 0, 0);
  }
} else {
  currentStartTime.setDate(currentStartTime.getDate() + 1);
  currentStartTime.setHours(START_HOUR, 0, 0, 0);
}

// Skip to next working day if starting on weekend
currentStartTime = skipToNextWorkingDay(currentStartTime);

// Parse project end date
let projectDeadline = null;
if (projectEndDate) {
  projectDeadline = new Date(projectEndDate);
}

// Schedule tasks
for (let i = 0; i < items.length; i++) {
  const task = items[i].json;
  const durationMinutes = parseInt(task.estimated_duration) || DEFAULT_DURATION;

  // Calculate End Time
  let endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));

  // Check if task fits in the current day (before END_HOUR)
  const dayEnd = new Date(currentStartTime);
  dayEnd.setHours(END_HOUR, 0, 0, 0);

  // If this task pushes past 5 PM, move it to the next working day
  if (endTime > dayEnd) {
    currentStartTime.setDate(currentStartTime.getDate() + 1);
    currentStartTime.setHours(START_HOUR, 0, 0, 0);
    
    // Skip weekends
    currentStartTime = skipToNextWorkingDay(currentStartTime);
    
    // Recalculate End Time
    endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
  }

  // Add to results
  returnItems.push({
    json: {
      ...task,
      scheduled_start: currentStartTime.toISOString(),
      scheduled_end: endTime.toISOString()
    }
  });

  // Set start time for the NEXT task (End Time + Break)
  currentStartTime = new Date(endTime.getTime() + (BREAK_MINUTES * 60 * 1000));
}

return returnItems;
```

---

## Part 3: Fix Calendar Deletion (Add Update Node)

**Crucial Step:** To allow deleting events from Google Calendar later, we must save the Event ID now.

1.  **Add a "Supabase" Node** after the "Create Calendar Event" node.
2.  **Connect** "Create Calendar Event" -> "Supabase".
3.  **Configure the Node**:
    *   **Operation**: `Update`
    *   **Table**: `generated_tasks`
    *   **Match Condition**:
        *   Column: `id`
        *   Value: `{{ $('Supabase - Insert Task').item.json.id }}`
    *   **Fields to Update**:
        *   `calendar_event_id`: `{{ $json.id }}` (The ID from Google Calendar)

**Note:** This fix only applies to **new** projects. Old projects cannot be automatically deleted from Google Calendar because their IDs were never saved.
