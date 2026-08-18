
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  job_title text,
  phone text,
  country text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Untitled resume',
  template text NOT NULL DEFAULT 'modern',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resumes TO authenticated;
GRANT ALL ON public.resumes TO service_role;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own resumes" ON public.resumes FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER resumes_updated BEFORE UPDATE ON public.resumes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX resumes_user_idx ON public.resumes(user_id, updated_at DESC);

CREATE TABLE public.resume_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_type text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  storage_path text,
  extracted_text text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_uploads TO authenticated;
GRANT ALL ON public.resume_uploads TO service_role;
ALTER TABLE public.resume_uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own uploads" ON public.resume_uploads FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX uploads_user_idx ON public.resume_uploads(user_id, created_at DESC);

CREATE TABLE public.resume_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES public.resumes(id) ON DELETE CASCADE,
  upload_id uuid REFERENCES public.resume_uploads(id) ON DELETE CASCADE,
  source_label text NOT NULL DEFAULT 'Resume',
  overall_score integer NOT NULL DEFAULT 0,
  ats_score integer NOT NULL DEFAULT 0,
  grammar_score integer NOT NULL DEFAULT 0,
  formatting_score integer NOT NULL DEFAULT 0,
  summary text,
  keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  grammar_issues jsonb NOT NULL DEFAULT '[]'::jsonb,
  bullet_improvements jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_analyses TO authenticated;
GRANT ALL ON public.resume_analyses TO service_role;
ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own analyses" ON public.resume_analyses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX analyses_user_idx ON public.resume_analyses(user_id, created_at DESC);

CREATE TABLE public.resume_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES public.resumes(id) ON DELETE SET NULL,
  file_name text NOT NULL,
  format text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_downloads TO authenticated;
GRANT ALL ON public.resume_downloads TO service_role;
ALTER TABLE public.resume_downloads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own downloads" ON public.resume_downloads FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX downloads_user_idx ON public.resume_downloads(user_id, created_at DESC);

CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text,
  content text,
  category text NOT NULL DEFAULT 'Career',
  cover_image_url text,
  read_minutes integer NOT NULL DEFAULT 5,
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "published posts are public" ON public.blog_posts FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "authors manage own posts" ON public.blog_posts FOR ALL TO authenticated USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
CREATE TRIGGER blog_updated BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.blog_posts (slug, title, excerpt, content, category, read_minutes, published, published_at) VALUES
('ats-friendly-resume-guide', 'How to Write an ATS-Friendly Resume in 2026', 'Applicant tracking systems reject most resumes before a human sees them. Here is how to pass every filter.', E'## Why ATS matters\n\nMore than 90% of large employers screen resumes with an applicant tracking system. If your file cannot be parsed, your experience never gets read.\n\n## Use a single-column layout\n\nTables, text boxes and multi-column layouts confuse parsers. Keep one clean column with clear section headings.\n\n## Mirror the job description\n\nPull the exact skill words from the posting and use them naturally in your summary, experience and skills sections.\n\n## Quantify everything\n\n"Increased retention by 18% across 40k users" beats "responsible for retention" every time.\n\n## Export correctly\n\nSubmit a text-based PDF unless the posting requests DOCX. Never send a scanned image.', 'ATS', 6, true, now() - interval '3 days'),
('resume-keywords-that-work', '25 Resume Keywords Recruiters Actually Search For', 'Keyword stuffing fails. These are the terms that recruiters genuinely search in their ATS.', E'## Search behaviour\n\nRecruiters search boolean strings built from hard skills, tools and certifications, not adjectives.\n\n## Hard skills beat soft skills\n\nList tools, frameworks, methodologies and platforms explicitly.\n\n## Certifications\n\nSpell out both the acronym and the full name, e.g. "PMP (Project Management Professional)".\n\n## Keep a master list\n\nMaintain a master resume with every keyword, then tailor a copy for each application.', 'Keywords', 5, true, now() - interval '9 days'),
('ai-resume-writing-tips', 'Using AI to Write a Resume Without Sounding Robotic', 'AI can draft in seconds, but the best resumes still sound like a real person. Here is the balance.', E'## Start from facts\n\nGive the AI your real achievements, numbers and context. Generic input produces generic output.\n\n## Edit for voice\n\nRewrite at least one line in every bullet in your own words.\n\n## Verify claims\n\nNever ship a statement you cannot defend in an interview.\n\n## Use AI for structure\n\nAI is strongest at formatting, ordering and tightening language.', 'AI', 4, true, now() - interval '16 days'),
('interview-after-resume', 'From Resume to Interview: The First 7 Days', 'What to do after you hit send, and how to follow up without being annoying.', E'## Day 1: track it\n\nLog the company, role, date and contact in one sheet.\n\n## Day 3: connect\n\nSend a short, specific LinkedIn note to the hiring manager.\n\n## Day 7: follow up\n\nOne concise email reaffirming interest and adding one new piece of value.', 'Career', 4, true, now() - interval '25 days');
