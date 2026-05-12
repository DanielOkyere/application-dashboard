import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Link } from "@heroui/link";
import type { JobBoardType } from "backend/types";

interface SupportedJobBoardsProps {
	jobBoards: JobBoardType[];
}

export function SupportedJobBoards({ jobBoards }: SupportedJobBoardsProps) {
	const enabledBoards = jobBoards.filter((board) => board.isEnabled);

	return (
		<div className="space-y-4">
			<p className="text-default-500">
				These job boards are supported by our Chrome extension and can be used to
				scrape job postings:
			</p>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{enabledBoards.map((board) => (
					<Card key={board.id} isPressable className="hover:shadow-lg">
						<CardHeader className="flex gap-3">
							<div className="flex flex-col">
								<p className="text-md font-semibold">{board.name}</p>
								{!board.isCustom && (
									<Chip color="primary" variant="flat" size="sm">
										Built-in
									</Chip>
								)}
								{board.isCustom && (
									<Chip color="success" variant="flat" size="sm">
										Custom
									</Chip>
								)}
							</div>
						</CardHeader>
						<CardBody className="gap-3 pt-0">
							{board.description && (
								<p className="text-small text-default-500">{board.description}</p>
							)}
							<Link
								isExternal
								href={board.url}
								color="primary"
								size="sm"
								className="text-sm"
							>
								Visit {board.name} →
							</Link>
						</CardBody>
					</Card>
				))}
			</div>

			<div className="bg-default-50 rounded-lg p-4 mt-6">
				<p className="text-sm text-default-700">
					<span className="font-semibold">Tip:</span> You can add more job boards
					in the{" "}
					<Link href="/settings" color="primary" size="sm">
						settings page
					</Link>
					.
				</p>
			</div>
		</div>
	);
}
