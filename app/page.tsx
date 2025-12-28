import EmailAgentClient from "./email-agent-client";

export default function EmailAgentPage() {
	return (
		<main className="max-w-xl mx-auto p-6 space-y-4">
			<h1 className="text-2xl font-bold">Email Agent</h1>
			<EmailAgentClient />
		</main>
	);
}
