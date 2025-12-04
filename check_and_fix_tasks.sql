-- Check which tasks have scheduled times and which don't
SELECT 
  id,
  title,
  status,
  created_at,
  scheduled_start,
  scheduled_end,
  CASE 
    WHEN scheduled_start IS NULL THEN '❌ Missing (old task)'
    WHEN scheduled_start < NOW() THEN '⚠️ In the past'
    WHEN scheduled_start >= NOW() THEN '✅ Future (will show)'
  END as display_status
FROM generated_tasks
ORDER BY created_at DESC
LIMIT 20;

-- Count tasks by status
SELECT 
  CASE 
    WHEN scheduled_start IS NULL THEN 'No scheduled_start'
    WHEN scheduled_start < NOW() THEN 'Past'
    WHEN scheduled_start >= NOW() THEN 'Future (visible)'
  END as category,
  COUNT(*) as count
FROM generated_tasks
GROUP BY category;

-- Fix OLD tasks by adding scheduled times
-- Run this ONLY if you want to fix existing tasks
UPDATE generated_tasks
SET 
  scheduled_start = NOW() + (ROW_NUMBER() OVER (ORDER BY created_at) * INTERVAL '2 hours'),
  scheduled_end = NOW() + (ROW_NUMBER() OVER (ORDER BY created_at) * INTERVAL '2 hours') + (estimated_duration * INTERVAL '1 minute'),
  status = 'scheduled'
WHERE scheduled_start IS NULL 
  AND status = 'pending'
RETURNING id, title, scheduled_start, scheduled_end;
