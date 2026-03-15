import OpenAI from 'openai';

// ─── Native OpenAI Client (NVIDIA Endpoint) ───
// Primary: NVIDIA Qwen model

export type AIModel = 'gemini' | 'gpt-4' | 'claude' | 'openrouter' | 'nvidia';

export interface AIResponse {
    content: string;
    tokensUsed: number;
    model: AIModel;
}

export const openai = new OpenAI({
    apiKey: process.env.NVIDIA_API_KEY || '',
    baseURL: 'https://integrate.api.nvidia.com/v1',
});

// ─── Credit cost per agent call ───
export const AGENT_CREDIT_COSTS: Record<string, number> = {
    clarifying: 0.5,
    planning: 1,
    design: 1,
    frontend: 2,
    backend: 2,
    testing: 1,
    debugging: 1,
    deploy: 0.5,
}

// Calculate total credits for a full build
export function calculateBuildCredits(agents: string[]): number {
    return agents.reduce((sum, agent) => sum + (AGENT_CREDIT_COSTS[agent] || 1), 0)
}
