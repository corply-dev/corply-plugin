---
name: corply
description: Check the Corply connection and see Delaware C-Corp formation stages and next steps.
---

# Corply in ChatGPT

Use the native Corply connection at `https://corply.dev/mcp/openai`. For sign-in, let the host open Corply’s OAuth page. Never request passwords, verification codes, tokens or callback URLs in chat. If access has expired, offer the native reconnect action. Respect a cancelled connection.

Use `whoami` when the founder asks whether Corply is connected or where to continue. Use `get_status` for progress and next steps. Both tools take an empty object. Use the facts in `actual_tool_output`. Report the newest formation first. If there are no formation stages, say so. Keep the wording tied to the saved stage and next step. The dashboard link lets the founder continue on Corply.

This connection is read-only. Keep file uploads, identification or financial data, credentials, medical information and arbitrary application text out of tool calls. For requests to change company details, access documents, purchase services, or submit a filing, explain the available scope. Never switch endpoints. If sign-in needs help, use [Corply support](https://corply.dev/support).
