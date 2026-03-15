import { AGENT_CREDIT_COSTS } from './ai'

// ─── Credit System ───

export type PlanType = 'free' | 'standard' | 'pro' | 'enterprise'

export interface PlanConfig {
    name: string
    monthlyCredits: number
    price: number
    features: string[]
    canPurchaseExtra: boolean
    systemPromptEdit: boolean
    ultraThinking: boolean
    githubIntegration: boolean
    forkTasks: boolean
    customAgents: boolean
}

export const PLANS: Record<PlanType, PlanConfig> = {
    free: {
        name: 'Free',
        monthlyCredits: 10,
        price: 0,
        features: [
            '10 free monthly credits',
            'All core platform features',
            'Build Web and Mobile experiences',
            'Access to advanced models',
            'One-click LLM integration',
        ],
        canPurchaseExtra: false,
        systemPromptEdit: false,
        ultraThinking: false,
        githubIntegration: false,
        forkTasks: false,
        customAgents: false,
    },
    standard: {
        name: 'Standard',
        monthlyCredits: 100,
        price: 20,
        features: [
            'Build web & mobile apps',
            'Private project hosting',
            '100 credits per month',
            'Purchase extra credits',
            'GitHub integration',
            'Fork tasks',
        ],
        canPurchaseExtra: true,
        systemPromptEdit: false,
        ultraThinking: false,
        githubIntegration: true,
        forkTasks: true,
        customAgents: false,
    },
    pro: {
        name: 'Pro',
        monthlyCredits: 750,
        price: 200,
        features: [
            '1M context window',
            'Ultra thinking',
            'System Prompt Edit',
            'Create custom AI agents',
            'High-performance computing',
            '750 Monthly Credits',
            'Priority customer support',
        ],
        canPurchaseExtra: true,
        systemPromptEdit: true,
        ultraThinking: true,
        githubIntegration: true,
        forkTasks: true,
        customAgents: true,
    },
    enterprise: {
        name: 'Enterprise',
        monthlyCredits: 5000,
        price: 0, // custom pricing
        features: [
            'Everything in Pro',
            'SSO (SAML/OAuth/OpenID)',
            'Team workspaces',
            'Role-based access control',
            'App health monitoring',
            'Audit logs',
            'Priority support',
        ],
        canPurchaseExtra: true,
        systemPromptEdit: true,
        ultraThinking: true,
        githubIntegration: true,
        forkTasks: true,
        customAgents: true,
    },
}

// Check if user has enough credits for an operation
export function hasCredits(currentCredits: number, agentName: string): boolean {
    const cost = AGENT_CREDIT_COSTS[agentName] || 1
    return currentCredits >= cost
}

// Calculate credits for a full build pipeline
export function calculateFullBuildCost(): number {
    const pipeline = ['clarifying', 'planning', 'design', 'frontend', 'backend', 'testing', 'debugging', 'deploy']
    return pipeline.reduce((sum, agent) => sum + (AGENT_CREDIT_COSTS[agent] || 1), 0)
}

// Calculate credits for an iteration (modify existing project)
export function calculateIterationCost(): number {
    const pipeline = ['planning', 'frontend', 'testing']
    return pipeline.reduce((sum, agent) => sum + (AGENT_CREDIT_COSTS[agent] || 1), 0)
}

// Extra credit purchase packages
export const CREDIT_PACKAGES = [
    { credits: 10, price: 5 },
    { credits: 25, price: 10 },
    { credits: 100, price: 35 },
    { credits: 500, price: 150 },
]
