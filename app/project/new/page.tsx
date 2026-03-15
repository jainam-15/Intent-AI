'use client'

import React, { useState, useEffect, useRef, Suspense } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
// import { saveProject } from '@/lib/storage'

/* ─── Types ─── */
interface StageData {
    status: 'pending' | 'running' | 'complete' | 'error'
    label: string
    output: string
    error?: string
}

type StageName = 'orchestration'

const STAGE_ORDER: StageName[] = ['orchestration']
const RocketIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em' }}>
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-5c1.62-2.2 5-3 5-3" />
        <path d="M12 15v5s3.03-.55 5-2c2.2-1.62 3-5 3-5" />
    </svg>
)
const STAGE_TITLES: Record<StageName, string> = {
    orchestration: 'Orchestrating',
}

/* ─── AI Provider Icons ─── */
const GeminiIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="#8E75FF" />
        <path d="M12 6L13.2 10.8L18 12L13.2 13.2L12 18L10.8 13.2L6 12L10.8 10.8L12 6Z" fill="white" fillOpacity="0.5" />
    </svg>
)

const ClaudeIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="16" height="16" rx="2" stroke="#D97757" strokeWidth="2" />
        <path d="M8 9H16" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 12H16" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 15H12" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
    </svg>
)

const GPTIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" stroke="#10A37F" strokeWidth="2" />
        <path d="M8 12L12 16L16 12L12 8L8 12Z" fill="#10A37F" />
    </svg>
)

const GroqIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="#F59E0B" />
    </svg>
)

const MODELS: { id: string; name: string; provider: 'gemini' | 'groq' | 'openrouter' | 'nvidia'; icon: React.ReactNode; desc: string }[] = [
    { id: 'qwen/qwen3-coder-480b-a35b-instruct', name: 'Qwen 3 Coder (Nvidia)', provider: 'nvidia', icon: <GPTIcon />, desc: 'Primary powerful coding model.' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', icon: <GeminiIcon />, desc: 'Fast, efficient, and great for most apps.' },
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'openrouter', icon: <ClaudeIcon />, desc: 'Most intelligent for high-fidelity code.' },
    { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus', provider: 'openrouter', icon: <ClaudeIcon />, desc: 'Creative and powerful for complex projects.' },
    { id: 'openai/gpt-4o', name: 'ChatGPT (GPT-4o)', provider: 'openrouter', icon: <GPTIcon />, desc: 'Versatile and powerful logic engine.' },
    { id: 'llama-3.3-70b-versatile', name: 'Groq (Llama 3.3)', provider: 'groq', icon: <GroqIcon />, desc: 'Ultra-low latency for rapid iterations.' },
]

/* ─── Build Pipeline Component ─── */
function BuildPipeline() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const { data: session } = useSession()
    const urlPrompt = searchParams.get('prompt') || ''

    // Wizard State
    const [step, setStep] = useState(1)
    const [projectName, setProjectName] = useState('')
    const [selectedModelId, setSelectedModelId] = useState(MODELS[0].id)
    const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false)
    const [prompt, setPrompt] = useState(urlPrompt)
    const [isBuilding, setIsBuilding] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [showTokenError, setShowTokenError] = useState(false)

    // Pipeline State
    const [stages, setStages] = useState<Record<StageName, StageData>>({
        orchestration: { status: 'pending', label: 'Ralph is Orchestrating your Project...', output: '' },
    })
    const stagesRef = useRef(stages)
    stagesRef.current = stages

    const [projectId, setProjectId] = useState<string | null>(null)
    const projectIdRef = useRef<string | null>(null)
    projectIdRef.current = projectId

    const [isDone, setIsDone] = useState(false)
    const [activeStage, setActiveStage] = useState<StageName | null>(null)
    const outputRef = useRef<HTMLDivElement>(null)

    // Auto-scroll output
    useEffect(() => {
        if (outputRef.current) {
            outputRef.current.scrollTop = outputRef.current.scrollHeight
        }
    }, [stages, activeStage])

    const startBuild = async () => {
        setIsBuilding(true)
        setShowTokenError(false)
        const modelConfig = MODELS.find(m => m.id === selectedModelId) || MODELS[0]

        try {
            const response = await fetch('/api/build', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    model: modelConfig.id,
                    provider: modelConfig.provider
                }),
            })

            if (response.status === 402) {
                setShowTokenError(true)
                setIsBuilding(false)
                return
            }

            if (!response.ok || !response.body) {
                setStages(prev => ({
                    ...prev,
                    orchestration: { ...prev.orchestration, status: 'error', error: 'Failed to connect to build server' }
                }))
                setIsBuilding(false)
                return
            }

            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })
                const lines = buffer.split('\n')
                buffer = lines.pop() || ''

                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue
                    const data = line.slice(6).trim()
                    if (!data) continue

                    try {
                        const parsed = JSON.parse(data)

                        if (parsed.type === 'projectId') {
                            setProjectId(parsed.id)
                        } else if (parsed.type === 'stage') {
                            const stage = parsed.stage as StageName
                            setStages(prev => ({
                                ...prev,
                                [stage]: {
                                    ...prev[stage],
                                    status: parsed.status,
                                    label: parsed.label || prev[stage].label,
                                    error: parsed.error,
                                },
                            }))
                            if (parsed.status === 'running') {
                                setActiveStage(stage)
                            }
                        } else if (parsed.type === 'text') {
                            const stage = parsed.stage as StageName
                            setStages(prev => ({
                                ...prev,
                                [stage]: {
                                    ...prev[stage],
                                    output: prev[stage].output + parsed.content,
                                },
                            }))
                        } else if (parsed.type === 'done') {
                            const finalStages = stagesRef.current
                            const finalProjectId = projectIdRef.current

                            setIsSaving(true)
                            try {

                                // Robust Multi-File Extraction
                                const filesMap = new Map<string, { path: string; lang: string; content: string }>()
                                STAGE_ORDER.forEach(stage => {
                                    const output = finalStages[stage].output
                                    const blocks = output.split(/\[FILE:\s*/)
                                    blocks.forEach(block => {
                                        if (!block.trim()) return
                                        const pathEnd = block.indexOf(']')
                                        if (pathEnd === -1) return
                                        let path = block.substring(0, pathEnd).trim().replace(/[\[\]'"]/g, '').trim()
                                        const remaining = block.substring(pathEnd + 1)
                                        const codeMatch = remaining.match(/```(?:\w+)?\n([\s\S]*?)```/)
                                        let content = codeMatch ? codeMatch[1].trim() : remaining.trim()
                                        if (path && content) {
                                            const ext = path.split('.').pop() || 'txt'
                                            filesMap.set(path, { path, lang: ext, content })
                                        }
                                    })
                                })

                                const files = Array.from(filesMap.values())

                                if (finalProjectId) {
                                    await fetch('/api/project/save', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            id: finalProjectId,
                                            name: projectName || 'New Project',
                                            prompt: prompt || 'AI Generated Project',
                                            messages: [
                                                { role: 'user', content: prompt || 'AI Generated Project' },
                                                { role: 'agent', agentName: 'orchestration', content: finalStages.orchestration.output },
                                            ],
                                            files,
                                            provider: (MODELS.find(m => m.id === selectedModelId) || MODELS[0]).provider
                                        })
                                    })
                                }
                            } catch (err) {
                                console.error('Error during finalization:', err)
                            } finally {
                                setIsSaving(false)
                                setIsDone(true)
                            }
                        }
                    } catch (e) {
                        console.error('Error parsing SSE data:', e)
                    }
                }
            }
        } catch (error) {
            console.error('Build pipeline error:', error)
        }
    }

    // Wizard Screens
    if (!isBuilding) {
        if (step === 1) {
            return (
                <div className="build-pipeline-page">
                    <div className="build-input-container">
                        <div className="wizard-progress">Step 1 of 3</div>
                        <div className="build-input-header">
                            <h1>Name your project</h1>
                            <p>Give your project a descriptive name to stay organized.</p>
                        </div>
                        <div className="build-input-form">
                            <input
                                type="text"
                                className="input"
                                placeholder="e.g. Budget Planner App"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                autoFocus
                            />
                            <button className="btn btn-primary btn-lg" onClick={() => setStep(2)} disabled={!projectName.trim()}>
                                Next
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            )
        }

        if (step === 2) {
            return (
                <div className="build-pipeline-page">
                    <div className="build-input-container">
                        <div className="wizard-progress">Step 2 of 3</div>
                        <div className="build-input-header">
                            <h1>Select your AI engine</h1>
                            <p>Choose the model that best fits your project requirements.</p>
                        </div>
                        <div className="dropdown-container">
                            <label className="dropdown-label">Choose your AI Orchestrator</label>

                            <div className="custom-select-container">
                                <div
                                    className="custom-select-trigger"
                                    onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                                >
                                    <div className="selected-value">
                                        <div className="model-select-icon">
                                            {MODELS.find(m => m.id === selectedModelId)?.icon}
                                        </div>
                                        <span>{MODELS.find(m => m.id === selectedModelId)?.name}</span>
                                    </div>
                                    <div className="dropdown-arrow" style={{ transform: isModelDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                            <path d="M6 9l6 6 6-6" />
                                        </svg>
                                    </div>
                                </div>

                                {isModelDropdownOpen && (
                                    <>
                                        <div
                                            style={{ position: 'fixed', inset: 0, zIndex: 999 }}
                                            onClick={() => setIsModelDropdownOpen(false)}
                                        />
                                        <div className="custom-select-dropdown">
                                            {MODELS.map(m => (
                                                <div
                                                    key={m.id}
                                                    className={`custom-select-option ${selectedModelId === m.id ? 'active' : ''}`}
                                                    onClick={() => {
                                                        setSelectedModelId(m.id)
                                                        setIsModelDropdownOpen(false)
                                                    }}
                                                >
                                                    <div className="model-select-icon">{m.icon}</div>
                                                    <span>{m.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Selected Model Description Card */}
                            {(() => {
                                const m = MODELS.find(mod => mod.id === selectedModelId);
                                if (!m) return null;
                                return (
                                    <div className="model-info-card animate-fade-in">
                                        <div className="model-info-icon">{m.icon}</div>
                                        <div className="model-info-content">
                                            <h4>{m.name}</h4>
                                            <p>{m.desc}</p>
                                        </div>
                                        <div className="model-badge">{m.provider}</div>
                                    </div>
                                );
                            })()}
                        </div>
                        <div className="wizard-actions">
                            <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                            <button className="btn btn-primary" onClick={() => setStep(3)}>Next Step</button>
                        </div>
                    </div>
                </div>
            )
        }

        if (step === 3) {
            return (
                <div className="build-pipeline-page">
                    <div className="build-input-container">
                        <div className="wizard-progress">Step 3 of 3</div>
                        <div className="build-input-header">
                            <h1>What should {projectName} do?</h1>
                            <p>Describe the features and functionality of your app.</p>
                        </div>
                        <div className="build-input-form">
                            <textarea
                                className="build-input-textarea"
                                placeholder="e.g. Build a budget planner app with income/expense tracking, charts, and savings goals..."
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={4}
                                autoFocus
                            />
                            <div className="wizard-actions">
                                <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
                                <button className="btn btn-primary btn-lg" onClick={startBuild} disabled={!prompt.trim()}>
                                    Start Building
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M5 12h14M12 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )
        }
    }

    // Token Error Modal
    if (showTokenError) {
        return (
            <div className="modal-overlay">
                <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>🪙</div>
                    <h3>Insufficient Tokens</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
                        You need at least 3 tokens to start a build. Your tokens will automatically refill in few minutes.
                    </p>
                    <div className="flex gap-4">
                        <button className="btn btn-secondary flex-1" onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
                        <button className="btn btn-primary flex-1" onClick={() => router.push('/pricing')}>Upgrade Plan</button>
                    </div>
                </div>
            </div>
        )
    }

    const completedCount = STAGE_ORDER.filter(s => stages[s].status === 'complete').length
    const errorCount = STAGE_ORDER.filter(s => stages[s].status === 'error').length
    const hasErrors = errorCount > 0
    const allFailed = errorCount === STAGE_ORDER.length
    const isSuccess = isDone && completedCount > 0 && !allFailed

    return (
        <div className="build-pipeline-page">
            <div className="build-pipeline-container">
                {/* Header */}
                <div className="build-pipeline-header">
                    <div className="build-pipeline-spinner">
                        {!isDone && <div className="spinner" />}
                        {isDone && !allFailed && <span style={{ fontSize: '2rem' }}>🚀</span>}
                        {isDone && allFailed && <span style={{ fontSize: '2rem' }}>⚠️</span>}
                    </div>
                    <h1>
                        {!isDone && `Ralph is building ${projectName}...`}
                        {isSuccess && 'Your project is ready!'}
                        {isDone && allFailed && 'Build failed'}
                        {isDone && hasErrors && !allFailed && `Build completed with ${errorCount} error(s)`}
                    </h1>
                    <p className="build-pipeline-subtitle">
                        {!isDone && 'Analyzing your requirements, designing the UI, generating code, and preparing your preview.'}
                        {isSuccess && !hasErrors && `All ${STAGE_ORDER.length} stages completed successfully.`}
                        {isDone && allFailed && 'All stages failed. Please try again.'}
                        {isDone && hasErrors && !allFailed && `${completedCount} of ${STAGE_ORDER.length} stages succeeded.`}
                    </p>
                </div>

                {/* Stage Progress */}
                <div className="build-pipeline-stages">
                    {STAGE_ORDER.map((stage) => {
                        const s = stages[stage]
                        return (
                            <button key={stage} className={`build-stage ${s.status} ${activeStage === stage ? 'active' : ''}`} onClick={() => setActiveStage(stage)}>
                                <span className="build-stage-icon"><RocketIcon /></span>
                                <div className="build-stage-info">
                                    <span className="build-stage-title">{STAGE_TITLES[stage]}</span>
                                    <span className="build-stage-label">{s.label}</span>
                                </div>
                                <span className={`build-stage-status build-stage-status-${s.status}`}>
                                    {s.status === 'complete' && 'Complete'}
                                    {s.status === 'running' && (s.label?.includes('Retrying') ? 'Retrying...' : 'In progress')}
                                    {s.status === 'error' && 'Error'}
                                    {s.status === 'pending' && ''}
                                </span>
                            </button>
                        )
                    })}
                </div>

                {/* Output Panel */}
                {activeStage && (stages[activeStage].output || stages[activeStage].error) && (
                    <div className="build-output-panel" ref={outputRef}>
                        <div className="build-output-header">
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><RocketIcon /> {STAGE_TITLES[activeStage]} {stages[activeStage].error ? 'Error' : 'Output'}</span>
                        </div>
                        {stages[activeStage].error && (
                            <div style={{ padding: 'var(--space-4)', color: 'var(--status-error)', fontSize: 'var(--text-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                    <line x1="12" y1="9" x2="12" y2="13" />
                                    <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                                {stages[activeStage].error}
                            </div>
                        )}
                        {stages[activeStage].output && (
                            <pre className="build-output-content">
                                {stages[activeStage].output}
                            </pre>
                        )}
                    </div>
                )}

                {/* Progress bar */}
                <div className="build-progress">
                    <div className="build-progress-bar">
                        <div className="build-progress-fill" style={{ width: `${(completedCount / STAGE_ORDER.length) * 100}%` }} />
                    </div>
                    <span className="build-progress-text">{completedCount}/{STAGE_ORDER.length} stages</span>
                </div>

                {/* CTA when done */}
                {(isDone || isSaving) && (
                    <div className="build-done-actions">
                        {isSaving && (
                            <button className="btn btn-primary btn-lg" disabled>
                                <div className="spinner-sm" style={{ marginRight: 'var(--space-2)' }} />
                                Finalizing Project...
                            </button>
                        )}
                        {isDone && isSuccess && (
                            <a href={`/project/${projectId || 'result'}`} className="btn btn-primary btn-lg">
                                Open Workspace
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </a>
                        )}
                        {isDone && allFailed && (
                            <button className="btn btn-primary btn-lg" onClick={() => window.location.reload()}>
                                Try Again
                            </button>
                        )}
                        <a href="/dashboard" className="btn btn-secondary btn-lg">Back to Dashboard</a>
                    </div>
                )}
            </div>
        </div>
    )
}

export default function NewProjectPage() {
    return (
        <Suspense fallback={<div className="build-pipeline-page"><div className="build-pipeline-container"><div className="build-pipeline-header"><div className="spinner" /><h1>Loading...</h1></div></div></div>}>
            <BuildPipeline />
        </Suspense>
    )
}
