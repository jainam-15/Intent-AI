-- =========================================
-- INTENT — Complete Database Schema
-- For Supabase PostgreSQL
-- =========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users ───
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT, -- For email/password auth
  name TEXT,
  avatar_url TEXT,
  provider TEXT DEFAULT 'email', -- google, email, github
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'standard', 'pro', 'enterprise')),
  credits_remaining INTEGER DEFAULT 10,
  credits_monthly INTEGER DEFAULT 10,
  last_refill_at TIMESTAMPTZ DEFAULT NOW(),
  system_prompt TEXT, -- Pro feature: custom system prompt
  ultra_thinking BOOLEAN DEFAULT FALSE, -- Pro feature
  stripe_customer_id TEXT,
  team_id UUID,
  role TEXT DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'builder', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Teams (Enterprise) ───
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT DEFAULT 'enterprise',
  sso_provider TEXT, -- SAML, OAuth, OpenID
  sso_config JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key for users.team_id
ALTER TABLE users ADD CONSTRAINT fk_users_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL;

-- ─── Projects ───
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'building', 'ready', 'deployed', 'archived')),
  template TEXT, -- landing, saas, dashboard, ecommerce, portfolio, etc.
  model TEXT DEFAULT 'gemini', -- gemini, gpt-4, claude
  budget_limit INTEGER, -- max credits for this project
  credits_used NUMERIC(10,2) DEFAULT 0,
  thumbnail_url TEXT,
  deploy_url TEXT,
  github_repo TEXT,
  system_prompt TEXT, -- Pro: project-level system prompt override
  forked_from UUID REFERENCES projects(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Project Files ───
CREATE TABLE project_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  path TEXT NOT NULL, -- e.g. 'src/app/page.tsx'
  content TEXT,
  file_type TEXT, -- tsx, css, ts, json, etc.
  size_bytes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, path)
);

-- ─── Project Versions (Version History & Rollback) ───
CREATE TABLE project_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  label TEXT,  -- e.g. 'After frontend generation', 'Post-debugging'
  agent_name TEXT, -- Which agent created this version
  files_snapshot JSONB NOT NULL, -- { "path": "content", ... }
  metadata JSONB, -- extra info (tokens used, model, etc.)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, version_number)
);

-- ─── Chat Messages ───
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'agent')),
  agent_name TEXT, -- planning, design, frontend, backend, testing, debugging, deploy
  content TEXT NOT NULL,
  metadata JSONB, -- tokens_used, model, etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Agent Tasks ───
CREATE TABLE agent_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL,
  task_description TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'skipped')),
  output JSONB,
  tokens_used INTEGER DEFAULT 0,
  credits_cost NUMERIC(5,2) DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Credit Transactions ───
CREATE TABLE credit_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id),
  amount NUMERIC(10,2) NOT NULL, -- positive = added, negative = consumed
  type TEXT NOT NULL CHECK (type IN ('monthly_grant', 'purchase', 'agent_usage', 'refund')),
  description TEXT,
  agent_name TEXT,
  balance_after NUMERIC(10,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Subscriptions ───
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('free', 'standard', 'pro', 'enterprise')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing')),
  payment_provider TEXT, -- stripe, razorpay, etc.
  payment_subscription_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Deployments ───
CREATE TABLE deployments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'building', 'ready', 'failed')),
  provider TEXT DEFAULT 'vercel',
  deploy_url TEXT,
  build_logs TEXT,
  deployment_id TEXT, -- external ID from Vercel
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── GitHub Connections ───
CREATE TABLE github_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  github_username TEXT NOT NULL,
  access_token TEXT NOT NULL, -- encrypted
  refresh_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Audit Logs (Enterprise) ───
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Indexes ───
CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_projects_team ON projects(team_id);
CREATE INDEX idx_project_files_project ON project_files(project_id);
CREATE INDEX idx_project_versions_project ON project_versions(project_id);
CREATE INDEX idx_messages_project ON messages(project_id);
CREATE INDEX idx_agent_tasks_project ON agent_tasks(project_id);
CREATE INDEX idx_credit_transactions_user ON credit_transactions(user_id);
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_deployments_project ON deployments(project_id);
CREATE INDEX idx_audit_logs_team ON audit_logs(team_id);

-- ─── Row Level Security ───
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE deployments ENABLE ROW LEVEL SECURITY;
ALTER TABLE github_connections ENABLE ROW LEVEL SECURITY;

-- ─── RLS Policies (users can only access their own data) ───
CREATE POLICY users_own ON users FOR ALL USING (id = auth.uid());
CREATE POLICY projects_own ON projects FOR ALL USING (user_id = auth.uid());
CREATE POLICY files_own ON project_files FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
);
CREATE POLICY versions_own ON project_versions FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
);
CREATE POLICY messages_own ON messages FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
);
CREATE POLICY tasks_own ON agent_tasks FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
);
CREATE POLICY credits_own ON credit_transactions FOR ALL USING (user_id = auth.uid());
CREATE POLICY subs_own ON subscriptions FOR ALL USING (user_id = auth.uid());
CREATE POLICY deploys_own ON deployments FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
);
CREATE POLICY github_own ON github_connections FOR ALL USING (user_id = auth.uid());
