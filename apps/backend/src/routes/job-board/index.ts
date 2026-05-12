import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "../../utils/db";
import { jobBoardTable } from "../../database/schema";

const route = new Hono();

// Validators
const createJobBoardValidator = z.object({
	name: z.string().min(1, "Name is required"),
	url: z.string().url("Valid URL is required"),
	description: z.string().optional(),
});

const updateJobBoardValidator = z.object({
	name: z.string().min(1, "Name is required").optional(),
	url: z.string().url("Valid URL is required").optional(),
	description: z.string().optional(),
	isEnabled: z.boolean().optional(),
});

/**
 * GET /api/job-board
 * Get all job boards (both built-in and custom)
 */
route.get("/", async (c) => {
	try {
		const jobBoards = await db
			.select()
			.from(jobBoardTable)
			.orderBy(jobBoardTable.isCustom);

		return c.json(jobBoards);
	} catch (error) {
		console.error("Error fetching job boards:", error);
		return c.json({ error: "Failed to fetch job boards" }, 500);
	}
});

/**
 * GET /api/job-board/enabled
 * Get only enabled job boards
 */
route.get("/enabled", async (c) => {
	try {
		const jobBoards = await db
			.select()
			.from(jobBoardTable)
			.where(eq(jobBoardTable.isEnabled, true))
			.orderBy(jobBoardTable.name);

		return c.json(jobBoards);
	} catch (error) {
		console.error("Error fetching enabled job boards:", error);
		return c.json({ error: "Failed to fetch enabled job boards" }, 500);
	}
});

/**
 * GET /api/job-board/:id
 * Get a specific job board by ID
 */
route.get("/:id", async (c) => {
	try {
		const id = parseInt(c.req.param("id"), 10);

		if (isNaN(id)) {
			return c.json({ error: "Invalid job board ID" }, 400);
		}

		const jobBoard = await db
			.select()
			.from(jobBoardTable)
			.where(eq(jobBoardTable.id, id));

		if (jobBoard.length === 0) {
			return c.json({ error: "Job board not found" }, 404);
		}

		return c.json(jobBoard[0]);
	} catch (error) {
		console.error("Error fetching job board:", error);
		return c.json({ error: "Failed to fetch job board" }, 500);
	}
});

/**
 * POST /api/job-board
 * Create a new custom job board
 */
route.post("/", zValidator("json", createJobBoardValidator), async (c) => {
	try {
		const { name, url, description } = c.req.valid("json");

		// Check if job board already exists
		const existing = await db
			.select()
			.from(jobBoardTable)
			.where(eq(jobBoardTable.name, name));

		if (existing.length > 0) {
			return c.json({ error: "Job board with this name already exists" }, 400);
		}

		const now = new Date().toISOString();
		const result = await db
			.insert(jobBoardTable)
			.values({
				name,
				url,
				description: description || null,
				isEnabled: true,
				isCustom: true,
				createdAt: now,
				updatedAt: now,
			})
			.returning();

		return c.json(result[0], 201);
	} catch (error) {
		console.error("Error creating job board:", error);
		return c.json({ error: "Failed to create job board" }, 500);
	}
});

/**
 * PUT /api/job-board/:id
 * Update a job board
 */
route.put("/:id", zValidator("json", updateJobBoardValidator), async (c) => {
	try {
		const id = parseInt(c.req.param("id"), 10);

		if (isNaN(id)) {
			return c.json({ error: "Invalid job board ID" }, 400);
		}

		const updates = c.req.valid("json");

		// Check if job board exists
		const existing = await db
			.select()
			.from(jobBoardTable)
			.where(eq(jobBoardTable.id, id));

		if (existing.length === 0) {
			return c.json({ error: "Job board not found" }, 404);
		}

		// Check if name is being updated and already exists
		if (
			updates.name &&
			updates.name !== existing[0].name
		) {
			const duplicate = await db
				.select()
				.from(jobBoardTable)
				.where(eq(jobBoardTable.name, updates.name));

			if (duplicate.length > 0) {
				return c.json({ error: "Job board with this name already exists" }, 400);
			}
		}

		const result = await db
			.update(jobBoardTable)
			.set({
				...updates,
				updatedAt: new Date().toISOString(),
			})
			.where(eq(jobBoardTable.id, id))
			.returning();

		return c.json(result[0]);
	} catch (error) {
		console.error("Error updating job board:", error);
		return c.json({ error: "Failed to update job board" }, 500);
	}
});

/**
 * DELETE /api/job-board/:id
 * Delete a custom job board (only custom ones can be deleted)
 */
route.delete("/:id", async (c) => {
	try {
		const id = parseInt(c.req.param("id"), 10);

		if (isNaN(id)) {
			return c.json({ error: "Invalid job board ID" }, 400);
		}

		// Check if job board exists
		const existing = await db
			.select()
			.from(jobBoardTable)
			.where(eq(jobBoardTable.id, id));

		if (existing.length === 0) {
			return c.json({ error: "Job board not found" }, 404);
		}

		// Only allow deletion of custom job boards
		if (!existing[0].isCustom) {
			return c.json(
				{ error: "Cannot delete built-in job boards. Disable instead." },
				403,
			);
		}

		await db.delete(jobBoardTable).where(eq(jobBoardTable.id, id));

		return c.json({ success: true });
	} catch (error) {
		console.error("Error deleting job board:", error);
		return c.json({ error: "Failed to delete job board" }, 500);
	}
});

export default route;
