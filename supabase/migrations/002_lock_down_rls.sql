-- ==========================================================
-- Migration 002: Lock Down RLS Policies (Zero Data Loss)
-- Safe to run on an existing database: only changes policies
-- and RPC grants. No tables or rows are dropped or modified.
--
-- IMPORTANT:
-- Deploy the updated app (which uses SUPABASE_SERVICE_ROLE_KEY
-- on the server) BEFORE running this migration in Supabase.
-- ==========================================================

-- 1. galleries: Remove public read access (protects client names,
--    WhatsApp numbers, and Google Drive folder IDs from anon queries).
DROP POLICY IF EXISTS "Allow public read access to galleries" ON galleries;

-- 2. gallery_selections: Remove public read/insert/update access.
--    All reads and submissions go through server-side API routes
--    and authenticated admin Server Actions using service_role.
DROP POLICY IF EXISTS "Allow public read access to gallery_selections" ON gallery_selections;
DROP POLICY IF EXISTS "Allow public insert access to gallery_selections" ON gallery_selections;
DROP POLICY IF EXISTS "Allow public update access to gallery_selections" ON gallery_selections;

-- 3. shared_selections: Remove public direct write access so callers
--    cannot bypass max_selections via anon key.
--    (SELECT policy stays scoped to valid galleries so Realtime
--     postgres_changes continues to deliver live updates to browsers.)
DROP POLICY IF EXISTS "shared_selections_insert" ON shared_selections;
DROP POLICY IF EXISTS "shared_selections_delete" ON shared_selections;

-- 4. Restrict SECURITY DEFINER RPC to service_role only.
REVOKE ALL ON FUNCTION toggle_photo_selection(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION toggle_photo_selection(TEXT, TEXT, TEXT) FROM anon;
REVOKE ALL ON FUNCTION toggle_photo_selection(TEXT, TEXT, TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION toggle_photo_selection(TEXT, TEXT, TEXT) TO service_role;
