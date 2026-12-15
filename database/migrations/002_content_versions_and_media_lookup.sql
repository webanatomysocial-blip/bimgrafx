-- Version counters for optimistic concurrency. updated_at has one-second precision, so two saves in
-- the same second could not be told apart; an integer version can.
ALTER TABLE blogs ADD COLUMN version INT UNSIGNED NOT NULL DEFAULT 1 AFTER updated_at;
ALTER TABLE projects ADD COLUMN version INT UNSIGNED NOT NULL DEFAULT 1 AFTER updated_at;

-- Upload access checks look up a media row by its stored path on every image request.
ALTER TABLE media
  ADD INDEX idx_media_file_path (file_path(191)),
  ADD INDEX idx_media_thumbnail_path (thumbnail_path(191));
