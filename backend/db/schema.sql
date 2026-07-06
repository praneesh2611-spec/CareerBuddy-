-- Career Buddy! -- Neon Postgres schema
-- Run once against your Neon database:
--   psql "$DATABASE_URL" -f db/schema.sql
-- or paste into the Neon SQL editor.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS resumes (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
  file_name   VARCHAR(255),
  resume_text TEXT NOT NULL,
  skills      TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interview_sessions (
  id                   SERIAL PRIMARY KEY,
  user_id              INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_type         VARCHAR(20)  NOT NULL,   -- 'technical' | 'hr' | 'self_intro' | 'communication'
  level                VARCHAR(20)  NOT NULL,   -- 'beginner' | 'intermediate' | 'experienced'
  role                 VARCHAR(120),
  status               VARCHAR(20) DEFAULT 'completed', -- 'completed' | 'exited'
  total_questions      INTEGER,
  answered_questions   INTEGER,
  overall_score        NUMERIC(5,2),
  reasoning_score      NUMERIC(5,2),
  analytical_score     NUMERIC(5,2),
  verbal_score         NUMERIC(5,2),
  technical_score      NUMERIC(5,2),
  communication_score  NUMERIC(5,2),
  feedback_summary     TEXT,
  tips                 TEXT,
  created_at           TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interview_answers (
  id             SERIAL PRIMARY KEY,
  session_id     INTEGER REFERENCES interview_sessions(id) ON DELETE CASCADE,
  question_no    INTEGER NOT NULL,
  question       TEXT NOT NULL,
  question_type  VARCHAR(20) DEFAULT 'text',  -- 'text' | 'mcq' | 'coding' | 'speaking'
  user_answer    TEXT,
  ideal_answer   TEXT,
  mistakes       TEXT,
  correction     TEXT,
  score          NUMERIC(5,2),
  options        TEXT,          -- JSON array of 4 option strings (mcq)
  selected_index INTEGER,       -- which option the candidate picked (mcq)
  correct_index  INTEGER,       -- which option was correct (mcq)
  code_language  VARCHAR(30),   -- e.g. 'python','java','sql' (coding)
  code_output    TEXT,          -- captured run output (coding)
  input_mode     VARCHAR(20)    -- 'typed' | 'spoken' (communication/self_intro)
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON interview_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_answers_session ON interview_answers(session_id);

-- ---- Safe upgrade path for existing databases created before this version ----
ALTER TABLE interview_sessions ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'completed';
ALTER TABLE interview_sessions ADD COLUMN IF NOT EXISTS total_questions INTEGER;
ALTER TABLE interview_sessions ADD COLUMN IF NOT EXISTS answered_questions INTEGER;

ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS question_type VARCHAR(20) DEFAULT 'text';
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS options TEXT;
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS selected_index INTEGER;
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS correct_index INTEGER;
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS code_language VARCHAR(30);
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS code_output TEXT;
ALTER TABLE interview_answers ADD COLUMN IF NOT EXISTS input_mode VARCHAR(20);
