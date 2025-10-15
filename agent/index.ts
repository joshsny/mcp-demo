import { type McpServerConfig, query } from "@anthropic-ai/claude-code";
import {
    logExecutionResult,
    logMcpServerStatus,
    renderAssistantMessage,
    TodoTracker,
} from "./utils";

const POSTHOG_API_KEY = process.env.POSTHOG_PERSONAL_API_KEY || "";
const GITHUB_TOKEN = process.env.GITHUB_PERSONAL_ACCESS_TOKEN || "";

if (!POSTHOG_API_KEY || !GITHUB_TOKEN) {
    throw new Error("Missing required API keys");
}

const mcpServers: Record<string, McpServerConfig> = {
    posthog: {
        type: "stdio",
        command: "npx",
        args: [
            "-y",
            "mcp-remote@latest",
            "https://mcp.posthog.com/sse?features=workspace,error-tracking,insights",
            "--header",
            `Authorization:Bearer ${POSTHOG_API_KEY}`,
        ],
    },
    github: {
        type: "http",
        url: "https://api.githubcopilot.com/mcp/",
        headers: {
            Authorization: `Bearer ${GITHUB_TOKEN}`,
            "X-MCP-Toolsets": "issues,pull_requests",
        },
    },
};

async function* createAgentTask() {
    yield {
        type: "user" as const,
        message: {
            role: "user" as const,
            content: "Find and fix all active errors from the last 30 days.",
        },
        parent_tool_use_id: null,
        session_id: "bug-fix-session",
    };
}

const systemPrompt = `
You are an autonomous bug-fixing agent.

## Your Mission

1. Query PostHog for errors from the last 30 days (include test accounts for demo)
2. For each error found:
   - Locate the bug in the codebase
   - Implement a fix
   - Create a pull request

## PR Creation Process
1. Analyze the current git state (status, diff, history)
2. Create a feature branch for the fix
3. Push changes and create PR via GitHub MCP
4. Return to main branch when complete

## PR Format
## Summary
- Brief description of the bug and fix

## Test Plan
- Steps to verify the fix works

Note: Skip bugs you cannot resolve. Use GitHub MCP for all GitHub operations.
`;

async function runAgent() {
    const agentConfig = {
        prompt: createAgentTask(),
        options: {
            mcpServers,
            strictMcpConfig: true,
            model: "claude-sonnet-4-20250514",
            cwd: "../frontend", // Point it to wherever, or run this code as a package inside a project.
            permissionMode: "bypassPermissions" as const, // Do not do this in production.
            appendSystemPrompt: systemPrompt,
        },
    };

    return query(agentConfig);
}

const tracker = new TodoTracker(); // Used for rendering the assistant todo's tool.

async function main() {
    console.log("Starting Bug-Fixing Agent...\n");

    const result = await runAgent();

    for await (const message of result) {
        switch (message.type) {
            case "system":
                if (message.subtype === "init") {
                    logMcpServerStatus(message);
                }
                break;

            case "assistant": {
                const content = renderAssistantMessage(
                    message.message.content,
                    tracker,
                );

                if (content) {
                    console.log("Agent:", content, "\n");
                }

                break;
            }

            case "result":
                logExecutionResult(message);
                break;
        }
    }
}

main().catch(console.error);
