import { Alert } from "@heroui/alert";
import { Button } from "@heroui/button";
import { Spinner } from "@heroui/spinner";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { JobBoardType } from "backend/types";
import { HomeItemCard } from "../components/home/card-item";
import { SupportedJobBoards } from "../components/home/supported-job-boards";
import { jobPostingItemPerPage } from "../data/constants";
import { handleApiResponse } from "../lib/api";
import { getJobPostings } from "../services/job-posting";
import { getEnabledJobBoards } from "../services/job-board";

export const Route = createFileRoute("/")({
	component: Index,
});

type TabType = "new-jobs" | "supported-boards";

function Index() {
	const [page, setPage] = useState(1);
	const [activeTab, setActiveTab] = useState<TabType>("new-jobs");

	const { data, isPending, isError, error } = useQuery({
		queryKey: ["job-postings", "not-applied", page],
		queryFn: () =>
			handleApiResponse(getJobPostings({ query: { page: page.toString() } })),
		placeholderData: keepPreviousData,
	});

	const { data: jobBoards = [], isPending: isBoardsLoading } = useQuery({
		queryKey: ["job-boards", "enabled"],
		queryFn: () => handleApiResponse(getEnabledJobBoards()) as Promise<JobBoardType[]>,
	});

	if (isPending) return <Spinner />;

	if (isError) return <Alert color="danger" title={error.message} />;

	// When there are no new jobs, show tabs with New Jobs and Supported Job Boards
	if (!data || data.length === 0) {
		return (
			<div className="space-y-4">
				<h1 className="text-2xl font-medium">New jobs</h1>

				<div className="flex gap-2 border-b">
					<Button
						variant={activeTab === "new-jobs" ? "solid" : "light"}
						color={activeTab === "new-jobs" ? "primary" : "default"}
						onPress={() => setActiveTab("new-jobs")}
						className="rounded-none"
					>
						New Jobs
					</Button>
					<Button
						variant={activeTab === "supported-boards" ? "solid" : "light"}
						color={activeTab === "supported-boards" ? "primary" : "default"}
						onPress={() => setActiveTab("supported-boards")}
						className="rounded-none"
					>
						Supported Job Boards
					</Button>
				</div>

				<div className="py-4">
					{activeTab === "new-jobs" ? (
						<p className="text-center font-semibold text-2xl">
							No jobs found. Time to go scavenging!
						</p>
					) : (
						<>
							{isBoardsLoading ? (
								<Spinner />
							) : jobBoards && jobBoards.length > 0 ? (
								<SupportedJobBoards jobBoards={jobBoards} />
							) : (
								<Alert
									color="warning"
									title="No job boards available"
								/>
							)}
						</>
					)}
				</div>
			</div>
		);
	}

	// Normal view when there are jobs
	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-medium">New jobs</h1>
			<div className="space-y-12">
				{data.map((item) => (
					<HomeItemCard key={item.id} data={item} />
				))}
			</div>
			<div className="flex items-center gap-4 mx-auto justify-center">
				<Button
					onPress={() => {
						if (page > 1) {
							setPage((prev) => prev - 1);
							window.scrollTo(0, 0);
						}
					}}
					color="primary"
					size="sm"
				>
					Previous page
				</Button>
				{page}
				<Button
					onPress={() => {
						if (data.length === jobPostingItemPerPage) {
							setPage((prev) => prev + 1);
							window.scrollTo(0, 0);
						}
					}}
					color="primary"
					size="sm"
				>
					Next page
				</Button>
			</div>
		</div>
	);
}
