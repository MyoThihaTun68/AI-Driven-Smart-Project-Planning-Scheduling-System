# Quick Fix for Database Errors

## Errors Found:
1. ❌ `column generated_tasks.scheduled_start does not exist`
2. ❌ `user_stats` query failing (406 Not Acceptable)

## Solution:

### Step 1: Fix generated_tasks Table

**Go to Supabase → SQL Editor → New Query**

Run this SQL:

```sql
-- Add missing columns
ALTER TABLE generated_tasks 
  ADD COLUMN IF NOT EXISTS scheduled_start TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS scheduled_end TIMESTAMP WITH TIME ZONE;

-- Migrate existing data
UPDATE generated_tasks 
SET scheduled_start = scheduled_date 
WHERE scheduled_date IS NOT NULL AND scheduled_start IS NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_generated_tasks_scheduled_start 
  ON generated_tasks(scheduled_start);
```

### Step 2: Verify user_stats Table

Run this to check the table structure:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user_stats';
```

**Expected columns:**
- `user_id` (uuid) - PRIMARY KEY
- `accepted` (integer)
- `skipped` (integer)
- `snoozed` (integer)
- `total_sessions` (integer)
- `current_streak` (integer)
- `momentum_score` (integer)

If you see `id` instead of `user_id` as primary key, run the migration from `supabase_schema_update.sql`.

### Step 3: Refresh Your App

After running the SQL:
1. Refresh your browser (F5)
2. The errors should be gone
3. Dashboard should load properly

---

## What These Columns Do:

- **`scheduled_start`**: When the task should begin (e.g., "2025-12-03 09:00:00")
- **`scheduled_end`**: When the task should finish (e.g., "2025-12-03 10:30:00")

These are set by the n8n "Calculate Schedule Time" node.

---

## Quick Test:

After fixing, go to Supabase → Table Editor → `generated_tasks`

You should now see columns:
- ✅ `scheduled_start`
- ✅ `scheduled_end`
- ✅ `scheduled_date` (old column, can keep for compatibility)
