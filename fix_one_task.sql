-- SIMPLE FIX: Add scheduled times to your existing task
-- Run this in Supabase SQL Editor

-- Update the specific task you showed me
UPDATE generated_tasks
SET 
  scheduled_start = NOW() + INTERVAL '5 minutes',  -- Starts in 5 minutes
  scheduled_end = NOW() + INTERVAL '95 minutes',   -- 5 min + 90 min duration
  status = 'scheduled'
WHERE id = '06c22013-1aea-4c47-a4c1-304d79e59a90';

-- Or update ALL pending tasks without scheduled times
UPDATE generated_tasks
SET 
  scheduled_start = NOW() + INTERVAL '5 minutes',
  scheduled_end = NOW() + (5 + estimated_duration) * INTERVAL '1 minute',
  status = 'scheduled'
WHERE scheduled_start IS NULL 
  AND status = 'pending';

-- Verify it worked
SELECT 
  title,
  status,
  scheduled_start,
  scheduled_end,
  estimated_duration
FROM generated_tasks
WHERE id = '06c22013-1aea-4c47-a4c1-304d79e59a90';
