import cron from "node-cron";
import { autoRejectPendingApplications } from "./auto-reject-pending";

/**
 * Initialize background tasks/cron jobs
 * Currently scheduled tasks:
 * - Auto-reject pending applications (runs daily at 2 AM)
 */
export function initializeBackgroundTasks() {
	// Schedule the auto-reject task to run daily at 2 AM
	// Cron format: second minute hour day month dayOfWeek
	// "0 2 * * *" = Every day at 2:00 AM
	const autoRejectTask = cron.schedule("0 2 * * *", async () => {
		console.log("[Scheduler] Running auto-reject pending applications task...");
		await autoRejectPendingApplications();
	});

	// Run the task once on startup (optional, can be removed if not desired)
	console.log("[Scheduler] Running auto-reject pending applications on startup...");
	autoRejectPendingApplications().catch((error) => {
		console.error(
			"[Scheduler] Error running auto-reject on startup:",
			error,
		);
	});

	console.log("[Scheduler] Background tasks initialized successfully");

	return {
		autoRejectTask,
		stop: () => {
			autoRejectTask.stop();
			console.log("[Scheduler] Background tasks stopped");
		},
	};
}
