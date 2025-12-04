
-- Add to existing schema

-- Table to store user Google OAuth tokens
CREATE TABLE user_google_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  token_expiry TIMESTAMP WITH TIME ZONE,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE user_google_tokens ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Users can only access their own tokens" 
  ON user_google_tokens FOR ALL 
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Create index
CREATE INDEX idx_user_google_tokens_user_id ON user_google_tokens(user_id);
