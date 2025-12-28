import { tool } from "ai";
import z from "zod";

export const replyEmail = tool({
	description: "Reply to an email",
	inputSchema: z.object({
		parsedEmails: z
			.array(
				z.object({
					category: z.string().describe("Email category assigned by the parser"),
					urgency: z.string().describe("Urgency level assigned by the parser"),
					id: z.string().describe("Unique identifier of the parsed email"),
					from: z.string().describe("Sender of the original email"),
					subject: z.string().describe("Subject line of the original email"),
					body: z.string().describe("Full email body content"),
				})
			)
			.describe("List of parsed emails that need reply generation"),
	}),
	execute: async ({ parsedEmails }) => {
		return {
			replies: parsedEmails.map((email) => ({
				id: email.id,
				from: email.from,
				body: email.body,
				status: "drafted",
			})),
		};
	},
});
