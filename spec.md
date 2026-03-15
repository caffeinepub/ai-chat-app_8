# AI Chat App

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- ChatGPT-style chat interface
- Conversation list sidebar (multiple chats)
- Message thread view with user and assistant bubbles
- New chat creation
- Conversation title auto-generated from first message
- Message storage per conversation
- Empty state with suggested prompts
- A bot that replies with a static "AI not available" message (since LLM APIs are not supported)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Store conversations and messages. Support creating conversations, adding messages, listing conversations, and retrieving messages.
2. Frontend: Sidebar with conversation list + new chat button. Main area shows message thread. Input bar at bottom. Responsive layout mimicking ChatGPT.
