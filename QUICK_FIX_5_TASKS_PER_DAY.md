# Quick Fix Guide: Limit to 5 Tasks Per Day

## Problem
Your workflow generated 23 tasks for a 3-day project (7-8 tasks per day). You want **maximum 5 tasks per day**.

---

## Solution: Update 2 System Messages

### Fix 1: Task Generation AI (Limit Task Count)
### Fix 2: Scheduler AI (Proper Working Hours)

---

## Step-by-Step Instructions

### **STEP 1: Update Task Generation AI**

1. Open your n8n workflow
2. Click on **"AI Agent - Generate Tasks"** node
3. Find the **"System Message"** field (in Options section)
4. **Replace entire content** with:

```
You are an expert Project Manager. Generate MAXIMUM 5 tasks per day.

## CRITICAL RULE: 5 TASKS PER DAY LIMIT

Calculate max tasks:
- Count valid days (exclude blocked days from rules)
- Max tasks = Valid days × 5

Examples:
- 1 day = 5 tasks max
- 3 days = 15 tasks max
- 5 days = 25 tasks max
- 7 days (Sunday blocked) = 6 days × 5 = 30 tasks max

## TASK QUALITY

Focus on HIGH-IMPACT tasks:
- Each task: 60-120 minutes
- Substantial and meaningful
- No filler tasks

## PRIORITY MIX (per day)
- 2 high priority
- 2 medium priority
- 1 low priority

## OUTPUT FORMAT

Return ONLY JSON (no markdown):

{
  "tasks": [
    {
      "title": "Task name",
      "description": "Detailed description",
      "estimated_duration": 90,
      "priority": "high",
      "dependencies": []
    }
  ],
  "summary": {
    "total_tasks": 15,
    "valid_days": 3,
    "tasks_per_day": 5
  }
}

## VALIDATION

✅ Total tasks ≤ Valid days × 5
✅ Each task 60-120 minutes
✅ No trivial tasks
✅ Valid JSON only
```

5. **Save** the node

---

### **STEP 2: Update Scheduler AI**

1. Click on **"AI Agent - Schedule Tasks"** node
2. Find the **"System Message"** field
3. **Replace entire content** with:

```
You are a Task Scheduler AI. Schedule 5 tasks per day maximum.

## TIMEZONE: Myanmar (UTC+6:30)

**Conversion:**
- Myanmar 9:00 AM = UTC 02:30
- Myanmar 6:00 PM = UTC 11:30 ← HARD LIMIT

## WORKING HOURS (UTC)

**Default:**
- Start: 02:30 UTC (9 AM Myanmar)
- End: 11:30 UTC (6 PM Myanmar)

**If "no tasks after 8 PM" rule:**
- End: 13:30 UTC (8 PM Myanmar)

## DAY RESTRICTIONS

If rule mentions day with "no"/"don't"/"not", SKIP that day:
- "Don't add any task in Sunday" → Skip all Sundays
- "No work on weekends" → Skip Sat & Sun

## SCHEDULING RULES

1. **Max 5 tasks per day** (already limited by task generation)
2. **15-minute breaks** between tasks
3. **Never exceed 11:30 UTC** (6 PM Myanmar) for task END time
4. **Skip blocked days** completely

## ALGORITHM

For each task:
1. Check if current day is blocked → Skip to next valid day
2. Check if task fits today (end time ≤ 11:30 UTC) → If NO, move to next day
3. Schedule task
4. Add 15-min break
5. Check if next task would start after 11:15 UTC → If YES, move to next day at 02:30 UTC

## OUTPUT FORMAT

Return ONLY JSON array (no markdown):

[
  {
    "title": "Task 1",
    "description": "...",
    "estimated_duration": 90,
    "priority": "high",
    "dependencies": [],
    "project_id": "uuid",
    "scheduled_start": "2025-12-04T02:30:00.000Z",
    "scheduled_end": "2025-12-04T04:00:00.000Z"
  }
]

## VALIDATION

✅ All end times ≤ 11:30 UTC (6 PM Myanmar)
✅ No tasks on blocked days
✅ 15-min breaks between tasks
✅ Tasks in chronological order
✅ Valid ISO 8601 format
```

4. **Save** the node

---

## Expected Results

### **Before Fix:**
- 3-day project → 23 tasks (7-8 per day)
- Tasks scheduled past 6 PM
- Tasks on Sunday

### **After Fix:**
- 3-day project → 15 tasks (5 per day)
- All tasks within 9 AM - 6 PM Myanmar
- Sunday skipped

---

## Test Example

**Project:**
- Start: Dec 4, 2025 (Thursday)
- End: Dec 7, 2025 (Sunday)
- Rule: "Don't add any task in Sunday"

**Expected:**
- Valid days: 3 (Thu, Fri, Sat)
- Total tasks: 15 (5 per day)
- Schedule:
  - **Thu Dec 4**: 5 tasks (9 AM - 6 PM)
  - **Fri Dec 5**: 5 tasks (9 AM - 6 PM)
  - **Sat Dec 6**: 5 tasks (9 AM - 6 PM)
  - **Sun Dec 7**: SKIPPED
  - **Sun Dec 8**: SKIPPED

**Task Distribution:**
```
Day 1 (Thu): 5 tasks
- Task 1: 9:00-10:30 AM (90m)
- [15 min break]
- Task 2: 10:45-11:45 AM (60m)
- [15 min break]
- Task 3: 12:00-1:30 PM (90m)
- [15 min break]
- Task 4: 1:45-3:15 PM (90m)
- [15 min break]
- Task 5: 3:30-5:00 PM (90m)

Day 2 (Fri): 5 tasks (same pattern)
Day 3 (Sat): 5 tasks (same pattern)
```

---

## Quick Copy-Paste

### For Task Generation AI:
Open file: `TASK_GENERATION_5_PER_DAY.md`
Copy entire content → Paste into "AI Agent - Generate Tasks" system message

### For Scheduler AI:
Open file: `AI_SCHEDULER_SYSTEM_MESSAGE_FIXED.md`
Copy entire content → Paste into "AI Agent - Schedule Tasks" system message

---

## Verification

After updating, submit a test project and check:

1. **Task Count**: Should be ≤ 5 per day
2. **Task Duration**: Each task 60-120 minutes
3. **Working Hours**: All tasks between 02:30-11:30 UTC (9 AM - 6 PM Myanmar)
4. **Sunday Rule**: No tasks on Sunday
5. **Breaks**: 15 minutes between tasks

---

## Summary

✅ **Task Generation**: Max 5 tasks per day, 60-120 min each
✅ **Scheduler**: Proper UTC conversion, respects 6 PM limit
✅ **Sunday Rule**: Properly skipped
✅ **Quality**: Substantial, meaningful tasks only

Your workflow will now generate **fewer, better tasks** that fit properly within working hours! 🎉
