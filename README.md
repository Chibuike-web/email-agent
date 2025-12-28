# Email Agent with ToolLoopAgent and Human Approval

This project shows how to build an email reply agent using the Vercel AI SDK ToolLoopAgent, tool approval flow and Next.js.  
The agent parses emails, classifies them, drafts replies and asks for approval before sending.

## Features

- Parse raw emails into structured objects
- Categorise emails and detect urgency
- Auto draft reply messages
- Human in the loop approval before sending
- ToolLoopAgent handles multi step workflows
- Clean tool based architecture

## How It Works

1. Fetch or load emails
2. Send selected emails to the agent
3. The agent runs tools in this sequence:
   - `parseEmail`
   - `replyEmail`
   - `sendEmail`
4. `sendEmail` requires approval
5. The UI displays drafts for review
6. Once approved, the agent completes the send action

## Tools

### `parseEmail`

Splits raw emails into structured objects and assigns category and urgency.

### `replyEmail`

Generates reply drafts based on parsed emails.

### `sendEmail`

Sends drafted replies.  
Requires approval before executing.

## API Route

The POST route runs the agent and returns either:

- A final list of replies
- A pending approval response containing the replies, tool call and approvalId

### Example Approval Response

```ts
{
  pendingApproval: true,
  approvalId: "string",
  toolCall: {
    type: "tool-call",
    toolCallId: "string",
    toolName: "sendEmail",
    input: {
      replies: [
        { id: "1", from: "...", replyBody: "..." }
      ]
    }
  },
  replies: [
    { id: "1", from: "...", replyBody: "..." }
  ],
  messages: []
}
```

## Tech Stack

- Next.js
- Vercel AI SDK
- ToolLoopAgent
- Zod
- TypeScript

## Running the Project

```bash
bun install
bun dev
```

## Notes

This is a demo implementation.  
To use it in production, you would:

- Replace mocked emails with a real email provider
- Store drafts and approval states
- Secure the agent actions with auth
