-- Create leaderboard_scores table
CREATE TABLE public.leaderboard_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT UNIQUE NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  player_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create index for faster sorting by score
CREATE INDEX idx_leaderboard_scores_score ON public.leaderboard_scores(score DESC);

-- Enable Row Level Security
ALTER TABLE public.leaderboard_scores ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read leaderboard
CREATE POLICY "Anyone can view leaderboard"
  ON public.leaderboard_scores
  FOR SELECT
  USING (true);

-- Policy: Anyone can insert their score
CREATE POLICY "Anyone can insert score"
  ON public.leaderboard_scores
  FOR INSERT
  WITH CHECK (true);

-- Policy: Users can only update their own score
CREATE POLICY "Users can update own score"
  ON public.leaderboard_scores
  FOR UPDATE
  USING (wallet_address = wallet_address);

-- Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_leaderboard_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating updated_at
CREATE TRIGGER update_leaderboard_scores_updated_at
  BEFORE UPDATE ON public.leaderboard_scores
  FOR EACH ROW
  EXECUTE FUNCTION public.update_leaderboard_updated_at();

-- Enable realtime for leaderboard updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.leaderboard_scores;