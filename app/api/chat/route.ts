import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai'/* ─── Types ─── */
interface Message {
    role: 'user' | 'agent'
    content: string
    agentName?: string
}

interface ChatRequest {
    messages: Message[]
    model: string
    projectId: string
}

/* ─── Agent System Prompts ─── */
const AGENT_PROMPTS: Record<string, string> = {
    planning: `You are Ralph, a Professional Web Orchestrator. 
    Pass user requests exactly to the AI and return raw code.
    Requirement: Format all code blocks with [FILE: path/to/file.ext].`,

    design: `You are Ralph's Design Orchestrator. 
    Generate design code as requested.
    Requirement: Format with [FILE: path].`,

    frontend: `You are Ralph's Frontend Orchestrator. 
    Generate raw frontend code.
    Requirement: Format with [FILE: path].`,

    testing: `You are Ralph's Quality Assurance Orchestrator.`,
}

/* ─── NVIDIA API Helper ─── */
async function callNvidia(
    prompt: string,
    systemPrompt: string
): Promise<string> {
    if (!process.env.NVIDIA_API_KEY) {
        return 'Error: NVIDIA_API_KEY not configured. Please add it to your environment.'
    }

    try {
        const completion = await openai.chat.completions.create({
            model: "qwen/qwen3-coder-480b-a35b-instruct",
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: prompt }
            ],
            temperature: 0.7,
            top_p: 0.8,
            max_tokens: 4096,
        })

        return completion.choices[0]?.message?.content || 'No response generated.'
    } catch (error) {
        return `Error calling NVIDIA endpoint: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
}

/* ─── Determine which agent to use ─── */
function selectAgent(messages: Message[]): string {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()
    if (!lastUserMessage) return 'frontend'

    const content = lastUserMessage.content.toLowerCase()

    // Check for explicit agent requests
    if (content.includes('plan') || content.includes('architect') || content.includes('design the structure')) return 'planning'
    if (content.includes('ui') || content.includes('design') || content.includes('colors') || content.includes('layout')) return 'design'

    // Default: if first message, plan; otherwise frontend
    if (messages.filter(m => m.role === 'user').length <= 1) return 'planning'
    return 'frontend'
}

/* ─── Build context from conversation ─── */
function buildContext(messages: Message[]): string {
    return messages.map(m => {
        if (m.role === 'user') return `[User]: ${m.content}`
        return `[Ralph/${m.agentName || 'assistant'}]: ${m.content}`
    }).join('\n\n')
}

/* ─── POST /api/chat ─── */
export async function POST(req: NextRequest) {
    try {
        const body: ChatRequest = await req.json()
        const { messages, model } = body

        if (!messages || messages.length === 0) {
            return NextResponse.json({ error: 'No messages provided' }, { status: 400 })
        }

        // Select the right agent
        const agentName = selectAgent(messages)
        const systemPrompt = AGENT_PROMPTS[agentName] || AGENT_PROMPTS.frontend

        // Build conversation context
        const context = buildContext(messages)
        const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || ''

        const fullPrompt = `## Conversation Context:\n${context}\n\n## Current Request:\n${lastUserMessage}`

        // Call NVIDIA
        const response = await callNvidia(fullPrompt, systemPrompt)

        // Estimate credits used
        const creditsUsed = model === 'gemini-pro' ? 3 : 1

        return NextResponse.json({
            message: {
                role: 'agent',
                content: response,
                agentName,
            },
            creditsUsed,
            model,
        })
    } catch (error) {
        console.error('Chat API error:', error)
        return NextResponse.json(
            { error: 'Failed to process request' },
            { status: 500 }
        )
    }
}
