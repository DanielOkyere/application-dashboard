import { hc } from "hono/client";
import type { JobBoardRouteType } from "backend/types";

const apiPrefix = "http://localhost:3008/api";

type JobBoardClient = ReturnType<typeof hc<JobBoardRouteType>>;

let client: JobBoardClient | null = null;

function getClient(): JobBoardClient {
	if (!client) {
		client = hc<JobBoardRouteType>(`${apiPrefix}`);
	}
	return client;
}

export async function getAllJobBoards() {
	const c = getClient();
	return (c as any)["job-board"].index.$get();
}

export async function getEnabledJobBoards() {
	const c = getClient();
	return (c as any)["job-board"].enabled.$get();
}

export async function getJobBoardById(id: number) {
	const c = getClient();
	return (c as any)["job-board"][":id"].$get({
		param: { id: id.toString() },
	});
}

export async function createJobBoard(data: {
	name: string;
	url: string;
	description?: string;
}) {
	const c = getClient();
	return (c as any)["job-board"].$post({ json: data });
}

export async function updateJobBoard(
	id: number,
	data: {
		name?: string;
		url?: string;
		description?: string;
		isEnabled?: boolean;
	},
) {
	const c = getClient();
	return (c as any)["job-board"][":id"].$put({
		param: { id: id.toString() },
		json: data,
	});
}

export async function deleteJobBoard(id: number) {
	const c = getClient();
	return (c as any)["job-board"][":id"].$delete({
		param: { id: id.toString() },
	});
}
