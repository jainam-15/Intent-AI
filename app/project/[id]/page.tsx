'use client'

import { useState, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
// import { getProject, saveProject } from '@/lib/storage'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'


/* ─── Types ─── */
interface Message {
    id: string
    role: 'user' | 'agent'
    content: string
    agentName?: string
}

/* ─── Mock agent messages ─── */
const initialMessages: Message[] = []

/* ─── Smart Preview Transformer ─── */
function SmartTransform(activeFile: any, allFiles: any[]) {
    // Determine the "Entry File" to preview
    // If active file is HTML/JSX, preview it. 
    // Otherwise, try to find index.html or page.tsx as a fallback entry point.
    let targetFile = activeFile
    const isPreviewable = (f: any) => f.path.endsWith('.html') || f.path.endsWith('.tsx') || f.path.endsWith('.jsx')

    if (!isPreviewable(activeFile)) {
        targetFile = allFiles.find(f => f.path.endsWith('index.html')) ||
            allFiles.find(f => f.path.includes('page.tsx')) ||
            allFiles.find(f => f.path.includes('App.js')) ||
            allFiles.find(isPreviewable) ||
            activeFile
    }

    const { content, path } = targetFile

    // 1. If it's plain HTML
    if (path.endsWith('.html')) {
        let html = content
        // Inject global CSS if found
        const cssFile = allFiles.find(f => f.path.endsWith('.css'))
        if (cssFile) {
            html = `<style>${cssFile.content}</style>\n${html}`
        }
        return html
    }

    // 2. If it's JSX/TSX, apply "Ralph Transform"
    try {
        const returnMatch = content.match(/return\s*\(\s*([\s\S]*?)\s*\)\s*}/) ||
            content.match(/return\s*([\s\S]*?)\s*}/)

        if (!returnMatch) {
            if (isPreviewable(targetFile)) return content // Raw render for simple files
            return `<div class="p-8 text-center text-gray-500">Preview not available for <b>${path}</b>. Try selecting an HTML or React file.</div>`
        }

        let html = returnMatch[1]
        html = html.replace(/className=/g, 'class=')
        html = html.replace(/\{['"](.*?)['"]\}/g, '$1')
        html = html.replace(/\{(\d+)\}/g, '$1')

        // Inject all CSS files found in the project
        const cssFiles = allFiles.filter(f => f.path.endsWith('.css'))
        const globalStyles = cssFiles.map(f => `/* ${f.path} */\n${f.content}`).join('\n\n')
        if (globalStyles) {
            html = `<style>${globalStyles}</style>\n${html}`
        }

        return html
    } catch (e) {
        return `<div class="p-8 text-red-500">Error rendering preview: ${e}</div>`
    }
}

function PreviewSandbox({ activeFile, allFiles }: { activeFile: any, allFiles: any[] }) {
    const htmlContent = SmartTransform(activeFile, allFiles)

    const srcDoc = `
        <!DOCTYPE html>
        <html>
            <head>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    body { background: #0a0a0a; color: #ededed; overflow-x: hidden; font-family: system-ui, sans-serif; }
                    ::-webkit-scrollbar { width: 8px; }
                    ::-webkit-scrollbar-track { background: #1a1a1a; }
                    ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
                </style>
            </head>
            <body>
                <div id="root">
                    ${htmlContent}
                </div>
            </body>
        </html>
    `

    return (
        <iframe
            srcDoc={srcDoc}
            title="Preview"
            className="preview-iframe"
            style={{ width: '100%', height: '100%', border: 'none' }}
            sandbox="allow-scripts"
        />
    )
}

function fileIcon(path: string) {
    const ext = path.split('.').pop()?.toLowerCase()

    // Modern SVG Icons
    if (ext === 'tsx' || ext === 'jsx') return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#61dafb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="2" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
        </svg>
    )
    if (ext === 'ts') return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#3178c6">
            <path d="M1.35 1.4h21.3v21.3H1.35V1.4zM16.1 16.7c0 1.2.9 1.8 2.2 1.8 1.1 0 2-.4 2.1-1.3l-1.6-.3c-.1.4-.4.6-.7.6-.3 0-.5-.1-.5-.4v-.1c0-.2.2-.3.7-.6.8-.3 1.9-.8 1.9-2 0-1.2-.9-2.1-2.2-2.1-1.1 0-1.9.4-2.1 1.4l1.6.3c.1-.4.4-.6.6-.6.3 0 .4.1.4.3v.1c0 .3-.3.4-.8.6-1 .4-1.6 1-1.6 2.1v.2zm-10.4-1.6h2.2v-3.7H10V9.4H3.5v2h2.2v3.7z" />
        </svg>
    )
    if (ext === 'js') return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#f7df1e">
            <path d="M1.35 1.4h21.3v21.3H1.35V1.4zM13.6 15.6c0 1.2.9 1.8 2.2 1.8 1.1 0 2-.4 2.1-1.3l-1.6-.3c-.1.4-.4.6-.7.6-.3 0-.5-.1-.5-.4v-.1c0-.2.2-.3.7-.6.8-.3 1.9-.8 1.9-2 0-1.2-.9-2.1-2.2-2.1-1.1 0-1.9.4-2.1 1.4l1.6.3c.1-.4.4-.6.6-.6.3 0 .4.1.4.3v.1c0 .3-.3.4-.8.6-1 .4-1.6 1-1.6 2.1v.2zm-6.1-2h2.2c0 1.1-.3 1.8-.9 1.8-.4 0-.6-.3-.6-.7v-5.2h-2.2v5.2c0 1.7.9 2.7 2.8 2.7 1.9 0 3-1 3-2.7V13.6z" />
        </svg>
    )
    if (ext === 'html') return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e34f26" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
        </svg>
    )
    if (ext === 'css') return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1572b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
    )
    if (ext === 'json') return '📋'
    if (ext === 'py') return '🐍'
    if (ext === 'md') return '📝'
    return '📄'
}

export default function ProjectWorkspace() {
    const params = useParams()
    const id = params.id as string

    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [files, setFiles] = useState<any[]>([])
    const filesRef = useRef(files)
    filesRef.current = files

    const [activeFile, setActiveFile] = useState<any>(null)
    const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code')
    const [sidePanel, setSidePanel] = useState<'files' | 'versions' | 'agents'>('files')
    const [projectName, setProjectName] = useState('Loading...')
    const [projectPrompt, setProjectPrompt] = useState('')
    const [provider, setProvider] = useState<'gemini' | 'groq' | 'openrouter'>('gemini')
    const [isStreaming, setIsStreaming] = useState(false)
    const [creditsUsed, setCreditsUsed] = useState(0)
    const [usedAgents, setUsedAgents] = useState<Set<string>>(new Set(['planning', 'design', 'frontend']))
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [globalCredits, setGlobalCredits] = useState<number | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const abortControllerRef = useRef<AbortController | null>(null)

    // Load project data
    useEffect(() => {
        const loadProject = async () => {
            if (!id) return
            try {
                setIsLoading(true)
                const res = await fetch(`/api/project/${id}`)
                if (!res.ok) throw new Error('Project not found')

                const project = await res.json()
                if (project) {
                    setProjectName(project.name)
                    setProjectPrompt(project.prompt)
                    setFiles(project.files || [])
                    setMessages(project.messages as any || [])
                    setCreditsUsed(Number(project.creditsUsed) || 0)
                    if (project.provider) setProvider(project.provider)

                    if (project.files?.[0]) {
                        setActiveFile(project.files[0])
                    }

                    // Track agents used in existing messages
                    const agentsUsed = new Set<string>(['planning', 'design', 'frontend'])
                    project.messages?.forEach((m: any) => {
                        if (m.agentName) agentsUsed.add(m.agentName)
                    })
                    setUsedAgents(agentsUsed)
                }
            } catch (err: any) {
                console.error('Failed to load project:', err)
                setError(err.message || 'Failed to initialize workspace')
            } finally {
                setIsLoading(false)
            }
        }

        async function fetchGlobalCredits() {
            try {
                const res = await fetch('/api/user/credits')
                const data = await res.json()
                if (data.credits !== undefined) {
                    setGlobalCredits(data.credits)
                }
            } catch (err) {
                console.error('Error fetching global credits:', err)
            }
        }

        loadProject()
        fetchGlobalCredits()
    }, [id])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])


    const handleSend = async () => {
        if (!input.trim() || isStreaming) return
        const userMsg = { id: Date.now().toString(), role: 'user' as const, content: input }
        const updatedMessages = [...messages, userMsg]
        setMessages(updatedMessages)
        setInput('')
        setIsStreaming(true)

        // Prepare the agent response placeholder
        const agentMsgId = (Date.now() + 1).toString()
        setMessages(prev => [...prev, {
            id: agentMsgId,
            role: 'agent' as const,
            agentName: 'thinking',
            content: ''
        }])

        const controller = new AbortController()
        abortControllerRef.current = controller

        try {
            const response = await fetch('/api/chat/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages.map(m => ({
                        role: m.role,
                        content: m.content,
                        agentName: (m as { agentName?: string }).agentName,
                    })),
                    model: 'gemini-2.0-flash',
                    provider: provider,
                    projectId: id,
                }),
                signal: controller.signal
            })

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`)
            }

            const reader = response.body?.getReader()
            if (!reader) throw new Error('No reader available')

            const decoder = new TextDecoder()
            let buffer = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })
                const lines = buffer.split('\n')
                buffer = lines.pop() || ''

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6))
                            if (data.type === 'agent') {
                                setMessages(prev => prev.map(m =>
                                    m.id === agentMsgId ? { ...m, agentName: data.agentName } : m
                                ))
                                setUsedAgents(prev => new Set(prev).add(data.agentName))
                            } else if (data.type === 'text') {
                                setMessages(prev => prev.map(m =>
                                    m.id === agentMsgId ? { ...m, content: m.content + data.content } : m
                                ))
                            } else if (data.type === 'done') {
                                setCreditsUsed(prev => prev + (data.creditsUsed || 1))

                                // Extract files from the complete agent message
                                setMessages(currentMessages => {
                                    const agentMsg = currentMessages.find(m => m.id === agentMsgId)
                                    if (agentMsg) {
                                        const output = agentMsg.content
                                        const newFilesMap = new Map<string, { path: string; lang: string; content: string }>()

                                        // Start with existing files
                                        filesRef.current.forEach(f => newFilesMap.set(f.path, f))

                                        let newFormatFound = false

                                        // Improved extraction using <file path="..."> tags
                                        const fileRegex = /<file\s+path=["'](.*?)["']>\s*([\s\S]*?)\s*<\/file>/gi
                                        let match
                                        while ((match = fileRegex.exec(output)) !== null) {
                                            let path = match[1].trim()
                                            let rawContent = match[2].trim()

                                            // Strip markdown code block wrappers if present
                                            const codeMatch = rawContent.match(/```(?:\w+)?\n([\s\S]*?)```/)
                                            const content = codeMatch ? codeMatch[1].trim() : rawContent

                                            if (path && content) {
                                                const ext = path.split('.').pop() || 'txt'
                                                newFilesMap.set(path, { path, lang: ext, content })
                                                newFormatFound = true
                                            }
                                        }

                                        // Fallback to legacy [FILE: path] format ONLY if new format found nothing
                                        if (!newFormatFound) {
                                            const blocks = output.split(/\[FILE:\s*/)
                                            blocks.forEach(block => {
                                                if (!block.trim()) return
                                                const pathEnd = block.indexOf(']')
                                                if (pathEnd === -1) return

                                                let path = block.substring(0, pathEnd).trim().replace(/[\[\]'"]/g, '')
                                                const remaining = block.substring(pathEnd + 1)
                                                const codeMatch = remaining.match(/```(?:\w+)?\n([\s\S]*?)```/)

                                                // Mandate code block for fallback to prevent commentary text from becoming files
                                                if (path && codeMatch) {
                                                    const content = codeMatch[1].trim()
                                                    const ext = path.split('.').pop() || 'txt'
                                                    newFilesMap.set(path, { path, lang: ext, content })
                                                }
                                            })
                                        }

                                        const updatedFiles = Array.from(newFilesMap.values())
                                        setFiles(updatedFiles)

                                        // Save to storage via backend API
                                        fetch('/api/project/save', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                id: id!,
                                                name: projectName,
                                                prompt: projectPrompt,
                                                files: updatedFiles,
                                                messages: currentMessages as any[],
                                                provider
                                            })
                                        })
                                    }
                                    return currentMessages
                                })
                            }
                        } catch { /* skip unparseable */ }
                    }
                }
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                setMessages(prev => prev.map(m =>
                    m.id === agentMsgId
                        ? { ...m, agentName: 'system', content: m.content + `\n\n[Agent stopped by user]` }
                        : m
                ))
            } else {
                const errorMsg = error instanceof Error ? error.message : 'An unexpected error occurred'
                setMessages(prev => prev.map(m =>
                    m.id === agentMsgId
                        ? { ...m, agentName: 'system', content: `Chat Error: ${errorMsg}. Please check your connection and try again.` }
                        : m
                ))
            }
        } finally {
            setIsStreaming(false)
            abortControllerRef.current = null
        }
    }

    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }
    }

    const downloadProjectAsZip = async () => {
        const zip = new JSZip()

        files.forEach(file => {
            // Organize into folders if needed based on path
            zip.file(file.path, file.content)
        })

        const content = await zip.generateAsync({ type: 'blob' })
        saveAs(content, `${projectName.replace(/\s+/g, '_').toLowerCase()}_source.zip`)
    }

    const clearFiles = () => {
        if (confirm('Are you sure you want to clear all generated files?')) {
            setFiles([])
            setActiveFile(null)
            fetch('/api/project/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: id!,
                    name: projectName,
                    prompt: projectPrompt,
                    files: [],
                    messages: messages as any[],
                    provider
                })
            })
        }
    }

    if (isLoading) {
        return (
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#ededed' }}>
                <div className="spinner-lg" style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
                <span>Syncing project data...</span>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        )
    }

    if (error) {
        return (
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#ededed', gap: '1rem' }}>
                <h2 style={{ color: 'var(--status-error)' }}>Workspace Error</h2>
                <p>{error}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button onClick={() => window.location.reload()} className="btn btn-primary">Retry</button>
                    <a href="/dashboard" className="btn btn-secondary">Back to Dashboard</a>
                </div>
            </div>
        )
    }

    return (
        <div className="workspace-layout">
            {/* Left: Chat Panel */}
            <div className="workspace-chat">
                <div className="workspace-chat-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <a href="/dashboard" className="btn-icon" style={{ color: 'var(--text-tertiary)' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                        </a>
                        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.2 }}>{projectName}</h4>
                            <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', lineHeight: 1.2 }}>{creditsUsed} credits used</span>
                        </div>

                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-1)', flexShrink: 0 }}>
                        <button className="btn btn-sm btn-ghost" onClick={downloadProjectAsZip} title="Download ZIP">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                            </svg>
                            <span className="hide-mobile">ZIP</span>
                        </button>
                        <button className="btn btn-sm btn-ghost" onClick={clearFiles} title="Clear Files">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span className="hide-mobile">Clear</span>
                        </button>
                        <button className="btn btn-sm btn-ghost" title="Deploy Project">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
                            </svg>
                            <span className="hide-mobile">Deploy</span>
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="workspace-messages">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`chat-message ${msg.role}`}>
                            {msg.role === 'agent' && (
                                <div className="chat-agent-badge">
                                    <span className="agent-icon">🤖</span>
                                    <span className="agent-name">Ralph · {msg.agentName || 'assistant'}</span>
                                </div>
                            )}
                            <div className="chat-bubble">
                                {msg.content ? (
                                    <p style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                                ) : (
                                    <div className="typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="workspace-input">
                    <div className="workspace-input-inner">
                        <textarea
                            className="workspace-textarea"
                            placeholder="Ask Ralph to modify your project..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                            rows={1}
                        />
                        {isStreaming ? (
                            <button className="btn btn-sm" onClick={handleStop} style={{ background: 'var(--status-error)', color: 'white', border: 'none', boxShadow: '0 0 15px rgba(255, 107, 107, 0.3)' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                </svg>
                            </button>
                        ) : (
                            <button className="btn btn-primary btn-sm" onClick={handleSend} disabled={!input.trim()}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <div className="workspace-input-hints">
                        <div className="hint-group">
                            <span className="hint-key">⏎</span> <span>Send</span>
                            <span style={{ opacity: 0.3 }}>·</span>
                            <span className="hint-key">⇧⏎</span> <span>New line</span>
                        </div>
                        <div className="hint-group" style={{ opacity: 0.8 }}>
                            <span>{globalCredits !== null ? globalCredits : (10 - creditsUsed)} / 10 Credits Remaining</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Code/Preview Panel */}
            <div className="workspace-editor">
                {/* Tab bar */}
                <div className="editor-tabs-bar">
                    <div className="editor-tabs-left">
                        {/* File/Version/Agent toggle */}
                        <div className="side-panel-tabs">
                            <button className={`side-tab ${sidePanel === 'files' ? 'active' : ''}`} onClick={() => setSidePanel('files')}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
                                </svg>
                                Files
                            </button>
                            <button className={`side-tab ${sidePanel === 'versions' ? 'active' : ''}`} onClick={() => setSidePanel('versions')}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                                </svg>
                                Versions
                            </button>
                            <button className={`side-tab ${sidePanel === 'agents' ? 'active' : ''}`} onClick={() => setSidePanel('agents')}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="3" /><path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24" />
                                </svg>
                                Agents
                            </button>
                        </div>
                    </div>
                    <div className="editor-tabs-right">
                        <button className={`editor-tab ${activeTab === 'code' ? 'active' : ''}`} onClick={() => setActiveTab('code')}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                            </svg>
                            Code
                        </button>
                        <button className={`editor-tab ${activeTab === 'preview' ? 'active' : ''}`} onClick={() => setActiveTab('preview')}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                            </svg>
                            Preview
                        </button>
                    </div>
                </div>

                <div className="editor-body">
                    {/* Side panel */}
                    <div className="editor-side-panel">
                        {sidePanel === 'files' && (
                            <div className="file-tree">
                                {files.map((f) => (
                                    <button
                                        key={f.path}
                                        className={`file-tree-item ${activeFile?.path === f.path ? 'active' : ''}`}
                                        onClick={() => { setActiveFile(f); setActiveTab('code') }}
                                    >
                                        {fileIcon(f.path)}
                                        <span>{f.path.split('/').pop()}</span>
                                    </button>

                                ))}
                            </div>
                        )}
                        {sidePanel === 'versions' && (
                            <div className="versions-list">
                                <div className="version-item active">
                                    <strong>v3 — Frontend</strong>
                                    <span>Added styling & layout</span>
                                    <span className="version-time">2m ago</span>
                                </div>
                                <div className="version-item">
                                    <strong>v2 — Design</strong>
                                    <span>Created UI mockup</span>
                                    <span className="version-time">5m ago</span>
                                </div>
                                <div className="version-item">
                                    <strong>v1 — Planning</strong>
                                    <span>Initial architecture</span>
                                    <span className="version-time">8m ago</span>
                                </div>
                            </div>
                        )}
                        {sidePanel === 'agents' && (
                            <div className="agents-list">
                                {[
                                    { id: 'planning', label: '🧠 Planning' },
                                    { id: 'design', label: '🎨 Design' },
                                    { id: 'frontend', label: '⚡ Frontend' },
                                    { id: 'backend', label: '🗃️ Backend' },
                                    { id: 'testing', label: '🧪 Testing' },
                                    { id: 'debug', label: '🐛 Debug' },
                                    { id: 'deploy', label: '🚀 Deploy' }
                                ].map((agent) => {
                                    const isUsed = usedAgents.has(agent.id)
                                    return (
                                        <div key={agent.id} className={`agent-item ${isUsed ? 'completed' : ''}`}>
                                            <span>{agent.label}</span>
                                            <span className="agent-status">
                                                {isUsed ? '✅' : '—'}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="editor-main">
                        {activeTab === 'code' ? (
                            <div className="code-viewer">
                                <div className="code-filename">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                        {activeFile ? fileIcon(activeFile.path) : '📄'}
                                        <span>{activeFile?.path || 'No file selected'}</span>
                                    </div>
                                    {activeFile && <span className="badge">{activeFile.lang}</span>}
                                </div>
                                <div className="code-block-wrapper">
                                    {activeFile ? (
                                        <SyntaxHighlighter
                                            language={activeFile.lang === 'tsx' || activeFile.lang === 'jsx' ? 'javascript' : activeFile.lang}
                                            style={vscDarkPlus}
                                            customStyle={{
                                                margin: 0,
                                                padding: '20px',
                                                background: 'transparent',
                                                fontSize: '13px',
                                                lineHeight: '1.6'
                                            }}
                                            lineNumberStyle={{ color: '#555', paddingRight: '20px' }}
                                            showLineNumbers={true}
                                        >
                                            {activeFile.content}
                                        </SyntaxHighlighter>
                                    ) : (
                                        <div style={{ padding: '40px', color: 'var(--text-tertiary)', textAlign: 'center' }}>
                                            Select a file from the sidebar to view code.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="preview-panel">
                                <div className="preview-toolbar">
                                    <div className="preview-url-bar">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="3" width="18" height="18" rx="2" />
                                            <path d="M3 9h18" />
                                        </svg>
                                        <span>localhost:3001</span>
                                    </div>
                                    <button className="btn btn-sm btn-ghost">↻ Refresh</button>
                                </div>
                                <div className="preview-frame">
                                    {activeFile && (activeFile.path.endsWith('.tsx') || activeFile.path.endsWith('.jsx') || activeFile.path.endsWith('.html')) ? (
                                        <PreviewSandbox activeFile={activeFile} allFiles={files} />
                                    ) : (
                                        <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
                                            <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-4)' }}>{projectName}</h1>
                                            <p style={{ color: 'var(--text-tertiary)' }}>
                                                {activeFile ? 'Preview not available for this file type.' : 'Select a file to preview.'}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
