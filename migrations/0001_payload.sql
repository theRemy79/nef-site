-- Initial Payload schema for the New England Fishing D1 database.

CREATE TABLE IF NOT EXISTS `users_sessions` (
	`_order` integer NOT NULL,
	`_parent_id` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text,
	`expires_at` text NOT NULL,
	FOREIGN KEY (`_parent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `users` (
	`id` integer PRIMARY KEY NOT NULL,
	`role` text DEFAULT 'editor' NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`email` text NOT NULL,
	`reset_password_token` text,
	`reset_password_expiration` text,
	`salt` text,
	`hash` text,
	`reset_password_requested_at` text,
	`login_attempts` numeric DEFAULT 0,
	`lock_until` text
);

CREATE TABLE IF NOT EXISTS `media` (
	`id` integer PRIMARY KEY NOT NULL,
	`alt` text,
	`rights_confirmed` integer DEFAULT false,
	`_objectkey` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`url` text,
	`thumbnail_u_r_l` text,
	`filename` text,
	`mime_type` text,
	`filesize` numeric,
	`width` numeric,
	`height` numeric,
	`focal_x` numeric,
	`focal_y` numeric
);

CREATE TABLE IF NOT EXISTS `articles_topics` (
	`_order` integer NOT NULL,
	`_parent_id` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`label` text,
	`slug` text,
	FOREIGN KEY (`_parent_id`) REFERENCES `articles`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `articles` (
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
	`cover_caption` text,
	`archive_issue` text,
	`archive_credit` text,
	`archive_excerpt` integer DEFAULT false,
	`category` text,
	`featured` integer DEFAULT false,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`cover_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`destination_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE set null
);

CREATE TABLE IF NOT EXISTS `destinations_sections` (
	`_order` integer NOT NULL,
	`_parent_id` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`heading` text,
	`body` text,
	FOREIGN KEY (`_parent_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `destinations` (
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
	`state` text NOT NULL,
	`latitude` numeric,
	`longitude` numeric,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`cover_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null
);

CREATE TABLE IF NOT EXISTS `advertisers` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`contact_email` text,
	`user_id` integer,
	`active` integer DEFAULT true,
	`demo` integer DEFAULT false,
	`notes` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);

CREATE TABLE IF NOT EXISTS `placements` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`key` text NOT NULL,
	`format` text NOT NULL,
	`desktop_size` text,
	`mobile_size` text,
	`active` integer DEFAULT false,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

CREATE TABLE IF NOT EXISTS `campaigns_allocations` (
	`_order` integer NOT NULL,
	`_parent_id` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`placement_id` integer,
	`share` numeric DEFAULT 50 NOT NULL,
	`desktop_creative_id` integer,
	`mobile_creative_id` integer,
	FOREIGN KEY (`placement_id`) REFERENCES `placements`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`desktop_creative_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`mobile_creative_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`_parent_id`) REFERENCES `campaigns`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `campaigns` (
	`id` integer PRIMARY KEY NOT NULL,
	`user_id` integer,
	`name` text,
	`advertiser_id` integer,
	`demo` integer DEFAULT false,
	`delivery_model` text DEFAULT 'shared' NOT NULL,
	`package_type` text DEFAULT 'display' NOT NULL,
	`business_name` text NOT NULL,
	`contact_email` text NOT NULL,
	`request` text NOT NULL,
	`placement_id` integer,
	`destination_id` integer,
	`starts_at` text,
	`ends_at` text,
	`status` text DEFAULT 'requested' NOT NULL,
	`quote_cents` numeric,
	`currency` text DEFAULT 'usd',
	`creative_id` integer,
	`takeover_background_id` integer,
	`click_u_r_l` text,
	`creative_approved` integer DEFAULT false,
	`moderator_notes` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`advertiser_id`) REFERENCES `advertisers`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`placement_id`) REFERENCES `placements`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`destination_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`creative_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`takeover_background_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null
);

CREATE TABLE IF NOT EXISTS `orders` (
	`id` integer PRIMARY KEY NOT NULL,
	`user_id` integer,
	`campaign_id` integer,
	`stripe_session_id` text,
	`stripe_subscription_id` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`amount_cents` numeric,
	`currency` text,
	`paid_at` text,
	`last_event_id` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`campaign_id`) REFERENCES `campaigns`(`id`) ON UPDATE no action ON DELETE set null
);

CREATE TABLE IF NOT EXISTS `payload_kv` (
	`id` integer PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`data` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `payload_locked_documents` (
	`id` integer PRIMARY KEY NOT NULL,
	`global_slug` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

CREATE TABLE IF NOT EXISTS `payload_locked_documents_rels` (
	`id` integer PRIMARY KEY NOT NULL,
	`order` integer,
	`parent_id` integer NOT NULL,
	`path` text NOT NULL,
	`users_id` integer,
	`media_id` integer,
	`articles_id` integer,
	`destinations_id` integer,
	`advertisers_id` integer,
	`placements_id` integer,
	`campaigns_id` integer,
	`orders_id` integer,
	FOREIGN KEY (`parent_id`) REFERENCES `payload_locked_documents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`users_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`media_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`articles_id`) REFERENCES `articles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`destinations_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`advertisers_id`) REFERENCES `advertisers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`placements_id`) REFERENCES `placements`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`campaigns_id`) REFERENCES `campaigns`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`orders_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `payload_preferences` (
	`id` integer PRIMARY KEY NOT NULL,
	`key` text,
	`value` text,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

CREATE TABLE IF NOT EXISTS `payload_preferences_rels` (
	`id` integer PRIMARY KEY NOT NULL,
	`order` integer,
	`parent_id` integer NOT NULL,
	`path` text NOT NULL,
	`users_id` integer,
	FOREIGN KEY (`parent_id`) REFERENCES `payload_preferences`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`users_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `payload_migrations` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text,
	`batch` numeric,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
);

CREATE TABLE IF NOT EXISTS `site_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`show_design_examples` integer DEFAULT false,
	`updated_at` text,
	`created_at` text
);

CREATE INDEX IF NOT EXISTS `users_sessions_order_idx` ON `users_sessions` (`_order`);

CREATE INDEX IF NOT EXISTS `users_sessions_parent_id_idx` ON `users_sessions` (`_parent_id`);

CREATE INDEX IF NOT EXISTS `users_updated_at_idx` ON `users` (`updated_at`);

CREATE INDEX IF NOT EXISTS `users_created_at_idx` ON `users` (`created_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `users_email_idx` ON `users` (`email`);

CREATE INDEX IF NOT EXISTS `media_updated_at_idx` ON `media` (`updated_at`);

CREATE INDEX IF NOT EXISTS `media_created_at_idx` ON `media` (`created_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `media_filename_idx` ON `media` (`filename`);

CREATE INDEX IF NOT EXISTS `articles_topics_order_idx` ON `articles_topics` (`_order`);

CREATE INDEX IF NOT EXISTS `articles_topics_parent_id_idx` ON `articles_topics` (`_parent_id`);

CREATE UNIQUE INDEX IF NOT EXISTS `articles_path_idx` ON `articles` (`path`);

CREATE INDEX IF NOT EXISTS `articles_status_idx` ON `articles` (`status`);

CREATE INDEX IF NOT EXISTS `articles_cover_idx` ON `articles` (`cover_id`);

CREATE INDEX IF NOT EXISTS `articles_published_at_idx` ON `articles` (`published_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `articles_legacy_i_d_idx` ON `articles` (`legacy_i_d`);

CREATE INDEX IF NOT EXISTS `articles_destination_idx` ON `articles` (`destination_id`);

CREATE INDEX IF NOT EXISTS `articles_updated_at_idx` ON `articles` (`updated_at`);

CREATE INDEX IF NOT EXISTS `articles_created_at_idx` ON `articles` (`created_at`);

CREATE INDEX IF NOT EXISTS `destinations_sections_order_idx` ON `destinations_sections` (`_order`);

CREATE INDEX IF NOT EXISTS `destinations_sections_parent_id_idx` ON `destinations_sections` (`_parent_id`);

CREATE UNIQUE INDEX IF NOT EXISTS `destinations_path_idx` ON `destinations` (`path`);

CREATE INDEX IF NOT EXISTS `destinations_status_idx` ON `destinations` (`status`);

CREATE INDEX IF NOT EXISTS `destinations_cover_idx` ON `destinations` (`cover_id`);

CREATE INDEX IF NOT EXISTS `destinations_published_at_idx` ON `destinations` (`published_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `destinations_legacy_i_d_idx` ON `destinations` (`legacy_i_d`);

CREATE INDEX IF NOT EXISTS `destinations_updated_at_idx` ON `destinations` (`updated_at`);

CREATE INDEX IF NOT EXISTS `destinations_created_at_idx` ON `destinations` (`created_at`);

CREATE INDEX IF NOT EXISTS `advertisers_user_idx` ON `advertisers` (`user_id`);

CREATE INDEX IF NOT EXISTS `advertisers_updated_at_idx` ON `advertisers` (`updated_at`);

CREATE INDEX IF NOT EXISTS `advertisers_created_at_idx` ON `advertisers` (`created_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `placements_key_idx` ON `placements` (`key`);

CREATE INDEX IF NOT EXISTS `placements_updated_at_idx` ON `placements` (`updated_at`);

CREATE INDEX IF NOT EXISTS `placements_created_at_idx` ON `placements` (`created_at`);

CREATE INDEX IF NOT EXISTS `campaigns_allocations_order_idx` ON `campaigns_allocations` (`_order`);

CREATE INDEX IF NOT EXISTS `campaigns_allocations_parent_id_idx` ON `campaigns_allocations` (`_parent_id`);

CREATE INDEX IF NOT EXISTS `campaigns_allocations_placement_idx` ON `campaigns_allocations` (`placement_id`);

CREATE INDEX IF NOT EXISTS `campaigns_allocations_desktop_creative_idx` ON `campaigns_allocations` (`desktop_creative_id`);

CREATE INDEX IF NOT EXISTS `campaigns_allocations_mobile_creative_idx` ON `campaigns_allocations` (`mobile_creative_id`);

CREATE INDEX IF NOT EXISTS `campaigns_user_idx` ON `campaigns` (`user_id`);

CREATE INDEX IF NOT EXISTS `campaigns_advertiser_idx` ON `campaigns` (`advertiser_id`);

CREATE INDEX IF NOT EXISTS `campaigns_placement_idx` ON `campaigns` (`placement_id`);

CREATE INDEX IF NOT EXISTS `campaigns_destination_idx` ON `campaigns` (`destination_id`);

CREATE INDEX IF NOT EXISTS `campaigns_creative_idx` ON `campaigns` (`creative_id`);

CREATE INDEX IF NOT EXISTS `campaigns_takeover_background_idx` ON `campaigns` (`takeover_background_id`);

CREATE INDEX IF NOT EXISTS `campaigns_updated_at_idx` ON `campaigns` (`updated_at`);

CREATE INDEX IF NOT EXISTS `campaigns_created_at_idx` ON `campaigns` (`created_at`);

CREATE INDEX IF NOT EXISTS `orders_user_idx` ON `orders` (`user_id`);

CREATE INDEX IF NOT EXISTS `orders_campaign_idx` ON `orders` (`campaign_id`);

CREATE INDEX IF NOT EXISTS `orders_updated_at_idx` ON `orders` (`updated_at`);

CREATE INDEX IF NOT EXISTS `orders_created_at_idx` ON `orders` (`created_at`);

CREATE UNIQUE INDEX IF NOT EXISTS `payload_kv_key_idx` ON `payload_kv` (`key`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_global_slug_idx` ON `payload_locked_documents` (`global_slug`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_updated_at_idx` ON `payload_locked_documents` (`updated_at`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_created_at_idx` ON `payload_locked_documents` (`created_at`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_order_idx` ON `payload_locked_documents_rels` (`order`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_parent_idx` ON `payload_locked_documents_rels` (`parent_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_path_idx` ON `payload_locked_documents_rels` (`path`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_users_id_idx` ON `payload_locked_documents_rels` (`users_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_media_id_idx` ON `payload_locked_documents_rels` (`media_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_articles_id_idx` ON `payload_locked_documents_rels` (`articles_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_destinations_id_idx` ON `payload_locked_documents_rels` (`destinations_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_advertisers_id_idx` ON `payload_locked_documents_rels` (`advertisers_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_placements_id_idx` ON `payload_locked_documents_rels` (`placements_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_campaigns_id_idx` ON `payload_locked_documents_rels` (`campaigns_id`);

CREATE INDEX IF NOT EXISTS `payload_locked_documents_rels_orders_id_idx` ON `payload_locked_documents_rels` (`orders_id`);

CREATE INDEX IF NOT EXISTS `payload_preferences_key_idx` ON `payload_preferences` (`key`);

CREATE INDEX IF NOT EXISTS `payload_preferences_updated_at_idx` ON `payload_preferences` (`updated_at`);

CREATE INDEX IF NOT EXISTS `payload_preferences_created_at_idx` ON `payload_preferences` (`created_at`);

CREATE INDEX IF NOT EXISTS `payload_preferences_rels_order_idx` ON `payload_preferences_rels` (`order`);

CREATE INDEX IF NOT EXISTS `payload_preferences_rels_parent_idx` ON `payload_preferences_rels` (`parent_id`);

CREATE INDEX IF NOT EXISTS `payload_preferences_rels_path_idx` ON `payload_preferences_rels` (`path`);

CREATE INDEX IF NOT EXISTS `payload_preferences_rels_users_id_idx` ON `payload_preferences_rels` (`users_id`);

CREATE INDEX IF NOT EXISTS `payload_migrations_updated_at_idx` ON `payload_migrations` (`updated_at`);

CREATE INDEX IF NOT EXISTS `payload_migrations_created_at_idx` ON `payload_migrations` (`created_at`);
