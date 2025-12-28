"use client";

import { Button } from "@/components/ui/button";
import { Email, Reply } from "./email-agent-client";
import { Loader2 } from "lucide-react";

type Props = {
	open: boolean;
	onApprove: () => void;
	onCancel: () => void;
	header?: string;
	replyEmails: Array<{
		original: Email;
		reply: Reply;
	}>;
	approving: boolean;
};

export default function ApprovalModal({
	open,
	onApprove,
	onCancel,
	header,
	replyEmails,
	approving,
}: Props) {
	if (!open) return null;

	return (
		<div className="fixed inset-0 content-center justify-items-center bg-black/30 z-50 overflow-y-auto py-20 px-4">
			<div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
				<h2 className="text-lg font-semibold mb-2">Approval Needed</h2>
				<p className="text-sm text-gray-600 mb-4">{header}</p>

				<ul className="space-y-3">
					{replyEmails.map(({ original, reply }) => (
						<li key={reply.id} className="border rounded-md overflow-hidden">
							<details className="p-3 cursor-pointer">
								<summary className="font-semibold">{original.subject}</summary>

								<div className="mt-3 text-sm text-gray-700">
									<p className="font-semibold">From</p>
									<p>{original.from}</p>

									<p className="font-semibold mt-3">Original Email</p>
									<p className="bg-gray-50 p-2 rounded">{original.body}</p>

									<p className="font-semibold mt-3">Draft Reply</p>
									<p className="bg-blue-50 p-2 rounded">{reply.replyBody}</p>
								</div>
							</details>
						</li>
					))}
				</ul>

				<div className="flex justify-end gap-2 mt-4">
					<Button variant="outline" onClick={onCancel}>
						Cancel
					</Button>
					<Button onClick={onApprove} disabled={approving}>
						{approving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
					</Button>
				</div>
			</div>
		</div>
	);
}
