import { emailAgent } from "../route";

export async function POST(req: Request) {
	try {
		const { messages: previousMessages, toolCall, approvalId } = await req.json();
		const result = await emailAgent.generate({
			messages: [
				...previousMessages,
				{
					role: "tool",
					content: [
						{
							type: "tool-approval-response",
							approvalId,
							approved: true,
							reason: "User approved",
							toolCall,
						},
					],
				},
			],
		});
		console.log("result.output", result.output);
		return new Response(JSON.stringify(result.output.replies), { status: 200 });
	} catch (error) {
		console.error("Email Agent error:", error);
		return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
	}
}
