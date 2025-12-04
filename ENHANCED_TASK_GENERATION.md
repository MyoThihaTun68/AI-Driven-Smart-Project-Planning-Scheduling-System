# Enhanced Task Generation with Personal Rules & Duration Alignment

## Overview
This guide implements two major enhancements:
1. **Personal Rules Integration**: Use user's rules from Supabase to generate personalized tasks
2. **Duration Alignment**: Ensure generated tasks fill the entire project duration (start to end date)

---

## Part 1: Personal Rules Integration

### Step 1: Update n8n Workflow - Add "Fetch User Rules" Node

**Node Type**: Supabase (Get All)
**Position**: After "Webhook - Project Submission", before "AI Agent - Generate Tasks"

**Configuration**:
- **Operation**: Get All
- **Table**: `rules`
- **Filters**:
  - Condition: `user_id` equals `{{ $('Webhook - Project Submission').first().json.body.user_id || $('Webhook - Project Submission').first().json.user_id }}`
  - AND `is_enabled` equals `true`
- **Settings**: 
  - Execute Once: `ON`
  - Always Output Data: `ON`

### Step 2: Update "AI Agent - Generate Tasks" Prompt

Replace the existing prompt with this enhanced version:

**User Prompt** (Text field):
```
Project Title: {{ $json.body.title || $json.title }}

Start Date: {{ $json.body.start_date || $json.start_date }}
End Date: {{ $json.body.end_date || $json.end_date }}

User's Personal Rules:
{{ $('Supabase - Fetch User Rules').all().map(item => `- ${item.json.description}`).join('\n') }}

Context: The user has provided a project with specific start and end dates. Please break this down into actionable tasks that MUST span the entire duration from start to end date.
```

**System Message** (Update the existing one):
```
You are a project planning assistant that analyzes projects and generates detailed task lists based on the user's personal rules and preferences.

CRITICAL REQUIREMENTS:
1. The tasks MUST fill the ENTIRE duration from Start Date to End Date
2. If the project duration is 7 days, generate enough tasks to span all 7 working days
3. Consider the user's Personal Rules when generating tasks
4. Respect user preferences mentioned in their rules (e.g., meeting times, focus blocks, work hours)

Your task is to:
1. Analyze the provided project title, start/end dates, and user's personal rules
2. Break down the project into MULTIPLE specific, actionable tasks
3. Generate ENOUGH tasks to fill the entire project duration
4. Estimate realistic durations for each task in minutes
5. Assign priority levels (low, medium, high) based on task importance and user rules
6. Identify any task dependencies

DURATION CALCULATION:
- Calculate working days between start and end date (assume 8 hours/day, 5 days/week)
- Generate tasks that collectively use this available time
- For a 7-day project (5 working days = 40 hours), generate tasks totaling ~35-40 hours

For each task, provide:
- A clear, concise title
- A detailed description of what needs to be done
- Estimated duration in minutes (be realistic, considering user's rules)
- Priority level (low, medium, or high)
- Dependencies (list of other task titles that must be completed first, or empty array if none)

IMPORTANT RULES:
- Generate AT LEAST 5-10 tasks for any project
- For longer projects (7+ days), generate 10-20 tasks
- Each task should be completable in a single work session (30-240 minutes)
- Return ONLY a valid JSON object in this exact format:

{
  "tasks": [
    {
      "title": "Task title",
      "description": "Task description",
      "estimated_duration": 60,
      "priority": "high",
      "dependencies": []
    }
  ]
}

Do not include any markdown formatting, code blocks, or additional text. Return only the raw JSON object with multiple tasks that fill the project duration.
```

---

## Part 2: Duration Alignment Fix

### Step 3: Update "Calculate Schedule Time" Node

Replace the JavaScript code with this enhanced version:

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
const END_HOUR = 17;   // 5 PM (8 hours per day)
const BREAK_MINUTES = 15;
const HOURS_PER_DAY = END_HOUR - START_HOUR; // 8 hours
const MINUTES_PER_DAY = HOURS_PER_DAY * 60; // 480 minutes
// ---------------------

// Calculate available working days
function getWorkingDays(startDate, endDate) {
  let count = 0;
  let current = new Date(startDate);
  const end = new Date(endDate);
  
  while (current <= end) {
    const dayOfWeek = current.getDay();
    // Count Monday (1) to Friday (5)
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

// Initialize start time from project start_date
let currentStartTime = new Date(projectStartDate || new Date());
// If start date is weekend, move to next Monday
while (currentStartTime.getDay() === 0 || currentStartTime.getDay() === 6) {
  currentStartTime.setDate(currentStartTime.getDate() + 1);
}
currentStartTime.setHours(START_HOUR, 0, 0, 0);

// Parse project end date
let projectDeadline = new Date(projectEndDate || currentStartTime);
projectDeadline.setHours(END_HOUR, 0, 0, 0);

// Calculate total available working minutes
const workingDays = getWorkingDays(currentStartTime, projectDeadline);
const totalAvailableMinutes = workingDays * MINUTES_PER_DAY;

// Calculate total task duration
const totalTaskMinutes = items.reduce((sum, item) => {
  return sum + (parseInt(item.json.estimated_duration) || 60);
}, 0);

// Log for debugging
console.log(`Working Days: ${workingDays}`);
console.log(`Available Minutes: ${totalAvailableMinutes}`);
console.log(`Total Task Minutes: ${totalTaskMinutes}`);

// Warn if tasks don't fill the duration
if (totalTaskMinutes < totalAvailableMinutes * 0.7) {
  console.warn(`WARNING: Tasks only use ${Math.round(totalTaskMinutes / totalAvailableMinutes * 100)}% of available time`);
}

for (let i = 0; i < items.length; i++) {
  const task = items[i].json;
  const durationMinutes = parseInt(task.estimated_duration) || 60;

  // Calculate End Time based on duration
  let endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));

  // Check if task fits in the current day (before END_HOUR)
  const dayEnd = new Date(currentStartTime);
  dayEnd.setHours(END_HOUR, 0, 0, 0);

  // If this task pushes past 5 PM, move it to the next working day at 9 AM
  if (endTime > dayEnd) {
    // Move to next day
    currentStartTime.setDate(currentStartTime.getDate() + 1);
    
    // Skip weekends
    while (currentStartTime.getDay() === 0 || currentStartTime.getDay() === 6) {
      currentStartTime.setDate(currentStartTime.getDate() + 1);
    }
    
    currentStartTime.setHours(START_HOUR, 0, 0, 0);
    
    // Recalculate End Time for the new start time
    endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));
  }

  // Check if task exceeds project deadline
  if (endTime > projectDeadline) {
    console.warn(`Warning: Task "${task.title}" scheduled beyond project deadline`);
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

**Node Settings**:
- Mode: `Run Once for All Items`
- Always Output Data: `ON`

---

## Part 3: Display Tasks in Dashboard

### Step 4: Create "Next Best Action" Integration

Update `App.tsx` to fetch and display generated tasks from n8n in the dashboard.

**Add new state**:
```typescript
const [nextBestActions, setNextBestActions] = useState<GeneratedTask[]>([]);
```

**Add fetch function**:
```typescript
const loadNextBestActions = async () => {
  if (!session?.user?.id) return;
  
  try {
    // Get all user's tasks that are scheduled for today or upcoming
    const { data, error } = await supabase
      .from('generated_tasks')
      .select('*, project_submissions!inner(user_id)')
      .eq('project_submissions.user_id', session.user.id)
      .in('status', ['pending', 'scheduled'])
      .order('scheduled_start', { ascending: true })
      .limit(5);
    
    if (error) throw error;
    setNextBestActions(data || []);
  } catch (error) {
    console.error('Error loading next actions:', error);
  }
};

useEffect(() => {
  if (session) {
    loadNextBestActions();
    // Refresh every 30 seconds
    const interval = setInterval(loadNextBestActions, 30000);
    return () => clearInterval(interval);
  }
}, [session]);
```

### Step 5: Update ActionCard to Show Generated Tasks

Modify the dashboard to show the first task from `nextBestActions` instead of the hardcoded `INITIAL_ACTION`.

**In the dashboard render**:
```typescript
// Use the first generated task if available, otherwise use current action
const displayAction = nextBestActions.length > 0 
  ? {
      id: nextBestActions[0].id,
      title: nextBestActions[0].title,
      reasoning: nextBestActions[0].description,
      status: 'pending' as const,
      suggestedDuration: nextBestActions[0].estimated_duration,
      isMicroStep: false
    }
  : currentAction;

<ActionCard
  action={displayAction}
  onComplete={() => {
    if (nextBestActions.length > 0) {
      // Mark task as completed
      n8nService.updateTaskStatus(nextBestActions[0].id, 'completed');
      // Reload actions
      loadNextBestActions();
    }
    handleActionComplete();
  }}
  onSnooze={handleActionSnooze}
  onSkip={handleActionSkip}
  onBreakDown={handleBreakDown}
/>
```

---

## Testing Checklist

1. ✅ Create some personal rules in the Rules page
2. ✅ Submit a project with 7-day duration
3. ✅ Verify n8n fetches user rules
4. ✅ Verify AI generates 10-20 tasks (not just 3-5)
5. ✅ Verify tasks are scheduled across all 7 days
6. ✅ Verify tasks respect user's personal rules
7. ✅ Verify tasks appear in "Your Next Best Action" on dashboard
8. ✅ Verify completing a task loads the next one

---

## Expected Behavior

**Before**: 7-day project → 6 tasks → scheduled in 2 days
**After**: 7-day project → 15 tasks → scheduled across 5 working days (full 7-day span)

**Before**: Tasks ignore user preferences
**After**: Tasks consider user's rules (e.g., "No meetings before 10 AM" → tasks scheduled accordingly)
