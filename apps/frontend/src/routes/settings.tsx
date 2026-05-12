import { createFileRoute } from "@tanstack/react-router";
import { SettingsJobBoards } from "../components/profile/settings-job-boards";

export const Route = createFileRoute("/settings")({
	component: SettingsPage,
});

function SettingsPage() {
	return (
		<div className="space-y-8">
			<h1 className="text-3xl font-bold">Settings</h1>
			<SettingsJobBoards />
		</div>
	);
}
