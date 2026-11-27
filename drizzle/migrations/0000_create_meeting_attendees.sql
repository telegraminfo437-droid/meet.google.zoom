CREATE TABLE public.meeting_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  provider text NOT NULL,
  meeting_path text NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT meeting_attendees_provider_check CHECK (provider IN ('meet', 'zoom'))
);
GRANT INSERT ON public.meeting_attendees TO anon, authenticated;
GRANT ALL ON public.meeting_attendees TO service_role;
ALTER TABLE public.meeting_attendees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can submit meeting attendance"
  ON public.meeting_attendees
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(btrim(name)) BETWEEN 1 AND 120
    AND length(btrim(email)) BETWEEN 3 AND 320
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND provider IN ('meet', 'zoom')
    AND length(btrim(meeting_path)) BETWEEN 1 AND 500
  );
CREATE INDEX meeting_attendees_joined_at_idx
  ON public.meeting_attendees (joined_at DESC);