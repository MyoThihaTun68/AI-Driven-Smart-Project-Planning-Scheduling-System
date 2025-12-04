
-- Add to existing schema

-- Table for project submissions
CREATE TABLE project_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  file_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE
);

-- Table for generated tasks
CREATE TABLE generated_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES project_submissions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  estimated_duration INTEGER NOT NULL, -- in minutes
  priority TEXT NOT NULL DEFAULT 'medium',
  dependencies TEXT[],
  scheduled_date TIMESTAMP WITH TIME ZONE,
  calendar_event_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_tasks ENABLE ROW LEVEL SECURITY;

-- Create policies (Allow all for now)
CREATE POLICY "Allow all access to project_submissions" 
  ON project_submissions FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to generated_tasks" 
  ON generated_tasks FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_project_submissions_user_id ON project_submissions(user_id);
CREATE INDEX idx_project_submissions_status ON project_submissions(status);
CREATE INDEX idx_generated_tasks_project_id ON generated_tasks(project_id);
CREATE INDEX idx_generated_tasks_status ON generated_tasks(status);
