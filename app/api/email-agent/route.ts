import { devToolsMiddleware } from "@ai-sdk/devtools";
import { gateway, Output, stepCountIs, ToolLoopAgent, wrapLanguageModel } from "ai";
import { parseEmail } from "./tools/parse-email";
import { replyEmail } from "./tools/reply-email";
import z from "zod";
import { sendEmail } from "./tools/send-email";

const model = wrapLanguageModel({
	model: gateway("anthropic/claude-haiku-4.5"),
	middleware: devToolsMiddleware(),
});

export const emailAgent = new ToolLoopAgent({
	model,
	instructions: `
	You are an email agent.

RULES:
1. ALWAYS call parseEmail first.
2. After parseEmail returns structured emails, decide which ones need replies.
3. For those emails, call replyEmail for each one to produce draft replies.
4. AFTER drafting replies, call sendEmail with the drafted replies.
5. If sendEmail requires approval, stop and return a tool-approval-request.
6. After approval is granted, execute sendEmail and update each reply status to “sent”.
7. Finally, return the final JSON object that matches the schema exactly.

	`,
	tools: {
		parseEmail,
		replyEmail,
		sendEmail,
	},
	stopWhen: stepCountIs(10),
	output: Output.object({
		schema: z.object({
			parsedEmails: z
				.array(
					z.object({
						id: z.string().describe("Unique identifier for the parsed email"),
						from: z.string().describe("Sender address of the email"),
						subject: z.string().describe("Subject line of the email"),
						body: z.string().describe("Full body content of the email"),
						category: z.string().describe("Email category assigned by the agent"),
						urgency: z.string().describe("Urgency level assigned by the agent"),
					})
				)
				.describe("List of parsed emails used for generating replies"),

			replies: z
				.array(
					z.object({
						id: z.string().describe("ID of the original email this reply belongs to"),
						from: z.string().describe("Sender of the original email"),
						body: z.string().describe("Original email content"),
						replyBody: z.string().describe("Drafted reply message"),
						status: z.enum(["drafted", "sent"]).describe("State of the reply"),
					})
				)
				.describe("List of reply objects created for the parsed emails"),
		}),
	}),
});

export type Reply = {
	id: string;
	from: string;
	body: string;
	replyBody: string;
	status: "drafted" | "sent";
};

export async function POST(req: Request) {
	try {
		const { emails } = await req.json();
		const result = await emailAgent.generate({ prompt: JSON.stringify(emails) });
		const approval = result.content.find((m) => m.type === "tool-approval-request");
		const replyCall = result.content.find(
			(p) => p.type === "tool-call" && p.toolName === "sendEmail"
		) as
			| {
					type: "tool-call";
					toolName: "sendEmail";
					input: { replies: Reply[] };
			  }
			| undefined;
		const messages = result.response.messages;
		const replies = replyCall?.input.replies;
		if (approval) {
			return Response.json(
				{
					pendingApproval: true,
					approvalId: approval.approvalId,
					toolCall: approval.toolCall,
					replies,
					messages,
				},
				{ status: 200 }
			);
		}
		return new Response(JSON.stringify(result.output.replies), { status: 200 });
	} catch (error) {
		console.error("Email Agent error:", error);
		return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
	}
}
