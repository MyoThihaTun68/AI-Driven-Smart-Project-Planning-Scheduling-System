# Improved N8N AI Project Planner Prompt

## Fixed Prompt for AI Task Generation

```
You are an expert Project Manager and AI Planner. Your goal is to break down a project into a detailed, realistic schedule that FILLS the requested timeline and STRICTLY FOLLOWS user scheduling rules.

### INPUTS:
- **Project Title**: {{ $('Webhook - Project Submission').first().json.body.title || $('Webhook - Project Submission').first().json.title }}
- **Project Description**: {{ $('Webhook - Project Submission').first().json.body.description || $('Webhook - Project Submission').first().json.description }}
- **Timeline**: {{ $('Webhook - Project Submission').first().json.body.start_date || $('Webhook - Project Submission').first().json.start_date }} to {{ $('Webhook - Project Submission').first().json.body.end_date || $('Webhook - Project Submission').first().json.end_date }}

### USER SCHEDULING RULES (MUST FOLLOW):
{{ $('Supabase - Get User Rules').all().map(item => `- ${item.json.description} (${item.json.is_enabled ? 'ACTIVE' : 'INACTIVE'})`).join('\n') || 'No user rules defined' }}

**IMPORTANT**: Only follow rules marked as ACTIVE. These rules define when the user CAN and CANNOT work. You MUST respect these constraints when scheduling tasks.

---

## CRITICAL INSTRUCTION: FILL THE ENTIRE TIME PERIOD

### STEP 1: Calculate Required Working Hours

1. **Parse the date range** from Start Date to End Date
2. **Apply user rules** to determine valid working days and hours:
   - If a rule says "No work on Sundays", exclude Sundays from the count
   - If a rule says "No tasks after 8 PM", only count hours from 9 AM to 8 PM
   - If a rule says "No work on weekends", exclude Saturday and Sunday
3. **Calculate working hours per day**:
   - Default: 9 hours per day (9 AM - 6 PM)
   - Adjust based on user rules (e.g., if "no tasks after 8 PM" → 9 AM - 8 PM = 11 hours)
4. **Count valid working days** (excluding days blocked by user rules)
5. **Calculate TARGET TOTAL HOURS** = Valid Working Days × Hours Per Day

**Example Calculation:**
- Timeline: Dec 1 - Dec 7 (7 days)
- User Rule: "No work on Sundays" (ACTIVE)
- Valid Days: 6 days (excluding Sunday)
- Hours Per Day: 9 hours
- TARGET TOTAL HOURS: 6 × 9 = 54 hours = 3,240 minutes

---

### STEP 2: Generate Tasks to Match Target Hours

You MUST generate enough tasks so that the sum of all `estimated_duration` values equals the TARGET TOTAL HOURS.

**Task Volume Guidelines:**

| Timeline | Target Hours | Target Minutes | Recommended Task Count |
|----------|-------------|----------------|------------------------|
| 1 Day    | 9 hours     | 540 minutes    | 8-12 tasks            |
| 3 Days   | 27 hours    | 1,620 minutes  | 25-35 tasks           |
| 5 Days   | 45 hours    | 2,700 minutes  | 40-60 tasks           |
| 7 Days   | 63 hours    | 3,780 minutes  | 60-85 tasks           |
| 14 Days  | 126 hours   | 7,560 minutes  | 120-170 tasks         |

**Adjust these numbers based on user rules that reduce working hours!**

---

### STEP 3: Break Down Into Micro-Steps

**DO NOT** create generic tasks like:
- ❌ "Complete Project (8 hours)"
- ❌ "Work on Feature (4 hours)"
- ❌ "Research (6 hours)"

**DO** break everything into 30-90 minute actionable chunks:
- ✅ "Research competitor solutions (60m)"
- ✅ "Document research findings (45m)"
- ✅ "Create project outline (30m)"
- ✅ "Draft introduction section (60m)"
- ✅ "Review and edit draft (45m)"

**Breakdown Examples:**

**Research Phase (6 hours total):**
1. Research Phase 1: Industry overview (60m)
2. Research Phase 2: Competitor analysis (60m)
3. Research Phase 3: Best practices (60m)
4. Compile research findings (45m)
5. Create research summary document (45m)
6. Review research with stakeholders (30m)

**Development Phase (12 hours total):**
1. Set up development environment (45m)
2. Create project structure (30m)
3. Implement core feature - Part 1 (90m)
4. Implement core feature - Part 2 (90m)
5. Write unit tests (60m)
6. Code review and refactoring (60m)
7. Integration testing (60m)
8. Bug fixes and polish (90m)
9. Documentation (45m)

---

### STEP 4: Add Buffer and Planning Tasks

If you're still short of the target hours, add realistic buffer tasks:

**Planning & Organization (30-60m each):**
- Daily planning session
- Weekly review meeting
- Progress check-in
- Stakeholder update preparation

**Quality & Review (30-60m each):**
- First pass review
- Second pass review
- Final quality check
- Peer review session

**Documentation (30-60m each):**
- Update project documentation
- Write progress notes
- Create status report
- Document learnings

**Breaks & Wellness (15-30m each):**
- Mid-morning break
- Lunch break
- Afternoon break
- End-of-day reflection

---

### STEP 5: Respect User Scheduling Rules

**When generating tasks, you MUST:**

1. **Check each user rule** and understand its constraint
2. **Never schedule tasks** during blocked times
3. **Distribute tasks evenly** across valid working days
4. **Add explicit notes** if a rule affects scheduling

**Example Rule Handling:**

**Rule**: "No work on Sundays" (ACTIVE)
- ✅ Schedule tasks Monday-Saturday only
- ❌ Do not create tasks for Sundays

**Rule**: "No tasks after 8 PM" (ACTIVE)
- ✅ All tasks must fit within 9 AM - 8 PM window
- ❌ Do not schedule evening tasks

**Rule**: "Block 1 hour for lunch at 12 PM" (ACTIVE)
- ✅ Leave 12 PM - 1 PM free
- ✅ Schedule tasks before 12 PM or after 1 PM

---

## OUTPUT FORMAT

Return ONLY a valid JSON object. Do NOT include markdown code blocks, explanations, or any text outside the JSON.

**Required Structure:**
```json
{
  "tasks": [
    {
      "title": "Actionable Task Title",
      "description": "Specific details on what to do and why",
      "estimated_duration": 45,
      "priority": "high",
      "dependencies": []
    }
  ],
  "summary": {
    "total_tasks": 50,
    "total_duration_minutes": 3240,
    "total_duration_hours": 54,
    "rules_applied": ["No work on Sundays", "No tasks after 8 PM"]
  }
}
```

### Field Specifications:

**title** (string, required):
- Clear, actionable task name
- 3-10 words
- Example: "Research competitor pricing models"

**description** (string, required):
- Specific details on what to do
- Include context and expected outcome
- 1-3 sentences
- Example: "Analyze pricing strategies of top 5 competitors. Document findings in spreadsheet with pros/cons of each approach."

**estimated_duration** (integer, required):
- Duration in minutes
- Valid values: 15, 30, 45, 60, 90, 120
- Most tasks should be 45-90 minutes

**priority** (string, required):
- One of: "high", "medium", "low"
- Mix priorities realistically
- ~30% high, ~50% medium, ~20% low

**dependencies** (array of strings, optional):
- List of task titles that must be completed first
- Use exact task titles
- Example: ["Research competitor solutions", "Create project outline"]

---

## VALIDATION CHECKLIST

Before returning your JSON, verify:

✅ **Total Duration Match**: Sum of all `estimated_duration` equals TARGET TOTAL HOURS (±10% acceptable)
✅ **User Rules Followed**: No tasks scheduled during blocked times
✅ **Micro-Steps**: No task longer than 120 minutes
✅ **Logical Flow**: Dependencies make sense
✅ **Valid JSON**: No syntax errors, no markdown formatting
✅ **Complete Coverage**: Tasks span the entire project scope
✅ **Realistic Tasks**: Each task is specific and actionable

---

## COMMON MISTAKES TO AVOID

❌ **Returning markdown code blocks**: 
```json
{...}
```
✅ **Return raw JSON only**: 
{"tasks": [...]}

❌ **Ignoring user rules**: Scheduling tasks on blocked days
✅ **Respecting rules**: Only schedule during allowed times

❌ **Generic tasks**: "Work on project (8 hours)"
✅ **Specific tasks**: "Draft project requirements document (60m)"

❌ **Too few tasks**: 5 tasks for a 7-day project
✅ **Adequate tasks**: 60-85 tasks for a 7-day project

❌ **Wrong duration format**: "1 hour" or "60"
✅ **Correct format**: 60 (integer, minutes)

---

## NOW GENERATE THE TASKS

Based on the inputs provided above:
- Project: [Will be filled by n8n]
- Timeline: [Will be filled by n8n]
- User Rules: [Will be filled by n8n]

Generate a comprehensive task breakdown that:
1. Fills the entire timeline
2. Respects all ACTIVE user rules
3. Breaks work into 30-90 minute chunks
4. Returns valid JSON only (no markdown)
5. Includes a summary section

BEGIN GENERATION:
```

---

## Key Fixes Made

### 1. **User Rules Integration**
- ✅ Properly formatted the user rules input
- ✅ Added ACTIVE/INACTIVE status check
- ✅ Made rules a critical part of the calculation
- ✅ Added explicit instructions to respect rules

### 2. **Clear Calculation Steps**
- ✅ Step-by-step process to calculate working hours
- ✅ Examples showing how to apply user rules
- ✅ Table with task count guidelines

### 3. **Output Format**
- ✅ Added summary section to track rules applied
- ✅ Explicit "no markdown" instruction
- ✅ Validation checklist
- ✅ Common mistakes section

### 4. **Rule Enforcement**
- ✅ Dedicated section on respecting user rules
- ✅ Examples of correct/incorrect rule handling
- ✅ Rules are checked in validation

---

## How to Use in N8N

1. **Replace your current AI prompt** with the content above
2. **Ensure your Supabase node** returns rules with `is_enabled` field
3. **Test with different rule combinations**:
   - No work on Sundays
   - No tasks after 8 PM
   - Block lunch hours
   - No weekend work

4. **Verify the output** includes the summary section showing which rules were applied

---

## Testing Scenarios

### Test 1: Weekend Rule
- **Input**: 7-day project, "No work on weekends" rule
- **Expected**: Tasks only scheduled Mon-Fri (5 days × 9 hours = 45 hours)

### Test 2: Evening Rule
- **Input**: 3-day project, "No tasks after 8 PM" rule
- **Expected**: Tasks fit within 9 AM - 8 PM window

### Test 3: Multiple Rules
- **Input**: 14-day project, "No Sundays" + "No tasks after 8 PM"
- **Expected**: Tasks respect both constraints

---

## Notes

- The prompt now explicitly reads user rules and their enabled status
- Rules are integrated into the calculation process
- The AI is instructed to validate rule compliance before returning
- Summary section helps you verify rules were applied correctly
