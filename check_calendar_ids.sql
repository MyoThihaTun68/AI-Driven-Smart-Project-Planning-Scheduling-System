-- Check if calendar_event_id is populated
SELECT 
  id, 
  title, 
  calendar_event_id 
FROM generated_tasks 
WHERE calendar_event_id IS NOT NULL 
LIMIT 10;
