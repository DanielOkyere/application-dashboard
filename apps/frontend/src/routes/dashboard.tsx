import { Alert } from "@heroui/alert";
import { Card, CardBody } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import { handleApiResponse } from "../lib/api";
import { getDashboardStatistics } from "../services/job-posting";

export const Route = createFileRoute("/dashboard")({
	component: DashboardComponent,
});

const COLORS = {
	success: "hsl(var(--heroui-success))",
	danger: "hsl(var(--heroui-danger))",
	warning: "hsl(var(--heroui-warning))",
	primary: "hsl(var(--heroui-primary))",
	secondary: "hsl(var(--heroui-secondary))",
};

function DashboardComponent() {
	const { data, isPending, isError, error } = useQuery({
		queryKey: ["dashboard-statistics"],
		queryFn: () => handleApiResponse(getDashboardStatistics()),
		refetchOnWindowFocus: false,
	});

	if (isPending) return <Spinner />;

	if (isError) return <Alert color="danger" title={error.message} />;

	if (!data) return null;

	const {
		total,
		notRejected,
		rejected,
		invited,
		failedInterview,
		jobOffers,
		pending,
		applicationsOverTime,
	} = data;

	const statusData = [
		{ name: "Pending", value: pending, color: COLORS.secondary },
		{ name: "Invited", value: invited, color: COLORS.success },
		{ name: "Failed Interview", value: failedInterview, color: COLORS.danger },
		{ name: "Job Offers", value: jobOffers, color: COLORS.primary },
		{ name: "Rejected", value: rejected, color: COLORS.danger },
	].filter((item) => item.value > 0);

	const barChartData = [
		{ name: "Not Rejected", value: notRejected, color: COLORS.success },
		{ name: "Rejected", value: rejected, color: COLORS.danger },
	];

	type ApplicationOverTimeItem = {
		date: string;
		count: number;
	}

	// Format applications over time data for the line chart
	const lineChartData = (applicationsOverTime as ApplicationOverTimeItem[] | undefined)?.map((item) => {
				// Parse as UTC midnight to avoid timezone shifting dates
				const parsed = parseISO(`${item.date}T00:00:00Z`);
				return {
					date: format(parsed, "MMM dd"),
					fullDate: item.date,
					applications: item.count,
				};
			})??[];

	const successRate = total > 0 ? ((notRejected / total) * 100).toFixed(1) : "0";
	const interviewRate = total > 0 ? ((invited / total) * 100).toFixed(1) : "0";
	const offerRate = total > 0 ? ((jobOffers / total) * 100).toFixed(1) : "0";

	return (
		<div className="space-y-8">
			<h1 className="text-3xl font-bold">Application Dashboard</h1>

			{/* Key Metrics */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Total Applied</p>
						<p className="font-bold text-3xl">{total}</p>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Not Rejected</p>
						<p className="font-bold text-3xl text-success">{notRejected}</p>
						<p className="text-sm text-default-500">{successRate}% success rate</p>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Interview Invitations</p>
						<p className="font-bold text-3xl text-primary">{invited}</p>
						<p className="text-sm text-default-500">{interviewRate}% interview rate</p>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Job Offers</p>
						<p className="font-bold text-3xl text-primary">{jobOffers}</p>
						<p className="text-sm text-default-500">{offerRate}% offer rate</p>
					</CardBody>
				</Card>
			</div>

			{/* Detailed Status Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Pending Response</p>
						<p className="font-bold text-2xl">{pending}</p>
						<p className="text-xs text-default-400">
							Awaiting initial response
						</p>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Rejected</p>
						<p className="font-bold text-2xl text-danger">{rejected}</p>
						<p className="text-xs text-default-400">
							Applications that were rejected
						</p>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="gap-1">
						<p className="text-sm text-default-500">Failed Interviews</p>
						<p className="font-bold text-2xl text-danger">{failedInterview}</p>
						<p className="text-xs text-default-400">
							Interviews that didn't lead to offers
						</p>
					</CardBody>
				</Card>
			</div>

			{/* Applications Over Time Line Chart */}
			{lineChartData.length > 0 && (
				<Card>
					<CardBody>
						<p className="text-lg font-semibold mb-4">
							Applications Over Time (Last 30 Days)
						</p>
						<ResponsiveContainer width="100%" height={400}>
							<LineChart data={lineChartData}>
								<XAxis
									dataKey="date"
									angle={-45}
									textAnchor="end"
									height={80}
								/>
								<YAxis />
								<Tooltip
									contentStyle={{
										borderRadius: "0.5rem",
									}}
									labelFormatter={(label, payload) => {
										if (payload && payload[0]) {
											return `Date: ${payload[0].payload.fullDate}`;
										}
										return `Date: ${label}`;
									}}
									formatter={(value) => [`${value} applications`, "Count"]}
								/>
								<Line
									type="monotone"
									dataKey="applications"
									stroke={COLORS.primary}
									strokeWidth={2}
									dot={{ fill: COLORS.primary, r: 4 }}
									activeDot={{ r: 6 }}
								/>
							</LineChart>
						</ResponsiveContainer>
					</CardBody>
				</Card>
			)}

			{/* Charts */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Not Rejected vs Rejected Bar Chart */}
				<Card>
					<CardBody>
						<p className="text-lg font-semibold mb-4">
							Not Rejected vs Rejected
						</p>
						<ResponsiveContainer width="100%" height={300}>
							<BarChart data={barChartData}>
								<XAxis dataKey="name" />
								<YAxis />
								<Tooltip
									contentStyle={{
										borderRadius: "0.5rem",
									}}
								/>
								<Bar dataKey="value">
									{barChartData.map((entry, index) => (
										<Cell key={`cell-${index}`} fill={entry.color} />
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</CardBody>
				</Card>

				{/* Status Distribution Pie Chart */}
				{statusData.length > 0 && (
					<Card>
						<CardBody>
							<p className="text-lg font-semibold mb-4">
								Application Status Distribution
							</p>
							<ResponsiveContainer width="100%" height={300}>
								<PieChart>
									<Pie
										data={statusData}
										cx="50%"
										cy="50%"
										labelLine={false}
										label={({ name, percent }) =>
											`${name}: ${(percent * 100).toFixed(0)}%`
										}
										outerRadius={100}
										fill="#8884d8"
										dataKey="value"
									>
										{statusData.map((entry, index) => (
											<Cell
												key={`cell-${index}`}
												fill={entry.color}
											/>
										))}
									</Pie>
									<Tooltip
										contentStyle={{
											borderRadius: "0.5rem",
										}}
									/>
								</PieChart>
							</ResponsiveContainer>
						</CardBody>
					</Card>
				)}
			</div>

			{/* Summary */}
			<Card>
				<CardBody className="gap-2">
					<p className="text-lg font-semibold">Summary</p>
					<div className="space-y-2 text-sm">
						<p>
							You have applied to <strong>{total}</strong> jobs in total.
						</p>
						<p>
							<strong>{notRejected}</strong> applications are still active (not
							rejected), representing a <strong>{successRate}%</strong> success
							rate.
						</p>
						{invited > 0 && (
							<p>
								You received <strong>{invited}</strong> interview invitation
								{invited !== 1 ? "s" : ""}, which is{" "}
								<strong>{interviewRate}%</strong> of your applications.
							</p>
						)}
						{jobOffers > 0 && (
							<p>
								Congratulations! You received <strong>{jobOffers}</strong> job
								offer{jobOffers !== 1 ? "s" : ""}, representing{" "}
								<strong>{offerRate}%</strong> of your applications.
							</p>
						)}
						{pending > 0 && (
							<p>
								<strong>{pending}</strong> application{pending !== 1 ? "s" : ""}{" "}
								{pending === 1 ? "is" : "are"} still pending a response.
							</p>
						)}
					</div>
				</CardBody>
			</Card>
		</div>
	);
}
