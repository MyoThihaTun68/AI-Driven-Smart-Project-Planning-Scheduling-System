-- SAFE MIGRATION: Preserve existing data while fixing user_id type
-- This converts the user_id column from text to uuid

-- Step 1: Drop all existing policies first (they depend on user_id column)
DROP POLICY IF EXISTS "Users can only access their own tokens" ON public.user_google_tokens;
DROP POLICY IF EXISTS "Users can view their own tokens" ON public.user_google_tokens;
DROP POLICY IF EXISTS "Users can insert their own tokens" ON public.user_google_tokens;
DROP POLICY IF EXISTS "Users can update their own tokens" ON public.user_google_tokens;
DROP POLICY IF EXISTS "Users can delete their own tokens" ON public.user_google_tokens;

-- Step 2: Drop the unique constraint
ALTER TABLE public.user_google_tokens 
  DROP CONSTRAINT IF EXISTS user_google_tokens_user_id_key;

-- Step 3: Add a new column with UUID type
ALTER TABLE public.user_google_tokens 
  ADD COLUMN user_id_uuid uuid;

-- Step 4: Convert existing text user_id to uuid
UPDATE public.user_google_tokens 
  SET user_id_uuid = user_id::uuid;

-- Step 5: Drop the old user_id column
ALTER TABLE public.user_google_tokens 
  DROP COLUMN user_id;

-- Step 6: Rename the new column to user_id
ALTER TABLE public.user_google_tokens 
  RENAME COLUMN user_id_uuid TO user_id;

-- Step 7: Add NOT NULL constraint
ALTER TABLE public.user_google_tokens 
  ALTER COLUMN user_id SET NOT NULL;

-- Step 8: Add unique constraint
ALTER TABLE public.user_google_tokens 
  ADD CONSTRAINT user_google_tokens_user_id_key UNIQUE (user_id);

-- Step 9: Add foreign key constraint
ALTER TABLE public.user_google_tokens 
  ADD CONSTRAINT user_google_tokens_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 10: Recreate index
DROP INDEX IF EXISTS idx_user_google_tokens_user_id;
CREATE INDEX idx_user_google_tokens_user_id 
  ON public.user_google_tokens USING btree (user_id);

-- Step 11: Enable RLS (if not already enabled)
ALTER TABLE public.user_google_tokens ENABLE ROW LEVEL SECURITY;

-- Step 12: Create RLS policies with correct UUID type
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
