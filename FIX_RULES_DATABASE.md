# Fix: Personal Rules Engine Database Integration

## Problem
The Personal Rules Engine was only saving data to local state, not to the Supabase database. This meant:
- Rules were lost on page refresh
- Rules couldn't be accessed by n8n for task generation
- No multi-user support

## Solution
I've updated the code to properly save and load rules (and all data) from Supabase with user-specific isolation.

---

## Step 1: Update Supabase Schema

**Go to your Supabase Dashboard → SQL Editor → New Query**

Copy and paste the following SQL and click **Run**:

```sql
-- UPDATED SCHEMA WITH USER_ID SUPPORT
-- This adds user_id columns and proper RLS policies

-- Step 1: Add user_id column to existing tables
ALTER TABLE memories ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE rules ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 2: Update the primary key for user_stats to be user_id based
ALTER TABLE user_stats DROP CONSTRAINT IF EXISTS user_stats_pkey;
ALTER TABLE user_stats ADD PRIMARY KEY (user_id);
ALTER TABLE user_stats DROP COLUMN IF EXISTS id;

-- Step 3: Update RLS Policies to be user-specific
DROP POLICY IF EXISTS "Allow all access to memories" ON memories;
DROP POLICY IF EXISTS "Allow all access to rules" ON rules;
DROP POLICY IF EXISTS "Allow all access to user_stats" ON user_stats;

CREATE POLICY "Users can manage their own memories"
ON memories FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their own rules"
ON rules FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their own stats"
ON user_stats FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Step 4: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_memories_user_id ON memories(user_id);
CREATE INDEX IF NOT EXISTS idx_rules_user_id ON rules(user_id);
CREATE INDEX IF NOT EXISTS idx_rules_user_enabled ON rules(user_id, is_enabled);
```

**Expected Output**: You should see "Success. No rows returned" for each statement.

---

## Step 2: Code Changes (Already Done ✅)

I've already updated the following files:
- ✅ `services/dbService.ts` - All methods now require `userId` parameter
- ✅ `App.tsx` - All dbService calls now pass `session.user.id`

---

## Step 3: Test the Fix

1. **Refresh your app** (or restart the dev server if needed)
2. **Go to the Rules page**
3. **Create a new rule**:
   - Condition: "If I have a meeting"
   - Result: "block 15 minutes before for prep"
4. **Refresh the page** - The rule should still be there! ✅
5. **Check Supabase**:
   - Go to Table Editor → `rules`
   - You should see your rule with a `user_id` column filled in

---

## Step 4: Verify n8n Integration

Now that rules are in the database, n8n can fetch them!

1. **Go to your n8n workflow**
2. **Add a new node** after "Webhook - Project Submission":
   - **Type**: Supabase
   - **Name**: "Supabase - Fetch User Rules"
   - **Operation**: Get All
   - **Table**: `rules`
   - **Filters**:
     - `user_id` equals `{{ $('Webhook - Project Submission').first().json.body.user_id }}`
     - AND `is_enabled` equals `true`
   - **Settings**: 
     - Execute Once: ON
     - Always Output Data: ON

3. **Update the AI Agent prompt** to include:
   ```
   User's Personal Rules:
   {{ $('Supabase - Fetch User Rules').all().map(item => `- ${item.json.description}`).join('\n') }}
   ```

4. **Test**: Submit a project and check the n8n execution - you should see your rules being fetched!

---

## Troubleshooting

### Issue: "Error: relation 'rules' does not exist"
**Fix**: Make sure you ran the SQL in Step 1 in your Supabase project.

### Issue: "No rules showing up after refresh"
**Fix**: 
1. Open browser console (F12)
2. Check for any red errors
3. Make sure you're logged in
4. Try creating a new rule

### Issue: "Permission denied for table rules"
**Fix**: The RLS policies might not have been created. Re-run the SQL from Step 1.

---

## What Changed?

**Before**:
- Rules stored in React state only
- Lost on page refresh
- Not accessible to n8n
- No user isolation

**After**:
- Rules saved to Supabase `rules` table
- Persisted across sessions
- n8n can fetch user's rules
- Each user has their own isolated data
- Automatic sync with `user_id` filtering

---

## Next Steps

Once this is working, you can proceed with the **ENHANCED_TASK_GENERATION.md** guide to:
1. Use these rules in task generation
2. Fix the duration alignment issue
3. Display generated tasks in the dashboard
