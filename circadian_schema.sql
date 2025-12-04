-- Create activity_logs table for circadian rhythm tracking
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  activity_type text NOT NULL, -- 'task_completed', 'task_skipped', 'break_taken', 'focus_session'
  energy_level integer NULL CHECK (energy_level >= 1 AND energy_level <= 5), -- 1=very low, 5=very high
  productivity_score integer NULL CHECK (productivity_score >= 0 AND productivity_score <= 100),
  duration_minutes integer NULL,
  timestamp timestamp with time zone NOT NULL DEFAULT now(),
  hour_of_day integer NOT NULL, -- 0-23
  day_of_week integer NOT NULL, -- 0=Sunday, 6=Saturday
  metadata jsonb NULL, -- Additional context (task details, etc.)
  CONSTRAINT activity_logs_pkey PRIMARY KEY (id),
  CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) 
    REFERENCES auth.users(id) ON DELETE CASCADE
) TABLESPACE pg_default;

-- Create circadian_patterns table for AI-analyzed patterns
CREATE TABLE IF NOT EXISTS public.circadian_patterns (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  pattern_type text NOT NULL, -- 'peak_energy', 'low_energy', 'focus_window', 'break_time'
  hour_start integer NOT NULL CHECK (hour_start >= 0 AND hour_start <= 23),
  hour_end integer NOT NULL CHECK (hour_end >= 0 AND hour_end <= 23),
  confidence_score decimal(3,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  days_of_week integer[] NULL, -- Array of days this pattern applies to
  insights text NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  CONSTRAINT circadian_patterns_pkey PRIMARY KEY (id),
  CONSTRAINT circadian_patterns_user_id_fkey FOREIGN KEY (user_id) 
    REFERENCES auth.users(id) ON DELETE CASCADE
) TABLESPACE pg_default;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id 
  ON public.activity_logs USING btree (user_id) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp 
  ON public.activity_logs USING btree (timestamp DESC) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_activity_logs_hour_of_day 
  ON public.activity_logs USING btree (hour_of_day) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_circadian_patterns_user_id 
  ON public.circadian_patterns USING btree (user_id) TABLESPACE pg_default;

-- Enable RLS
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circadian_patterns ENABLE ROW LEVEL SECURITY;

-- RLS Policies for activity_logs
CREATE POLICY "Users can view their own activity logs"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own activity logs"
  ON public.activity_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own activity logs"
  ON public.activity_logs FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for circadian_patterns
CREATE POLICY "Users can view their own circadian patterns"
  ON public.circadian_patterns FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own circadian patterns"
  ON public.circadian_patterns FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own circadian patterns"
  ON public.circadian_patterns FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own circadian patterns"
  ON public.circadian_patterns FOR DELETE
  USING (auth.uid() = user_id);

-- Create a function to automatically log hour and day
CREATE OR REPLACE FUNCTION set_activity_time_fields()
RETURNS TRIGGER AS $$
BEGIN
  NEW.hour_of_day := EXTRACT(HOUR FROM NEW.timestamp);
  NEW.day_of_week := EXTRACT(DOW FROM NEW.timestamp);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-populate time fields
DROP TRIGGER IF EXISTS activity_logs_time_fields ON public.activity_logs;
CREATE TRIGGER activity_logs_time_fields
  BEFORE INSERT ON public.activity_logs
  FOR EACH ROW
  EXECUTE FUNCTION set_activity_time_fields();
