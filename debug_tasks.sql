-- Run this in Supabase SQL Editor to check your tasks

-- Check all tasks in the database
SELECT 
  id,
  title,
  status,
  scheduled_start,
  scheduled_end,
  estimated_duration,
  created_at,
  project_id
FROM generated_tasks
ORDER BY created_at DESC
LIMIT 10;

-- Check if tasks have scheduled_start in the future
SELECT 
  id,
  title,
  status,
  scheduled_start,
  CASE 
    WHEN scheduled_start IS NULL THEN 'No scheduled_start'
    WHEN scheduled_start < NOW() THEN 'In the past'
    WHEN scheduled_start >= NOW() THEN 'In the future ✅'
  END as time_status
FROM generated_tasks
ORDER BY scheduled_start DESC;

-- Check what the filters are looking for
SELECT 
  COUNT(*) as total_tasks,
  COUNT(CASE WHEN status IN ('pending', 'scheduled') THEN 1 END) as pending_or_scheduled,
  COUNT(CASE WHEN scheduled_start IS NOT NULL THEN 1 END) as has_scheduled_start,
  COUNT(CASE WHEN scheduled_start >= NOW() THEN 1 END) as future_tasks
FROM generated_tasks;
