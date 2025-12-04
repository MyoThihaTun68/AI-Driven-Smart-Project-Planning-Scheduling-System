-- FIX DATABASE SCHEMA ISSUES
-- Run this in Supabase SQL Editor

-- Step 1: Add missing columns to generated_tasks table
ALTER TABLE generated_tasks 
  ADD COLUMN IF NOT EXISTS scheduled_start TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS scheduled_end TIMESTAMP WITH TIME ZONE;

-- Step 2: Migrate data from scheduled_date to scheduled_start (if any exists)
UPDATE generated_tasks 
SET scheduled_start = scheduled_date 
WHERE scheduled_date IS NOT NULL AND scheduled_start IS NULL;

-- Step 3: Drop the old scheduled_date column (optional, keep if you want backward compatibility)
-- ALTER TABLE generated_tasks DROP COLUMN IF EXISTS scheduled_date;

-- Step 4: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_generated_tasks_scheduled_start 
  ON generated_tasks(scheduled_start);
  
CREATE INDEX IF NOT EXISTS idx_generated_tasks_status_scheduled 
  ON generated_tasks(status, scheduled_start);

-- Step 5: Verify the changes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'generated_tasks' 
  AND column_name IN ('scheduled_start', 'scheduled_end', 'scheduled_date')
ORDER BY column_name;
