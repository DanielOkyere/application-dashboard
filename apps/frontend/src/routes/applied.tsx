import { Alert } from "@heroui/alert";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HomeItemCard } from "../components/applied/card-item";
import { jobPostingItemPerPage } from "../data/constants";
import { handleApiResponse } from "../lib/api";
import { getAppliedJobPostings } from "../services/job-posting";

export const Route = createFileRoute("/applied")({
	component: AppliedComponent,
});

type FilterStatus = "all" | "rejected" | "not-rejected";

function AppliedComponent() {
	const [page, setPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearchTerm(searchTerm.trim());
			setPage(1);
		}, 800); // Increased debounce time for better performance
		return () => clearTimeout(handler);
	}, [searchTerm]);

	useEffect(() => {
		// Reset to page 1 when filter changes
		setPage(1);
	}, [statusFilter]);

	const { data, isPending, isError, error, isFetching } = useQuery({
		queryKey: [
			"job-postings",
			"applied",
			page,
			debouncedSearchTerm,
			statusFilter,
		],
		queryFn: () =>
			handleApiResponse(
				getAppliedJobPostings({
					query: {
						page: page.toString(),
						name: debouncedSearchTerm,
						status: statusFilter,
					},
				}),
			),
		placeholderData: keepPreviousData,
		refetchOnWindowFocus: false,
		staleTime: 30000, // Cache for 30 seconds
	});

	// Show loading only on initial load, not when fetching with placeholder data
	const isLoading = isPending && !data;

	if (isLoading) return <Spinner />;

	if (isError) return <Alert color="danger" title={error.message} />;

	return (
		<div className="space-y-8">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-medium">Applied jobs</h1>
				{isFetching && data && (
					<span className="text-sm text-default-500">Updating...</span>
				)}
			</div>

			<div className="flex gap-4 items-end">
				<Input
					className="flex-1"
					label="Search by company"
					labelPlacement="outside"
					type="text"
					value={searchTerm}
					onValueChange={setSearchTerm}
					variant="bordered"
					placeholder="Type company name..."
				/>
				<Select
					label="Filter by status"
					labelPlacement="outside"
					selectedKeys={new Set([statusFilter])}
					onSelectionChange={(keys) => {
						const selected = Array.from(keys)[0] as FilterStatus;
						if (selected) {
							setStatusFilter(selected);
						}
					}}
					variant="bordered"
					className="w-48"
				>
					<SelectItem key="all">
						All Applied
					</SelectItem>
					<SelectItem key="not-rejected">
						Not Rejected
					</SelectItem>
					<SelectItem key="rejected">
						Rejected
					</SelectItem>
				</Select>
			</div>

			{!data || data.length === 0 ? (
				<p className="text-center font-semibold text-2xl">
					No jobs found. Time to go scavenging!
				</p>
			) : (
				<div className="space-y-8">
					{data.map((item) => (
						<HomeItemCard key={item.id} data={item} />
					))}
				</div>
			)}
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
					isDisabled={page === 1}
				>
					Previous page
				</Button>
				<span className="min-w-[3ch] text-center">{page}</span>
				<Button
					onPress={() => {
						if (data && data.length === jobPostingItemPerPage) {
							setPage((prev) => prev + 1);
							window.scrollTo(0, 0);
						}
					}}
					color="primary"
					size="sm"
					isDisabled={!data || data.length < jobPostingItemPerPage}
				>
					Next page
				</Button>
			</div>
		</div>
	);
}
