-- Fix user_google_tokens table to use UUID for user_id instead of text
-- This ensures compatibility with Supabase Auth user IDs

-- Step 1: Drop the existing table (WARNING: This will delete existing data)
-- If you want to preserve data, use the migration approach below instead
DROP TABLE IF EXISTS public.user_google_tokens;

-- Step 2: Recreate table with correct UUID type
CREATE TABLE public.user_google_tokens (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,  -- Changed from text to uuid
  access_token text NOT NULL,
  refresh_token text NULL,
  token_expiry timestamp with time zone NULL,
  email text NULL,
  created_at timestamp with time zone NULL DEFAULT now(),
  updated_at timestamp with time zone NULL DEFAULT now(),
  CONSTRAINT user_google_tokens_pkey PRIMARY KEY (id),
  CONSTRAINT user_google_tokens_user_id_key UNIQUE (user_id),
  CONSTRAINT user_google_tokens_user_id_fkey FOREIGN KEY (user_id) 
    REFERENCES auth.users(id) ON DELETE CASCADE
) TABLESPACE pg_default;

-- Step 3: Create index
CREATE INDEX IF NOT EXISTS idx_user_google_tokens_user_id 
  ON public.user_google_tokens USING btree (user_id) 
  TABLESPACE pg_default;

-- Step 4: Enable RLS
ALTER TABLE public.user_google_tokens ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policies
CREATE POLICY "Users can view their own tokens"
  ON public.user_google_tokens
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tokens"
  ON public.user_google_tokens
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tokens"
  ON public.user_google_tokens
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tokens"
  ON public.user_google_tokens
  FOR DELETE
  USING (auth.uid() = user_id);
