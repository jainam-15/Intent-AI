import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { saveProject, type ProjectData } from './storage'
import { deductTokens, checkAndRefillTokens } from './tokens'
import { hasCredits } from './credits'
import { AGENT_CREDIT_COSTS } from './ai'

/* ─── Tool: Select Agent ─── */
export const selectAgentTool = tool(
    async ({ userMessage, messageCount }) => {
        const content = userMessage.toLowerCase()

        if (
            content.includes('plan') ||
            content.includes('architect') ||
            content.includes('structure') ||
            content.includes('files')
        ) {
            return 'planning'
        }

        if (
            content.includes('ui') ||
            content.includes('design') ||
            content.includes('colors') ||
            content.includes('css') ||
            content.includes('style')
        ) {
            return 'design'
        }

        // Default to planning for first message, frontend for everything else
        if (messageCount <= 1) return 'planning'
        return 'frontend'
    },
    {
        name: 'select_agent',
        description:
            'Analyzes the user message intent and selects the appropriate agent persona (planning, frontend, or design). Call this before generating a response to determine which specialist should handle the request.',
        schema: z.object({
            userMessage: z.string().describe('The latest user message content'),
            messageCount: z
                .number()
                .describe('Total number of user messages in the conversation so far'),
        }),
    }
)

/* ─── Tool: Extract Files ─── */
export const extractFilesTool = tool(
    async ({ agentOutput }) => {
        const files: Array<{ path: string; lang: string; content: string }> = []
        const fileBlockRegex = /\[FILE:\s*(.+?)\]\s*\n```[\w]*\n([\s\S]*?)```/g

        let match: RegExpExecArray | null
        while ((match = fileBlockRegex.exec(agentOutput)) !== null) {
            const filePath = match[1].trim()
            const content = match[2].trim()
            const ext = filePath.split('.').pop() || 'txt'
            files.push({ path: filePath, lang: ext, content })
        }

        return JSON.stringify(files)
    },
    {
        name: 'extract_files',
        description:
            'Parses [FILE: path/to/file.ext] code blocks from agent output into structured file objects with path, language, and content.',
        schema: z.object({
            agentOutput: z.string().describe('The full text output from an agent containing [FILE: ...] blocks'),
        }),
    }
)

/* ─── Tool: Save Project ─── */
export const saveProjectTool = tool(
    async ({ projectId, name, prompt, filesJson, messagesJson, provider, userId }) => {
        const files = JSON.parse(filesJson || '[]')
        const messages = JSON.parse(messagesJson || '[]')

        const projectData: ProjectData = {
            id: projectId,
            name,
            prompt,
            files,
            messages,
            createdAt: new Date().toISOString(),
            provider: (provider as 'gemini' | 'groq' | 'openrouter') || 'gemini',
            userId,
        }

        await saveProject(projectData)
        return `Project "${name}" saved successfully with ${files.length} files and ${messages.length} messages.`
    },
    {
        name: 'save_project',
        description: 'Persists project data (files, messages, metadata) to Supabase.',
        schema: z.object({
            projectId: z.string().describe('UUID of the project'),
            name: z.string().describe('Project display name'),
            prompt: z.string().describe('Original user prompt'),
            filesJson: z.string().describe('JSON stringified array of {path, lang, content} file objects'),
            messagesJson: z.string().describe('JSON stringified array of {role, content, agentName?} message objects'),
            provider: z.string().optional().describe('AI provider used (gemini, groq, openrouter)'),
            userId: z.string().optional().describe('User ID who owns the project'),
        }),
    }
)

/* ─── Tool: Deduct Credits ─── */
export const deductCreditsTool = tool(
    async ({ userId, amount }) => {
        const result = await deductTokens(userId, amount)
        if (result.error) {
            return JSON.stringify({ success: false, error: result.error })
        }
        return JSON.stringify({ success: true, creditsRemaining: result.credits })
    },
    {
        name: 'deduct_credits',
        description: 'Deducts credits from a user account before performing an AI operation. Automatically checks for refill eligibility first.',
        schema: z.object({
            userId: z.string().describe('The user ID to deduct credits from'),
            amount: z.number().default(3).describe('Number of credits to deduct (default: 3)'),
        }),
    }
)

/* ─── Tool: Check Credits ─── */
export const checkCreditsTool = tool(
    async ({ currentCredits, agentName }) => {
        const sufficient = hasCredits(currentCredits, agentName)
        const cost = AGENT_CREDIT_COSTS[agentName] || 1
        return JSON.stringify({
            sufficient,
            cost,
            currentCredits,
            remaining: currentCredits - cost,
        })
    },
    {
        name: 'check_credits',
        description: 'Checks if the user has enough credits to run a specific agent. Returns cost and remaining balance.',
        schema: z.object({
            currentCredits: z.number().describe('Current credit balance of the user'),
            agentName: z.string().describe('Name of the agent to check cost for (e.g., planning, frontend, design)'),
        }),
    }
)

/* ─── Export all tools as an array ─── */
export const allTools = [
    selectAgentTool,
    extractFilesTool,
    saveProjectTool,
    deductCreditsTool,
    checkCreditsTool,
]
