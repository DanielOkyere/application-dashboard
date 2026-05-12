import { db } from "../utils/db";
import { jobBoardTable } from "../database/schema";

const DEFAULT_JOB_BOARDS = [
	{
		name: "Indeed",
		url: "https://indeed.com",
		description: "Indeed is a job search engine and job board",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "LinkedIn",
		url: "https://linkedin.com/jobs",
		description: "LinkedIn Jobs is the job search feature on LinkedIn",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "IT Jobs",
		url: "https://www.itjobs.de",
		description: "IT Jobs - Job board focused on IT positions",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "Stepstone",
		url: "https://www.stepstone.de",
		description: "Stepstone is a European job search portal",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "Welcome to the Jungle",
		url: "https://www.welcometothejungle.com",
		description: "Welcome to the Jungle is a job board for tech and creative roles",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "XING",
		url: "https://www.xing.com/jobs",
		description: "XING is a professional network and job search platform",
		isEnabled: true,
		isCustom: false,
	},
	{
		name: "Imagine",
		url: "https://imagine.de",
		description: "Imagine is a job search platform for tech positions",
		isEnabled: true,
		isCustom: false,
	},
];

/**
 * Seed the job_board table with default job boards
 * Only adds job boards if the table is empty
 */
export async function seedJobBoards() {
	try {
		// Check if job boards already exist
		const existing = await db.select().from(jobBoardTable);

		if (existing.length > 0) {
			console.log("[Seed] Job boards already seeded");
			return;
		}

		// Insert default job boards
		const now = new Date().toISOString();
		const jobBoardsToInsert = DEFAULT_JOB_BOARDS.map((board) => ({
			...board,
			createdAt: now,
			updatedAt: now,
		}));

		await db.insert(jobBoardTable).values(jobBoardsToInsert);

		console.log(
			`[Seed] Successfully seeded ${jobBoardsToInsert.length} job boards`,
		);
	} catch (error) {
		console.error("[Seed] Error seeding job boards:", error);
	}
}
