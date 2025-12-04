# Test: Dynamic "Your Next Best Action" 

## Quick Verification Steps

### Step 1: Check if you have tasks in database
1. Go to **Supabase Dashboard**
2. Navigate to **Table Editor** → `generated_tasks`
3. Check if you have any rows with:
   - `status` = `pending` or `scheduled`
   - `scheduled_start` is NOT null
   - `scheduled_start` is in the future (not past)

**If NO tasks exist:**
- Go to **AI Project Planner** page
- Submit a test project
- Wait for n8n to process it
- Come back to this test

### Step 2: Refresh Dashboard
1. Go to **Dashboard** page
2. Press **F5** to refresh
3. Wait 2-3 seconds for data to load

### Step 3: Verify Dynamic Data
Look at the "Your Next Best Action" card:

**✅ WORKING if you see:**
- Task title from YOUR project (not "Reply to client email")
- Task description from YOUR project
- Duration matching your task (not "~15 min")
- The task details match what's in Supabase

**❌ NOT WORKING if you see:**
- "Reply to client email" (mockup data)
- Generic description about "20-minute availability"
- Same data even after refreshing

### Step 4: Check Browser Console
1. Press **F12** to open DevTools
2. Go to **Console** tab
3. Look for errors:
   - ❌ Red errors about `scheduled_start`?
   - ❌ Errors about `project_submissions`?
   - ❌ 400/406 errors from Supabase?

**If you see errors:**
- Copy the error message
- Share it with me
- We'll fix it together

### Step 5: Test Auto-Refresh
1. Keep Dashboard open
2. In another tab, go to Supabase
3. Change a task's `scheduled_start` to NOW
4. Wait 60 seconds
5. ✅ Dashboard should auto-update

### Step 6: Test Task Completion
1. Click **"Done"** on current task
2. ✅ Should show next task immediately
3. Check Supabase → `generated_tasks`
4. ✅ Previous task `status` should be `completed`

---

## Troubleshooting

### Issue: Still showing "Reply to client email"

**Possible causes:**
1. No tasks in database
2. All tasks have `scheduled_start` in the past
3. Tasks have `status` = `completed`
4. Browser cache issue

**Solutions:**
1. Check Supabase for tasks (Step 1)
2. Create a new project
3. Hard refresh: **Ctrl+Shift+R** (Windows) or **Cmd+Shift+R** (Mac)

### Issue: Seeing errors in console

**Common errors:**

**Error: "column scheduled_start does not exist"**
- Run the SQL from `fix_database_columns.sql`

**Error: "project_submissions.user_id does not exist"**
- Check if `project_submissions` table has `user_id` column
- Might need to run schema migration

**Error: "No output data returned"**
- No tasks match the filters
- Check task dates and status in Supabase

---

## Expected Behavior

### When you have tasks:
```
┌─────────────────────────────────────────┐
│ 🌟 Your Next Best Action                │
│ ~90 min                                 │
│                                         │
│ Define Project Scope & Objectives      │
│                                         │
│ Clearly define what aspects of 'Why    │
│ Tech so important' will be covered...  │
│                                         │
│ [Done] [Break Down] [Snooze] [Skip]    │
└─────────────────────────────────────────┘
```

### When you have NO tasks:
```
┌─────────────────────────────────────────┐
│ 🌟 Your Next Best Action                │
│ ~0 min                                  │
│                                         │
│ No tasks scheduled                      │
│                                         │
│ You're all caught up! Create a new     │
│ project in the AI Project Planner...   │
│                                         │
│ [Done] [Snooze] [Skip]                 │
└─────────────────────────────────────────┘
```

---

## What Should Happen

1. **On page load**: Fetches tasks from Supabase
2. **Every 60 seconds**: Auto-refreshes task list
3. **When task exists**: Shows first upcoming task
4. **When no tasks**: Shows helpful message
5. **When you click Done**: Marks as completed, loads next task

---

## Debug Checklist

- [ ] Supabase has tasks with `scheduled_start` in future
- [ ] Tasks have `status` = `pending` or `scheduled`
- [ ] Dashboard page is loaded
- [ ] No red errors in browser console
- [ ] Refreshed page with F5
- [ ] Waited 2-3 seconds for data to load
- [ ] Checked that `user_id` in tasks matches logged-in user

---

## Still Not Working?

Share with me:
1. Screenshot of Supabase `generated_tasks` table
2. Screenshot of Dashboard "Your Next Best Action" card
3. Any errors from browser console (F12)
4. Your `user_id` (from Supabase Auth → Users)

I'll help you debug it!
