-- Migration v7 — document messages (pdf/csv/zip/office files).
-- Run in the Supabase SQL editor after migrate-v6.sql.
-- Until this runs, the app omits these columns on insert — every other
-- message type keeps working, doc sends just won't persist.

alter table sg_messages add column if not exists doc_file text;
alter table sg_messages add column if not exists doc_name text;
