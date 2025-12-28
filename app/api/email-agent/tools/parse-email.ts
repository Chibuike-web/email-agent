import { tool } from "ai";
import z from "zod";

export const parseEmail = tool({
	description: "Split emails into structured objects",
	inputSchema: z.object({
		emails: z
			.array(
				z.object({
					id: z.string().describe("Unique identifier of the incoming email"),
					from: z.string().describe("Sender address of the email"),
					subject: z.string().describe("Subject line of the email"),
					body: z.string().describe("Full body content of the email"),
				})
			)
			.describe("List of raw incoming emails that need parsing"),
	}),
	execute: async ({ emails }) => {
		const result = emails.map((email) => {
			const text = (email.subject + " " + email.body).toLowerCase();

			let urgency = "low";
			if (text.includes("urgent") || text.includes("asap") || text.includes("immediately")) {
				urgency = "high";
			} else if (text.includes("soon") || text.includes("reminder")) {
				urgency = "medium";
			}

			let category = "other";
			if (text.includes("invoice") || text.includes("payment")) {
				category = "finance";
			} else if (text.includes("meeting") || text.includes("call") || text.includes("schedule")) {
				category = "calendar";
			} else if (text.includes("travel")) {
				category = "travel";
			} else if (text.includes("task")) {
				category = "todo";
			} else if (text.includes("reminder")) {
				category = "reminder";
			}

			return {
				...email,
				category,
				urgency,
			};
		});

		return { parsedEmails: result };
	},
});
