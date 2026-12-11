CREATE TABLE modules (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE
);

CREATE TABLE submodules (
  id SERIAL PRIMARY KEY,
  module_id INT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  UNIQUE (module_id, code)
);

CREATE TABLE versions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE test_cases (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  module_id INT NOT NULL REFERENCES modules(id),
  submodule_id INT NOT NULL REFERENCES submodules(id),
  seq INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  gherkin TEXT,
  test_data TEXT,
  type TEXT NOT NULL DEFAULT 'Manual' CHECK (type IN ('Automação','Manual','Automação - Manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE test_runs (
  id SERIAL PRIMARY KEY,
  case_id INT NOT NULL REFERENCES test_cases(id) ON DELETE CASCADE,
  version_id INT REFERENCES versions(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('OK','NOK','BLOQUEADO')),
  notes TEXT,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_runs_case ON test_runs(case_id, executed_at DESC);

CREATE TABLE activities (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente','Em execução','Finalizada')),
  conclusion TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE bugs (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  version_id INT REFERENCES versions(id) ON DELETE SET NULL,
  steps TEXT, expected TEXT, obtained TEXT, notes TEXT,
  apk_link TEXT, data_used TEXT, device_model TEXT, screen_size TEXT, nav_system TEXT,
  val_status TEXT CHECK (val_status IN ('OK','NOK')),
  val_result TEXT CHECK (val_result IN ('APROVADA','REPROVADA')),
  val_scenario TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE daily_logs (
  id SERIAL PRIMARY KEY,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  content TEXT NOT NULL
);

CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
