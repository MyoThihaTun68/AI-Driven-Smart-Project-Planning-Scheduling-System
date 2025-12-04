
-- UPDATED SCHEMA WITH USER_ID SUPPORT
-- Run this in your Supabase SQL Editor to update existing tables

-- Step 1: Add user_id column to existing tables
ALTER TABLE memories ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE rules ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 2: Update the primary key for user_stats to be user_id based
-- First, drop the old constraint if it exists
ALTER TABLE user_stats DROP CONSTRAINT IF EXISTS user_stats_pkey;
-- Make user_id the primary key
ALTER TABLE user_stats ADD PRIMARY KEY (user_id);
-- Remove the old 'id' column if it exists
ALTER TABLE user_stats DROP COLUMN IF EXISTS id;

-- Step 3: Update RLS Policies to be user-specific
-- Drop old policies
DROP POLICY IF EXISTS "Allow all access to memories" ON memories;
DROP POLICY IF EXISTS "Allow all access to rules" ON rules;
DROP POLICY IF EXISTS "Allow all access to user_stats" ON user_stats;

-- Create user-specific policies
CREATE POLICY "Users can manage their own memories"
ON memories FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their own rules"
ON rules FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their own stats"
ON user_stats FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Step 4: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_memories_user_id ON memories(user_id);
CREATE INDEX IF NOT EXISTS idx_rules_user_id ON rules(user_id);
CREATE INDEX IF NOT EXISTS idx_rules_user_enabled ON rules(user_id, is_enabled);
