ALTER TABLE users ADD COLUMN byline_name TEXT;
ALTER TABLE users ADD COLUMN author_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL;
ALTER TABLE articles ADD COLUMN author_account_id INTEGER REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE articles ADD COLUMN hide_hero_image INTEGER DEFAULT 0;
ALTER TABLE articles ADD COLUMN cover_fit TEXT;
ALTER TABLE payload_locked_documents_rels ADD COLUMN episodes_id INTEGER REFERENCES episodes(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_episodes_id_idx ON payload_locked_documents_rels(episodes_id);
CREATE INDEX IF NOT EXISTS users_author_image_idx ON users(author_image_id);
CREATE INDEX IF NOT EXISTS articles_author_account_idx ON articles(author_account_id);

UPDATE articles SET published_at = created_at
WHERE status = 'published' AND (published_at IS NULL OR TRIM(published_at) = '');

UPDATE articles SET cover_path = '/network/fishing-water.jpg', hide_hero_image = 1
WHERE path IN (
  '/articles/seeing-the-coast-from-the-water/',
  '/articles/from-the-helm-fishing-through-the-seasons/'
) AND cover_id IS NULL AND COALESCE(TRIM(cover_path), '') = '';
