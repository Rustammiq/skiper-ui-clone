-- Team-based RLS policies (optional enhancement)
-- This migration adds team-based multitenancy support
-- Created: 2025-01-24

-- Create teams table if it doesn't exist
CREATE TABLE IF NOT EXISTS teams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team_members table if it doesn't exist
CREATE TABLE IF NOT EXISTS team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Add team_id columns to existing tables (if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'team_id') THEN
        ALTER TABLE customers ADD COLUMN team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'quotes' AND column_name = 'team_id') THEN
        ALTER TABLE quotes ADD COLUMN team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoices' AND column_name = 'team_id') THEN
        ALTER TABLE invoices ADD COLUMN team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'team_id') THEN
        ALTER TABLE projects ADD COLUMN team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Enable RLS on new tables
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_teams_owner_id ON teams(owner_id);
CREATE INDEX IF NOT EXISTS idx_teams_slug ON teams(slug);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_team_id ON customers(team_id);
CREATE INDEX IF NOT EXISTS idx_quotes_team_id ON quotes(team_id);
CREATE INDEX IF NOT EXISTS idx_invoices_team_id ON invoices(team_id);
CREATE INDEX IF NOT EXISTS idx_projects_team_id ON projects(team_id);

-- Helper function: check if current user is team member
CREATE OR REPLACE FUNCTION is_team_member(target_team UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS(
    SELECT 1 FROM team_members
    WHERE team_id = target_team AND user_id = auth.uid()
  );
$$;

-- Helper function: check if current user is team owner/admin
CREATE OR REPLACE FUNCTION is_team_admin(target_team UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS(
    SELECT 1 FROM team_members
    WHERE team_id = target_team 
    AND user_id = auth.uid() 
    AND role IN ('owner', 'admin')
  );
$$;

-- Teams policies
DROP POLICY IF EXISTS "teams_member_select" ON teams;
CREATE POLICY "teams_member_select" ON teams
  FOR SELECT USING (is_team_member(id));

DROP POLICY IF EXISTS "teams_admin_insert" ON teams;
CREATE POLICY "teams_admin_insert" ON teams
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "teams_admin_update" ON teams;
CREATE POLICY "teams_admin_update" ON teams
  FOR UPDATE USING (is_team_admin(id));

DROP POLICY IF EXISTS "teams_owner_delete" ON teams;
CREATE POLICY "teams_owner_delete" ON teams
  FOR DELETE USING (auth.uid() = owner_id);

-- Team members policies
DROP POLICY IF EXISTS "team_members_self_select" ON team_members;
CREATE POLICY "team_members_self_select" ON team_members
  FOR SELECT USING (user_id = auth.uid() OR is_team_admin(team_id));

DROP POLICY IF EXISTS "team_members_admin_insert" ON team_members;
CREATE POLICY "team_members_admin_insert" ON team_members
  FOR INSERT WITH CHECK (is_team_admin(team_id));

DROP POLICY IF EXISTS "team_members_admin_update" ON team_members;
CREATE POLICY "team_members_admin_update" ON team_members
  FOR UPDATE USING (is_team_admin(team_id));

DROP POLICY IF EXISTS "team_members_admin_delete" ON team_members;
CREATE POLICY "team_members_admin_delete" ON team_members
  FOR DELETE USING (is_team_admin(team_id));

-- Enhanced policies for business tables (team-based)
-- These policies work alongside existing user-based policies

-- Customers: team members can access team customers
DROP POLICY IF EXISTS "customers_team_member_all" ON customers;
CREATE POLICY "customers_team_member_all" ON customers
  FOR ALL USING (team_id IS NOT NULL AND is_team_member(team_id));

-- Quotes: team members can access team quotes
DROP POLICY IF EXISTS "quotes_team_member_all" ON quotes;
CREATE POLICY "quotes_team_member_all" ON quotes
  FOR ALL USING (team_id IS NOT NULL AND is_team_member(team_id));

-- Invoices: team members can access team invoices
DROP POLICY IF EXISTS "invoices_team_member_all" ON invoices;
CREATE POLICY "invoices_team_member_all" ON invoices
  FOR ALL USING (team_id IS NOT NULL AND is_team_member(team_id));

-- Projects: team members can access team projects
DROP POLICY IF EXISTS "projects_team_member_all" ON projects;
CREATE POLICY "projects_team_member_all" ON projects
  FOR ALL USING (team_id IS NOT NULL AND is_team_member(team_id));

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION is_team_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION is_team_admin(UUID) TO authenticated;
