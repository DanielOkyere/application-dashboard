CREATE TABLE `job_board` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`description` text,
	`is_enabled` integer DEFAULT true NOT NULL,
	`is_custom` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `job_board_name_unique` ON `job_board` (`name`);--> statement-breakpoint
CREATE INDEX `job_board_is_enabled_idx` ON `job_board` (`is_enabled`);--> statement-breakpoint
CREATE INDEX `job_board_name_idx` ON `job_board` (`name`);