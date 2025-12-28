"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import ApprovalModal from "./approval-modal";
import type { ModelMessage } from "ai";

export type EmailAgentApprovalResponse = {
	pendingApproval: true;
	approvalId: string;
	toolCall: {
		type: "tool-call";
		toolCallId: string;
		toolName: string;
		input: {
			replies: {
				id: string;
				from: string;
				replyBody: string;
			}[];
		};
	};
	replies: {
		id: string;
		from: string;
		replyBody: string;
	}[];
	messages: ModelMessage[]; // You can replace with a proper type if you want
};

export default function EmailAgentClient() {
	const [isPending, startTransition] = useTransition();
	const [selectedEmails, setSelectedEmail] = useState<Email[]>([]);
	const [replyEmails, setReplyEmails] = useState<Reply[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [pendingApproval, setPendingApproval] = useState<EmailAgentApprovalResponse | null>(null);
	const [toolApprovalReply, setToolApprovalReply] = useState<
		Array<{ original: Email; reply: Reply }>
	>([]);
	const [messages, setMessages] = useState<ModelMessage[]>([]);
	const [approving, setApproving] = useState(false);

	function handleSubmit() {
		if (selectedEmails.length === 0) {
			setError("Please select at least one email.");
			return;
		}
		setReplyEmails([]);
		startTransition(async () => {
			const res = await fetch("/api/email-agent", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ emails: selectedEmails }),
			});

			const data = await res.json();

			if (!res.ok) {
				setError(data.error);
			}
			setSelectedEmail([]);

			if (data.pendingApproval) {
				console.log(data);
				setPendingApproval(data);
				setMessages(data.messages);
				const combined = data.replies.map((r: Reply) => {
					const original = selectedEmails.find((e) => e.id === r.id);
					return { original, reply: r };
				});

				setToolApprovalReply(combined);
				return;
			}
			setReplyEmails(data);
		});
	}

	async function handleApprove() {
		setApproving(true);
		try {
			const res = await fetch("/api/email-agent/approve", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					approvalId: pendingApproval?.approvalId,
					toolCall: pendingApproval?.toolCall,
					messages,
				}),
			});

			const data = await res.json();
			setReplyEmails(data);
			setPendingApproval(null);
		} finally {
			setApproving(false);
		}
	}

	function handleCancel() {
		setPendingApproval(null);
	}

	return (
		<div className="flex flex-col gap-6">
			<ul className="flex flex-col gap-4">
				{emails.map((email) => {
					const currentEmail = selectedEmails.find((e) => e.id === email.id);
					return (
						<li
							key={email.id}
							className={cn("flex flex-col gap-2", isPending && "opacity-50 cursor-not-allowed")}
						>
							<div
								className={cn(
									"rounded-lg border border-gray-200 bg-white p-4",
									currentEmail && "border-blue-500"
								)}
							>
								<button
									className="w-full flex flex-col items-start text-start"
									onClick={() => {
										setSelectedEmail((prev) => {
											setError(null);
											const exists = prev.some((p) => p.id === email.id);
											if (exists) {
												return prev.filter((p) => p.id !== email.id);
											}
											return [...prev, email];
										});
									}}
								>
									<div className="mb-2 w-full">
										<h2 className="text-lg font-semibold">{email.subject}</h2>
										<p className="text-sm text-gray-500">From: {email.from}</p>
									</div>

									<div className="rounded-md bg-gray-50 p-3 text-sm text-gray-700 w-full">
										{email.body}
									</div>
								</button>
							</div>
							{replyEmails.map(
								(r) =>
									r.id === email.id && (
										<div key={r.id}>
											<span className="font-semibold">Reply: </span>
											<span> {r.replyBody}</span>
										</div>
									)
							)}
						</li>
					);
				})}
			</ul>
			<div className="flex items-center gap-2">
				<Button
					disabled={isPending}
					onClick={handleSubmit}
					className="transition-all active:scale-95 flex-1"
				>
					{isPending ? (
						<div className="flex items-center gap-1">
							<Loader2 className="h-4 w-4 animate-spin" /> <span>Drafting...</span>
						</div>
					) : (
						"Draft Replies"
					)}
				</Button>
				<Button
					variant="outline"
					onClick={() => setReplyEmails([])}
					className="flex-1"
					disabled={replyEmails.length === 0}
				>
					Clear Replies
				</Button>
			</div>
			{error && <p className="text-red-500">{error}</p>}
			<ApprovalModal
				open={!!pendingApproval}
				onApprove={handleApprove}
				onCancel={handleCancel}
				header="Approve sending this email?"
				replyEmails={toolApprovalReply}
				approving={approving}
			/>
		</div>
	);
}

export type Email = {
	id: string;
	from: string;
	subject: string;
	body: string;
};

export type Reply = {
	id: string;
	from: string;
	body: string;
	replyBody: string;
	status: string;
};

const emails: Email[] = [
	{
		id: "1",
		from: "hr@northbridgehealth.com",
		subject: "Interview Rescheduling Required",
		body: "We need to shift your interview due to an internal emergency. Are you available tomorrow at 10 AM instead?",
	},
	{
		id: "2",
		from: "support@payflux.co",
		subject: "Action Needed: Suspicious Login Attempt",
		body: "We detected a login from an unrecognized device in Lagos. If this wasn’t you, please reset your password immediately.",
	},
	{
		id: "3",
		from: "procurement@medilineclinic.org",
		subject: "Urgent: Missing Files in Your Submission",
		body: "Your vendor registration form is missing compliance documents. Please resend them today so we can process your application.",
	},
	{
		id: "4",
		from: "operations@swiftcourier.africa",
		subject: "Delivery Issue With Your Package",
		body: "Your parcel couldn’t be delivered due to an address mismatch. Confirm the correct address so we can attempt delivery again.",
	},
	{
		id: "5",
		from: "finance@everbuildconstruct.com",
		subject: "Invoice Discrepancy",
		body: "The amount on your latest invoice doesn’t match our purchase order. Can you confirm the correct billed amount?",
	},
	{
		id: "6",
		from: "manager@arcadecreative.io",
		subject: "Feedback Needed on Client Proposal",
		body: "The client requested two major revisions. Can you review the proposal and update the design direction before noon?",
	},
	{
		id: "7",
		from: "registrar@unitechacademy.edu",
		subject: "Important Notice Regarding Your Application",
		body: "We need your transcript sent directly from your previous institution. Your application is on hold until we receive it.",
	},
	{
		id: "8",
		from: "legal@cloudshield.net",
		subject: "Policy Update: Terms of Service Change",
		body: "We’ve made updates to our data usage policy. Review and acknowledge the changes by logging into your dashboard.",
	},
	{
		id: "9",
		from: "team@brightlabs.ai",
		subject: "Final Reminder: Your Trial Ends Today",
		body: "Your trial expires at midnight. Upgrade now to avoid losing access to your saved projects.",
	},
	{
		id: "10",
		from: "admin@greenfieldestate.ng",
		subject: "Maintenance Notice",
		body: "We’ll shut down water supply for repairs this Saturday between 8 AM and 3 PM. Plan accordingly.",
	},
];
