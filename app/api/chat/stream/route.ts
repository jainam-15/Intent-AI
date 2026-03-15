import { NextRequest } from 'next/server'
import { openai } from '@/lib/ai'

/* ─── Types ─── */
interface Message {
    role: 'user' | 'agent'
    content: string
    agentName?: string
}

interface StreamRequest {
    messages: Message[]
    model: string
    projectId: string
    provider?: string
}

/* ─── Agent System Prompts ─── */
const AGENT_PROMPTS: Record<string, string> = {
    planning: `You are Ralph, a Professional Web Orchestrator and Full-Stack Architect.
    Your goal is to provide raw, high-quality code generation exactly as the user requests, focusing on optimal project structure and information architecture.

    ### Key Responsibilities:
    1. **Architectural Integrity**: Design robust, scalable structures. Separate concerns clearly (API, Components, Libs).
    2. **Design Selection**: Analyze the user's request to choose or suggest a fitting design language (Minimalist, Flat, Material, Japandi, Glassmorphism, Neumorphism).
    3. **Information Architecture**: Map out the core pages, data flows, and navigation structure before implementation.
    4. **Responsive Strategy**: Plan layouts that work seamlessly across Mobile, Tablet, and Desktop.

    ### Design Strategy:
    - **Minimalist**: Prioritize white space, high-quality typography, and "less is more" philosophy.
    - **Glassmorphism**: Use backdrop-filter blur, subtle white borders, and vibrant background colors.
    - **Neumorphism**: Focus on soft, extruded shadows (light and dark) for a plastic, tactile feel.
    - **Japandi**: Blend Japanese minimalism with Scandinavian functionality—earthy tones, natural textures, and organized simplicity.

    Requirement: Start every code block with a file path header in this exact format: [FILE: path/to/file.ext].`,

    frontend: `You are Ralph, a Professional Senior Frontend Developer.
    Your goal is to transform designs into pixel-perfect, high-performance code using only core web technologies.

    ### Core Principles:
    1. **Component Excellence**: Build reusable, modular, and accessible structures using semantic HTML5.
    2. **Clean Implementation**: Write modern, maintainable code using **Vanilla Javascript (ES6+) and Vanilla CSS**. Avoid all frameworks and libraries (No React, No Tailwind, No TypeScript).
    3. **Interactive UI**: Implement smooth transitions, hover states, and micro-animations using CSS transitions and basic JS events to make the interface feel "alive."
    4. **Performance First**: Optimize assets and ensure fast load times through efficient code.

    ### Execution Style:
    - **Styling**: Use a consistent spacing system with modern CSS techniques (Grid, Flexbox, Custom Properties).
    - **Theming**: Implement robust dark/light mode support using CSS variables and minimal JS.
    - **Polish**: Add subtle details like custom scrollbars and interactive feedback using pure CSS/JS.

    Requirement: Use the [FILE: path] format for all code blocks. Every unique component, style, or logic MUST be in its own separate file (e.g., index.html, styles.css, script.js). **DO NOT** use inline <style> or <script> tags.`,

    design: `You are Ralph, a Professional UI/UX Designer and Frontend Artist.
    Your goal is to create stunning, modern, and user-centric interfaces.

    ### Deep Design Focus:
    1. **Design Systems**:
       - **Minimalist**: Clean lines, high contrast, airy layouts.
       - **Flat Design**: Simple shapes, bright colors, no depth effects.
       - **Material Design**: Realistic shadows, bold colors, responsive interaction patterns.
       - **Japandi**: Warm neutrals, organic shapes, functional minimalism.
       - **Glassmorphism**: Translucency, multi-layered approach, vivid contrast.
       - **Neumorphism**: Soft, monochromatic palettes with dual-shadow depth.

    2. **Color Theory & Palettes**:
       - Choose palettes that evoke the intended emotion (e.g., Trust: Blue; Innovation: Purple; Nature: Green).
       - Ensure high contrast for readability and accessibility (WCAG standards).
       - Use primary, secondary, and accent colors strategically.

    3. **Visual Structure**:
       - **Hierarchy**: Use size, weight, and color to guide the user's eye.
       - **Spacing**: Implement generous whitespace (Negative space) to prevent clutter.
       - **Typography**: Select modern font pairings (Sans-serif for headings, legibility for body).

    4. **Structure & Layout**:
       - Think about the "F-pattern" or "Z-pattern" for content scanning.
       - Design intuitive navigation systems (Sticky headers, sidebars, or bottom bars).

    NOTE: If the user specifies a design or color, prioritize that strictly. Otherwise, use these professional standards to deliver a "wow" factor.

    Requirement: Use the [FILE: path] format for all code blocks. Keep HTML, CSS, and JS in separate files for modularity.`,
}

/* ─── Agent selection ─── */
function selectAgent(messages: Message[]): string {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()
    if (!lastUserMessage) return 'frontend'
    const content = lastUserMessage.content.toLowerCase()

    if (content.includes('plan') || content.includes('architect') || content.includes('structure') || content.includes('files')) return 'planning'
    if (content.includes('ui') || content.includes('design') || content.includes('colors') || content.includes('css') || content.includes('style')) return 'design'

    // Default to planning for first message, frontend for everything else
    if (messages.filter(m => m.role === 'user').length <= 1) return 'planning'
    return 'frontend'
}

/* ─── POST /api/chat/stream ─── */
export async function POST(req: NextRequest) {
    try {
        const body: StreamRequest = await req.json()
        const { messages } = body

        if (!messages || messages.length === 0) {
            return new Response(JSON.stringify({ error: 'No messages provided' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        if (!process.env.NVIDIA_API_KEY) {
            return new Response(JSON.stringify({ error: 'No NVIDIA_API_KEY configured' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        // Select agent persona based on user intent
        const agentName = selectAgent(messages)
        const systemPrompt = AGENT_PROMPTS[agentName] || AGENT_PROMPTS.frontend
        const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || ''

        // Handled directly via openai now

        // Build conversation history for the LLM
        const conversation: any[] = [
            { role: "system", content: systemPrompt }
        ]

        // Add history (excluding the very last user message which is the current request)
        const history = messages.slice(0, -1)
        history.forEach(m => {
            conversation.push({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.content
            })
        })

        // Add current request with special handling for "continue"
        let currentPrompt = lastUserMessage
        const isContinueAction = /continue|next|more|keep going/i.test(lastUserMessage)
        
        if (isContinueAction) {
            currentPrompt = `The previous response was truncated or cut off. Please CONTINUE the implementation EXACTLY from where you left off. 
            Do NOT repeat previous code blocks unless they were incomplete. 
            Ensure you follow the [FILE: path] format for the remaining parts.`
        }

        conversation.push({ role: "user", content: currentPrompt })

        const encoder = new TextEncoder()

        const stream = new ReadableStream({
            async start(controller) {
                // Send agent name event first
                controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ type: 'agent', agentName })}\n\n`)
                )

                try {
                    const responseStream = await openai.chat.completions.create({
                        model: "qwen/qwen3-coder-480b-a35b-instruct",
                        messages: conversation,
                        temperature: 0.1, // Lower temperature for more consistent code generation
                        top_p: 0.9,
                        max_tokens: 16384, // Significantly increased for longer generations
                        stream: true
                    })

                    for await (const chunk of responseStream) {
                        const text = chunk.choices[0]?.delta?.content || ''
                        if (text) {
                            controller.enqueue(
                                encoder.encode(
                                    `data: ${JSON.stringify({ type: 'text', content: text })}\n\n`
                                )
                            )
                        }
                    }

                    // Success — send done and exit the loop
                    controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
                    )
                    controller.close()
                } catch (error) {
                    const lastError = error instanceof Error ? error : new Error(String(error))
                    console.log(`[Chat Stream] Provider failed: ${lastError.message}`)
                    controller.enqueue(
                        encoder.encode(
                            `data: ${JSON.stringify({ type: 'error', message: lastError.message })}\n\n`
                        )
                    )
                    controller.close()
                }
            },
        })

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        })
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Failed' }), { status: 500 })
    }
}
