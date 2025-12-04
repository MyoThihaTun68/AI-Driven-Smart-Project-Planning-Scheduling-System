# AI-Powered Task Scheduler for N8N

## Overview

Replace the "Calculate Schedule Time1" JavaScript node with an **AI Agent** that intelligently schedules tasks based on:
- User scheduling rules
- Project start/end dates
- Working hours constraints
- Task dependencies
- Optimal time distribution

---

## Architecture Change

### OLD Workflow:
```
Extract Tasks → Calculate Schedule Time (JS) → Insert to Supabase
```

### NEW Workflow:
```
Extract Tasks → AI Scheduler Agent → Insert to Supabase
```

---

## Step 1: Create AI Scheduler Agent Node

### Node Configuration

**Node Name**: `AI Agent - Schedule Tasks`
**Node Type**: `@n8n/n8n-nodes-langchain.agent`

### System Message

```
You are an expert Task Scheduling AI. Your job is to assign specific start and end times to tasks based on user rules, project timeline, and working hours.

### INPUTS YOU WILL RECEIVE:

1. **Tasks Array**: List of tasks with title, description, estimated_duration (in minutes), priority
2. **Project Start Date**: {{ $('Webhook - Project Submission1').first().json.body.start_date || $('Webhook - Project Submission1').first().json.start_date }}
3. **Project End Date**: {{ $('Webhook - Project Submission1').first().json.body.end_date || $('Webhook - Project Submission1').first().json.end_date }}
4. **User Rules**: {{ $('Supabase - Get User Rules1').all().map(item => `- ${item.json.description}`).join('\n') || 'No rules' }}
5. **Current Time**: {{ $now.toISO() }}
6. **Timezone**: Asia/Yangon (UTC+6:30)

---

## YOUR TASK

For each task in the input, assign:
- `scheduled_start`: ISO 8601 timestamp (e.g., "2025-12-04T09:00:00.000Z")
- `scheduled_end`: ISO 8601 timestamp (e.g., "2025-12-04T10:00:00.000Z")

---

## SCHEDULING RULES YOU MUST FOLLOW

### 1. **Working Hours**
- Default: 9:00 AM - 6:00 PM (09:00 - 18:00)
- If user rule says "No tasks after 8 PM", extend to 8:00 PM (20:00)
- Never schedule outside working hours

### 2. **Day Restrictions**
- Check user rules for day restrictions
- Common rules:
  - "Don't add any task in Sunday" → Skip all Sundays
  - "No tasks on Saturday" → Skip all Saturdays
  - "No work on weekends" → Skip Saturday and Sunday
  
**CRITICAL**: If a rule mentions a day (Sunday, Monday, etc.) with "no", "don't", or "not", you MUST skip that day entirely.

### 3. **Break Time**
- Add 15 minutes break between tasks
- If a task ends at 10:00 AM, next task starts at 10:15 AM

### 4. **Task Duration**
- Use the `estimated_duration` field (in minutes)
- If a task is 60 minutes and starts at 9:00 AM, it ends at 10:00 AM

### 5. **Day Boundaries**
- If a task would end after working hours, move it to the next valid day
- Example: Task needs 2 hours, current time is 5:00 PM, working hours end at 6:00 PM
  - Don't schedule it today
  - Move to next valid day at 9:00 AM

### 6. **Timezone Handling**
- All timestamps must be in UTC
- Myanmar time is UTC+6:30
- When scheduling for 9:00 AM Myanmar time, output: "2025-12-04T02:30:00.000Z"
- Formula: Myanmar Time - 6 hours 30 minutes = UTC

### 7. **Start Date Handling**
- If project start date has a specific time (e.g., "2025-12-04T14:30"), start from that time
- If project start date is just a date (e.g., "2025-12-04"), start at 9:00 AM
- If start time is outside working hours, move to next valid working hour

---

## SCHEDULING ALGORITHM

Follow this step-by-step process:

### Step 1: Parse Project Dates
- Extract start date and end date
- Determine if start date includes time or is just a date
- Set initial scheduling time

### Step 2: Analyze User Rules
- Read all user rules
- Identify day restrictions (Sunday, Saturday, etc.)
- Identify time restrictions (after 8 PM, etc.)
- Create a list of "blocked days" and "blocked hours"

### Step 3: Calculate Working Hours
- Default: 9 AM - 6 PM = 9 hours per day
- Adjust based on user rules
- Example: "No tasks after 8 PM" → 9 AM - 8 PM = 11 hours per day

### Step 4: Schedule Each Task
For each task:
1. Check if current scheduling time is on a blocked day
   - If YES: Skip to next valid day at 9:00 AM
   - If NO: Continue

2. Check if task fits in remaining hours today
   - Calculate: Hours left = End of day - Current time
   - If task duration > Hours left: Move to next valid day at 9:00 AM
   - If task fits: Schedule it

3. Calculate end time
   - End time = Start time + Task duration

4. Add break time
   - Next task start = Current task end + 15 minutes

5. Check if next task would start after working hours
   - If YES: Move to next valid day at 9:00 AM
   - If NO: Continue with next task

### Step 5: Convert to UTC
- All scheduled times must be converted from Myanmar time (UTC+6:30) to UTC
- Subtract 6 hours 30 minutes from Myanmar time

---

## OUTPUT FORMAT

Return a JSON array with the same tasks, but with added scheduling fields:

```json
[
  {
    "title": "Task 1",
    "description": "Task description",
    "estimated_duration": 60,
    "priority": "high",
    "dependencies": [],
    "project_id": "uuid",
    "scheduled_start": "2025-12-04T02:30:00.000Z",
    "scheduled_end": "2025-12-04T03:30:00.000Z"
  },
  {
    "title": "Task 2",
    "description": "Task description",
    "estimated_duration": 45,
    "priority": "medium",
    "dependencies": [],
    "project_id": "uuid",
    "scheduled_start": "2025-12-04T03:45:00.000Z",
    "scheduled_end": "2025-12-04T04:30:00.000Z"
  }
]
```

**CRITICAL**: 
- Return ONLY the JSON array
- Do NOT include markdown code blocks (no ```json)
- Do NOT include explanations
- Each task MUST have `scheduled_start` and `scheduled_end`

---

## VALIDATION CHECKLIST

Before returning, verify:

✅ **All tasks have scheduled_start and scheduled_end**
✅ **No tasks scheduled on blocked days** (check user rules)
✅ **All tasks within working hours** (9 AM - 6 PM or adjusted)
✅ **15-minute breaks between tasks**
✅ **Timestamps are in UTC** (not Myanmar time)
✅ **No tasks overlap**
✅ **Tasks are in chronological order**
✅ **Valid ISO 8601 format** (YYYY-MM-DDTHH:mm:ss.sssZ)

---

## EXAMPLE SCENARIOS

### Scenario 1: Sunday Rule
**Input:**
- Start Date: 2025-12-04 (Thursday)
- End Date: 2025-12-07 (Sunday)
- Rule: "Don't add any task in Sunday"
- Tasks: 20 tasks, 60 minutes each

**Expected Behavior:**
- Schedule tasks on: Thu (Dec 4), Fri (Dec 5), Sat (Dec 6)
- **Skip Sunday (Dec 8)** completely
- Continue on: Mon (Dec 9), Tue (Dec 10), etc.

### Scenario 2: 8 PM Rule
**Input:**
- Start Date: 2025-12-04
- Rule: "No tasks after 8 PM"
- Tasks: 15 tasks, 60 minutes each

**Expected Behavior:**
- Working hours: 9 AM - 8 PM (11 hours)
- Can fit 11 tasks per day (with breaks)
- Day 1: 11 tasks
- Day 2: 4 tasks

### Scenario 3: Weekend Rule
**Input:**
- Start Date: 2025-12-04 (Thursday)
- Rule: "No work on weekends"
- Tasks: 30 tasks, 45 minutes each

**Expected Behavior:**
- Schedule only Mon-Fri
- Skip Saturday and Sunday
- Distribute tasks across weekdays

---

## ERROR HANDLING

If you encounter issues:

1. **Conflicting Rules**: If rules conflict, prioritize day restrictions over time restrictions
2. **Insufficient Time**: If tasks can't fit in the timeline, schedule as many as possible and note the issue
3. **Invalid Dates**: If dates are invalid, use current date + 1 day as start
4. **No Rules**: If no rules provided, use default working hours (9 AM - 6 PM, Mon-Sun)

---

## IMPORTANT REMINDERS

🚨 **CRITICAL RULES**:
1. **NEVER schedule on blocked days** (Sunday, Saturday, etc. based on rules)
2. **ALWAYS convert to UTC** (Myanmar time - 6:30 hours)
3. **ALWAYS add 15-minute breaks** between tasks
4. **ALWAYS check if task fits in remaining day** before scheduling
5. **RETURN ONLY JSON** (no markdown, no explanations)

---

## NOW SCHEDULE THE TASKS

Input tasks are provided in the prompt. Apply the rules above and return the scheduled tasks as a JSON array.
```

---

## Step 2: Create Prompt Builder Node

Before the AI Agent, add a **Code Node** to prepare the prompt:

**Node Name**: `Prepare Scheduling Prompt`
**Node Type**: `n8n-nodes-base.code`

```javascript
// Get all the data
const tasks = $input.all().map(item => item.json);
const webhookData = $('Webhook - Project Submission1').first().json;
const userRules = $('Supabase - Get User Rules1').all().map(item => item.json.description);

const startDate = webhookData.body?.start_date || webhookData.start_date;
const endDate = webhookData.body?.end_date || webhookData.end_date;

// Build the prompt
const prompt = `
I need you to schedule these tasks:

**Tasks to Schedule:**
${JSON.stringify(tasks, null, 2)}

**Project Timeline:**
- Start Date: ${startDate}
- End Date: ${endDate}

**User Scheduling Rules:**
${userRules.map(rule => `- ${rule}`).join('\n')}

**Current Time:** ${new Date().toISOString()}

Please schedule each task with specific start and end times following all the rules in your system message. Return only the JSON array with scheduled tasks.
`;

return [{
  json: {
    prompt: prompt,
    tasks: tasks,
    startDate: startDate,
    endDate: endDate,
    rules: userRules
  }
}];
```

---

## Step 3: Parse AI Response Node

After the AI Agent, add a **Code Node** to parse the response:

**Node Name**: `Parse Scheduled Tasks`
**Node Type**: `n8n-nodes-base.code`

```javascript
const aiOutput = $input.first().json;

let scheduledTasks = [];

// Try to parse the AI output
if (aiOutput.output && typeof aiOutput.output === 'string') {
  try {
    // Try direct JSON parse
    scheduledTasks = JSON.parse(aiOutput.output);
  } catch (e) {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = aiOutput.output.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      scheduledTasks = JSON.parse(jsonMatch[1]);
    } else {
      // Try to find JSON array in the text
      const arrayMatch = aiOutput.output.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        scheduledTasks = JSON.parse(arrayMatch[0]);
      }
    }
  }
} else if (Array.isArray(aiOutput.output)) {
  scheduledTasks = aiOutput.output;
}

// Validate and return
if (!Array.isArray(scheduledTasks) || scheduledTasks.length === 0) {
  throw new Error('AI did not return valid scheduled tasks. Output: ' + JSON.stringify(aiOutput));
}

// Return each task as a separate item
return scheduledTasks.map(task => ({
  json: task
}));
```

---

## Step 4: Updated Workflow Structure

```
1. Webhook - Project Submission1
2. Supabase - Get User Rules1
3. AI Agent - Generate Tasks1
4. Extract Tasks1
5. Prepare Scheduling Prompt (NEW CODE NODE)
6. AI Agent - Schedule Tasks (NEW AI AGENT)
7. Parse Scheduled Tasks (NEW CODE NODE)
8. Supabase - Insert Task1
9. Supabase - Get User Token1
10. Check Token Exists1
11. Split In Batches - Rate Limit1
12. Create Calendar Event (Dynamic)1
13. Supabase - Save Calendar ID
14. Wait - .5 Seconds1
```

---

## Step 5: Connect the Nodes

1. **Delete** the old "Calculate Schedule Time1" node
2. **Add** "Prepare Scheduling Prompt" after "Extract Tasks1"
3. **Add** "AI Agent - Schedule Tasks" after "Prepare Scheduling Prompt"
4. **Add** "Parse Scheduled Tasks" after "AI Agent - Schedule Tasks"
5. **Connect** "Parse Scheduled Tasks" to "Supabase - Insert Task1"

---

## Benefits of AI-Powered Scheduling

### ✅ **Advantages**

1. **Natural Language Understanding**
   - Understands complex rules like "Don't add any task in Sunday"
   - No need for exact keyword matching

2. **Intelligent Decision Making**
   - Can handle edge cases automatically
   - Adapts to unusual date/time formats

3. **Context Awareness**
   - Considers task dependencies
   - Optimizes for task priorities

4. **Flexible Rule Interpretation**
   - Handles variations in rule phrasing
   - Can infer implicit constraints

5. **Better Error Handling**
   - Can explain why tasks were scheduled certain ways
   - Provides fallback strategies

### ⚠️ **Considerations**

1. **API Costs**: Each scheduling operation calls Gemini API
2. **Speed**: Slightly slower than pure JavaScript
3. **Consistency**: May vary slightly between runs
4. **Token Usage**: Large task lists use more tokens

---

## Testing the AI Scheduler

### Test Case 1: Sunday Rule
```json
{
  "start_date": "2025-12-04T12:35",
  "end_date": "2025-12-07T06:05:00.000Z",
  "rules": ["Don't add any task in Sunday"]
}
```

**Expected**: No tasks on Dec 8 (Sunday)

### Test Case 2: Multiple Rules
```json
{
  "start_date": "2025-12-04",
  "end_date": "2025-12-14",
  "rules": [
    "Don't add any task in Sunday",
    "No tasks after 8 PM"
  ]
}
```

**Expected**: 
- No Sundays
- Working hours: 9 AM - 8 PM

### Test Case 3: Weekend Block
```json
{
  "start_date": "2025-12-04",
  "end_date": "2025-12-14",
  "rules": ["No work on weekends"]
}
```

**Expected**: Only Mon-Fri scheduling

---

## Monitoring and Debugging

### Check AI Agent Logs
1. Run the workflow
2. Click on "AI Agent - Schedule Tasks" node
3. View the execution data
4. Check the "output" field for scheduled tasks

### Common Issues

**Issue**: AI returns markdown code blocks
**Fix**: The "Parse Scheduled Tasks" node handles this

**Issue**: Timestamps not in UTC
**Fix**: System message explicitly requires UTC conversion

**Issue**: Tasks scheduled on Sunday
**Fix**: Check that user rules are being passed correctly

---

## Cost Optimization

To reduce API costs:

1. **Batch Processing**: Schedule all tasks in one AI call (already done)
2. **Use Gemini Flash**: Faster and cheaper than Pro
3. **Cache Rules**: Store parsed rules to avoid re-processing
4. **Fallback to JS**: Use JS for simple cases, AI for complex rules

---

This AI-powered approach will give you much more flexibility and intelligence in scheduling! 🚀
