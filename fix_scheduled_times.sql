-- Quick fix: Add scheduled times to existing tasks
-- This will schedule tasks starting from now, with breaks between them

WITH numbered_tasks AS (
  SELECT 
    id,
    estimated_duration,
    ROW_NUMBER() OVER (ORDER BY created_at) as task_number
  FROM generated_tasks
  WHERE scheduled_start IS NULL
    AND status = 'pending'
)
UPDATE generated_tasks
SET 
  scheduled_start = NOW() + (
    SELECT SUM(estimated_duration) 
    FROM numbered_tasks nt2 
    WHERE nt2.task_number < nt1.task_number
  ) * INTERVAL '1 minute',
  scheduled_end = NOW() + (
    SELECT SUM(estimated_duration) 
    FROM numbered_tasks nt2 
    WHERE nt2.task_number <= nt1.task_number
  ) * INTERVAL '1 minute',
  status = 'scheduled'
FROM numbered_tasks nt1
WHERE generated_tasks.id = nt1.id;

-- Verify the update
SELECT 
  title,
  status,
  scheduled_start,
  scheduled_end,
  estimated_duration
FROM generated_tasks
WHERE scheduled_start IS NOT NULL
ORDER BY scheduled_start;
