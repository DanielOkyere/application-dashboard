import { Alert } from "@heroui/alert";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Spinner } from "@heroui/spinner";
import { Switch } from "@heroui/switch";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { JobBoardType } from "backend/types";
import { handleApiResponse } from "../../lib/api";
import {
	getAllJobBoards,
	createJobBoard,
	deleteJobBoard,
	updateJobBoard,
} from "../../services/job-board";

interface FormState {
	name: string;
	url: string;
	description: string;
}

export function SettingsJobBoards() {
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange } = useDisclosure();
	const [formState, setFormState] = useState<FormState>({
		name: "",
		url: "",
		description: "",
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const { data: jobBoards = [], isPending, isError, error } = useQuery({
		queryKey: ["job-boards", "all"],
		queryFn: () => handleApiResponse(getAllJobBoards()) as Promise<JobBoardType[]>,
	});

	const createMutation = useMutation({
		mutationFn: (data: { name: string; url: string; description?: string }) =>
			handleApiResponse(createJobBoard(data)),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["job-boards"] });
			setFormState({ name: "", url: "", description: "" });
			onOpenChange();
		},
		onError: (error: any) => {
			console.error("Error creating job board:", error);
		},
	});

	const toggleMutation = useMutation({
		mutationFn: ({ id, isEnabled }: { id: number; isEnabled: boolean }) =>
			handleApiResponse(updateJobBoard(id, { isEnabled: !isEnabled })),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["job-boards"] });
		},
		onError: (error: any) => {
			console.error("Error updating job board:", error);
		},
	});

	const deleteMutation = useMutation({
		mutationFn: (id: number) => handleApiResponse(deleteJobBoard(id)),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["job-boards"] });
		},
		onError: (error: any) => {
			console.error("Error deleting job board:", error);
		},
	});

	const handleSubmit = async () => {
		if (!formState.name.trim() || !formState.url.trim()) {
			alert("Name and URL are required");
			return;
		}

		setIsSubmitting(true);
		try {
			await createMutation.mutateAsync({
				name: formState.name,
				url: formState.url,
				description: formState.description || undefined,
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isPending) return <Spinner />;
	if (isError)
		return (
			<Alert
				color="danger"
				title={error?.message || "Error loading job boards"}
			/>
		);

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center">
				<div>
					<h2 className="text-xl font-semibold">Job Board Management</h2>
					<p className="text-sm text-default-500">
						Manage the job boards that can be scraped by the extension
					</p>
				</div>
				<Button color="primary" onPress={onOpen}>
					Add New Job Board
				</Button>
			</div>

			{jobBoards && jobBoards.length > 0 ? (
				<div className="space-y-4">
					{jobBoards.map((board: JobBoardType) => (
						<Card key={board.id}>
							<CardHeader className="flex justify-between items-center">
								<div className="flex flex-col">
									<p className="font-semibold">{board.name}</p>
									<p className="text-sm text-default-500">
										{board.isCustom ? "Custom" : "Built-in"}
									</p>
								</div>
								<div className="flex items-center gap-2">
									<Switch
										checked={board.isEnabled}
										onChange={() =>
											toggleMutation.mutate({
												id: board.id,
												isEnabled: board.isEnabled,
											})
										}
										isDisabled={toggleMutation.isPending}
									/>
									{board.isCustom && (
										<Button
											isIconOnly
											variant="light"
											color="danger"
											size="sm"
											onPress={() => deleteMutation.mutate(board.id)}
											isDisabled={deleteMutation.isPending}
										>
											×
										</Button>
									)}
								</div>
							</CardHeader>
							<CardBody className="pt-0">
								<a
									href={board.url}
									target="_blank"
									rel="noopener noreferrer"
									className="text-primary hover:underline text-sm"
								>
									{board.url}
								</a>
								{board.description && (
									<p className="text-sm text-default-500 mt-2">
										{board.description}
									</p>
								)}
							</CardBody>
						</Card>
					))}
				</div>
			) : (
				<Alert color="default" title="No job boards found" />
			)}

			<Modal isOpen={isOpen} onOpenChange={onOpenChange}>
				<ModalContent>
					{(onClose) => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								Add New Job Board
							</ModalHeader>
							<ModalBody className="gap-4">
								<Input
									label="Job Board Name"
									placeholder="e.g., FlexJobs"
									value={formState.name}
									onValueChange={(value) =>
										setFormState({ ...formState, name: value })
									}
									isRequired
								/>
								<Input
									label="Website URL"
									type="url"
									placeholder="https://example.com"
									value={formState.url}
									onValueChange={(value) =>
										setFormState({ ...formState, url: value })
									}
									isRequired
								/>
								<Input
									label="Description (Optional)"
									placeholder="Brief description of the job board"
									value={formState.description}
									onValueChange={(value) =>
										setFormState({ ...formState, description: value })
									}
								/>
							</ModalBody>
							<ModalFooter>
								<Button color="default" variant="light" onPress={onClose}>
									Cancel
								</Button>
								<Button
									color="primary"
									isLoading={isSubmitting}
									onPress={handleSubmit}
								>
									Create Job Board
								</Button>
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
		</div>
	);
}
