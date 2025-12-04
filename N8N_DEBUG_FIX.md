# Fix for n8n "Extract Tasks Data" No Output

The issue is that your n8n workflow is trying to read data from `body.title` and `body.project_id`, but the data is actually at the top level (`title` and `project_id`).

## Step 1: Fix "AI Agent - Task Generator" Node

1. Open the **AI Agent - Task Generator** node.
2. Find the **Text** (Prompt) field.
3. Replace the current text with this (removing `.body`):

```text
Project Title: {{ $json.title }}

Project Description: {{ $json.description }}
```

*Note: Make sure to use the Expression editor (toggle to Expression mode) if needed, or just paste the above.*

## Step 2: Fix "Extract Tasks Data" Node

1. Open the **Extract Tasks Data** node.
2. Replace the **JavaScript Code** with this robust version:

```javascript
// Get the AI Agent output
const agentOutput = $input.first().json;

// 1. Get project_id from Webhook
// We try multiple paths to be safe (direct or inside body)
const webhookData = $('Webhook - Project Submission').first().json;
const projectId = webhookData.project_id || (webhookData.body && webhookData.body.project_id);

if (!projectId) {
  throw new Error("Project ID not found. Check Webhook input data.");
}

// 2. Extract tasks from the structured output
// The AI Agent output structure can vary, so we check multiple places
let tasks = [];

if (agentOutput.output && agentOutput.output.tasks && Array.isArray(agentOutput.output.tasks)) {
  // Standard LangChain Agent output
  tasks = agentOutput.output.tasks;
} else if (agentOutput.tasks && Array.isArray(agentOutput.tasks)) {
  // Direct output
  tasks = agentOutput.tasks;
} else if (typeof agentOutput.output === 'string') {
  // Sometimes it returns a string that needs parsing
  try {
    // Clean up markdown code blocks if present
    const cleanJson = agentOutput.output.replace(/```json\n|\n```/g, '');
    const parsed = JSON.parse(cleanJson);
    tasks = parsed.tasks || [];
  } catch (e) {
    console.log("Failed to parse string output");
  }
}

// 3. Validate tasks
if (!tasks || tasks.length === 0) {
  // If no tasks found, return a debug item so we can see what happened instead of "No Output"
  return [{
    json: {
      error: "No tasks generated",
      debug_agentOutput: agentOutput,
      debug_webhookData: webhookData
    }
  }];
}

// 4. Add project_id and status to each task
const tasksWithProjectId = tasks.map(task => ({
  ...task,
  project_id: projectId,
  status: 'pending',
  // Ensure estimated_duration is a number
  estimated_duration: Number(task.estimated_duration) || 30
}));

return tasksWithProjectId.map(task => ({ json: task }));
```

## Step 3: Fix "Calculate Schedule Time" Node

**CRITICAL: You MUST change the Mode to "Run Once for All Items"**

1. Open the **Calculate Schedule Time** node.
2. **CHANGE MODE**: Look at the top of the node settings. Change `Run Once for Each Item` -> **`Run Once for All Items`**.
   - *If you don't do this, you will get the error: "Can't use .all() here"*
3. Replace the **JavaScript Code** with this:

```javascript
// Get all tasks at once
const items = $input.all();
const returnItems = [];

// --- Configuration ---
const START_HOUR = 9;  // 9 AM
const END_HOUR = 17;   // 5 PM
const BREAK_MINUTES = 15;
// ---------------------

// Initialize start time: Tomorrow at 9 AM
let currentStartTime = new Date();
currentStartTime.setDate(currentStartTime.getDate() + 1);
currentStartTime.setHours(START_HOUR, 0, 0, 0);

for (let i = 0; i < items.length; i++) {
  const task = items[i].json;
  // Default to 60 mins if missing
  const durationMinutes = parseInt(task.estimated_duration) || 60;

  // Calculate End Time based on duration
  let endTime = new Date(currentStartTime.getTime() + (durationMinutes * 60 * 1000));

  // Check if task fits in the current day (before END_HOUR)
  const dayEnd = new Date(currentStartTime);
  dayEnd.setHours(END_HOUR, 0, 0, 0);

  // If this task pushes past 5 PM, move it to the next day at 9 AM
  if (endTime > dayEnd) {
    currentStartTime.setDate(currentStartTime.getDate() + 1);
    currentStartTime.setHours(START_HOUR, 0, 0, 0);
    
    // Recalculate End Time for the new start time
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

## Step 4: Test It

1. Save the workflow.
2. Click **Execute Workflow** (or listen for test event).
3. Go to your Focus Agent app and submit a new project.
4. Check the n8n execution.
