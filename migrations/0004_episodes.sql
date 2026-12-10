CREATE TABLE IF NOT EXISTS `episodes` (
	`id` integer PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`path` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`summary` text,
	`body` text,
	`cover_id` integer,
	`cover_path` text,
	`published_at` text,
	`legacy_i_d` numeric,
	`seo_title` text,
	`seo_description` text,
	`seo_keywords` text,
	`seo_canonical` text,
	`seo_robots` text,
	`seo_social_title` text,
	`seo_social_description` text,
	`seo_social_image` text,
	`seo_twitter_title` text,
	`seo_twitter_description` text,
	`seo_twitter_image` text,
	`seo_breadcrumb_title` text,
	`destination_id` integer,
	`source_key` text,
	`video_u_r_l` text,
	`season` numeric,
	`episode` numeric,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`cover_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`destination_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE set null
);
CREATE UNIQUE INDEX IF NOT EXISTS `episodes_path_idx` ON `episodes` (`path`);
CREATE INDEX IF NOT EXISTS `episodes_status_idx` ON `episodes` (`status`);
CREATE INDEX IF NOT EXISTS `episodes_cover_idx` ON `episodes` (`cover_id`);
CREATE INDEX IF NOT EXISTS `episodes_published_at_idx` ON `episodes` (`published_at`);
CREATE UNIQUE INDEX IF NOT EXISTS `episodes_legacy_i_d_idx` ON `episodes` (`legacy_i_d`);
CREATE INDEX IF NOT EXISTS `episodes_updated_at_idx` ON `episodes` (`updated_at`);
CREATE INDEX IF NOT EXISTS `episodes_created_at_idx` ON `episodes` (`created_at`);
CREATE INDEX IF NOT EXISTS `episodes_destination_idx` ON `episodes` (`destination_id`);
