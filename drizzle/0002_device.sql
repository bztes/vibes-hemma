CREATE TABLE `device` (
	`id` text PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `device_token_hash_unique` ON `device` (`token_hash`);--> statement-breakpoint
CREATE TABLE `user_device` (
	`user_id` text NOT NULL,
	`device_id` text NOT NULL,
	`unlocked_until` integer,
	`ambient_after` integer DEFAULT 120 NOT NULL,
	`screen_off_after` integer DEFAULT 600 NOT NULL,
	`theme` text DEFAULT 'system' NOT NULL,
	`scheme` text DEFAULT 'amber' NOT NULL,
	`last_seen_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `device_id`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`device_id`) REFERENCES `device`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_device_device` ON `user_device` (`device_id`);--> statement-breakpoint
DROP TABLE `admin_session`;--> statement-breakpoint
DELETE FROM `setting` WHERE `key` IN ('ambientAfter', 'screenOffAfter', 'theme', 'scheme');
