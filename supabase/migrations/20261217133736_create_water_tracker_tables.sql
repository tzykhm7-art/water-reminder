/*
# Create water tracker tables (single-tenant, no auth)

1. New Tables
- `water_logs`: one row per drink logged.
  - `id` (uuid, primary key)
  - `amount_ml` (integer, milliliters drunk)
  - `log_date` (date, local day the drink belongs to, used for daily grouping and stats)
  - `created_at` (timestamp, exact time of the drink)
- `app_settings`: single-row app configuration (id fixed at 1).
  - `daily_goal_ml` (integer, daily water goal in milliliters, default 2000)
  - `cup_ml` (integer, default cup size in milliliters, default 250)
  - `reminder_minutes` (integer, reminder interval in minutes, default 60)
  - `wake_time` (text, HH:mm, start of the reminder window, default '07:00')
  - `sleep_time` (text, HH:mm, end of the reminder window, default '23:00')

2. Seed Data
- One `app_settings` row with id = 1 so the app can read defaults immediately.

3. Security
- Enable RLS on both tables.
- Grant SELECT/INSERT/UPDATE/DELETE on `water_logs` to anon + authenticated.
- Grant SELECT/UPDATE on `app_settings` to anon + authenticated.
- Allow anon + authenticated because this app has no sign-in; data is intentionally shared single-tenant (documented here).
*/

CREATE TABLE IF NOT EXISTS water_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount_ml integer NOT NULL,
  log_date date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  id integer PRIMARY KEY DEFAULT 1,
  daily_goal_ml integer NOT NULL DEFAULT 2000,
  cup_ml integer NOT NULL DEFAULT 250,
  reminder_minutes integer NOT NULL DEFAULT 60,
  wake_time text NOT NULL DEFAULT '07:00',
  sleep_time text NOT NULL DEFAULT '23:00'
);

INSERT INTO app_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS water_logs_log_date_idx ON water_logs (log_date);

ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON water_logs TO anon, authenticated;
GRANT SELECT, UPDATE ON app_settings TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_water_logs" ON water_logs;
CREATE POLICY "anon_select_water_logs" ON water_logs FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_water_logs" ON water_logs;
CREATE POLICY "anon_insert_water_logs" ON water_logs FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_water_logs" ON water_logs;
CREATE POLICY "anon_update_water_logs" ON water_logs FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_water_logs" ON water_logs;
CREATE POLICY "anon_delete_water_logs" ON water_logs FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_app_settings" ON app_settings;
CREATE POLICY "anon_select_app_settings" ON app_settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_update_app_settings" ON app_settings;
CREATE POLICY "anon_update_app_settings" ON app_settings FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
