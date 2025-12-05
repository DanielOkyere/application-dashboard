CREATE INDEX `job_posting_applied_at_idx` ON `job_posting` (`applied_at`);--> statement-breakpoint
CREATE INDEX `job_posting_company_name_idx` ON `job_posting` (`company_name`);--> statement-breakpoint
CREATE INDEX `job_posting_created_at_idx` ON `job_posting` (`created_at`);--> statement-breakpoint
CREATE INDEX `job_posting_applied_created_idx` ON `job_posting` (`applied_at`,`created_at`);