-- Custom fighters table
CREATE TABLE public.custom_fighters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  faction TEXT,
  bio TEXT,
  playstyle TEXT,
  weapon TEXT,
  power INT NOT NULL DEFAULT 5,
  speed INT NOT NULL DEFAULT 5,
  defense INT NOT NULL DEFAULT 5,
  range_stat INT NOT NULL DEFAULT 5,
  meter_gain INT NOT NULL DEFAULT 5,
  sheet_url TEXT NOT NULL,
  portrait_url TEXT,
  cell_size INT NOT NULL DEFAULT 128,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.custom_fighters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view custom fighters"
  ON public.custom_fighters FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create custom fighters"
  ON public.custom_fighters FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can delete custom fighters"
  ON public.custom_fighters FOR DELETE
  USING (true);

-- Public storage bucket for sprite sheets + portraits
INSERT INTO storage.buckets (id, name, public)
VALUES ('sprite-sheets', 'sprite-sheets', true);

CREATE POLICY "Public read of sprite sheets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'sprite-sheets');

CREATE POLICY "Anyone can upload sprite sheets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'sprite-sheets');

CREATE POLICY "Anyone can delete sprite sheets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'sprite-sheets');