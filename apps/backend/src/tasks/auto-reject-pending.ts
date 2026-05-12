import { eq, and, isNull, lt } from "drizzle-orm";
import { db } from "../utils/db";
import { jobPostingTable } from "../database/schema";

/**
 * Automatically reject job applications that have been pending for over 30 days
 * This function finds all jobs where:
 * - appliedAt is set (not null)
 * - rejectedAt is null (not yet rejected)
 * - appliedAt is more than 30 days in the past
 * And updates them to have rejectedAt set to the current timestamp
 */
export async function autoRejectPendingApplications() {
	try {
		// Calculate the date 30 days ago
		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
		const thirtyDaysAgoISO = thirtyDaysAgo.toISOString();

		// Find all pending applications older than 30 days
		const pendingApplications = await db
			.select()
			.from(jobPostingTable)
			.where(
				and(
					isNull(jobPostingTable.rejectedAt),
					isNull(jobPostingTable.invitedAt),
					isNull(jobPostingTable.jobOfferAt),
					isNull(jobPostingTable.failedInterviewAt),
					lt(jobPostingTable.appliedAt, thirtyDaysAgoISO),
				),
			);

		if (pendingApplications.length === 0) {
			console.log(
				"[Auto-Reject Task] No pending applications older than 30 days found",
			);
			return;
		}

		// Update all pending applications to rejected
		const currentTimestamp = new Date().toISOString();
		await db
			.update(jobPostingTable)
			.set({ rejectedAt: currentTimestamp })
			.where(
				and(
					isNull(jobPostingTable.rejectedAt),
					isNull(jobPostingTable.invitedAt),
					isNull(jobPostingTable.jobOfferAt),
					isNull(jobPostingTable.failedInterviewAt),
					lt(jobPostingTable.appliedAt, thirtyDaysAgoISO),
				),
			);

		console.log(
			`[Auto-Reject Task] Successfully auto-rejected ${pendingApplications.length} applications that were pending for over 30 days`,
		);
	} catch (error) {
		console.error(
			"[Auto-Reject Task] Error occurred while processing pending applications:",
			error,
		);
	}
}
