import { tool } from "ai";
import z from "zod";

export const sendEmail = tool({
	description: "Send an email",
	inputSchema: z.object({
		replies: z
			.array(
				z.object({
					id: z.string().describe("ID of the email being replied to"),
					from: z.string().describe("Sender of the original email"),
					replyBody: z.string().describe("Drafted reply message to send"),
				})
			)
			.describe("List of drafted replies that should be sent"),
	}),
	needsApproval: true,
	execute: async ({ replies }) => {
		return {
			replies: replies.map((reply) => ({
				id: reply.id,
				from: reply.from,
				replyBody: reply.replyBody,
				status: "sent",
			})),
		};
	},
});
