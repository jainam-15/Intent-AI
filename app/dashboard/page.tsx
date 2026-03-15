'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Project {
    id: string
    name: string
    status: 'draft' | 'building' | 'ready' | 'deployed' | 'archived'
    model: string
    credits_used: number
    updated_at: string
}

const statusColors: Record<string, string> = {
    draft: 'var(--text-muted)',
    building: 'var(--status-warning)',
    ready: 'var(--status-info)',
    deployed: 'var(--status-success)',
    archived: 'var(--text-tertiary)',
}

export default function DashboardPage() {
    const { data: session } = useSession()
    const [prompt, setPrompt] = useState('')
    const [projects, setProjects] = useState<Project[]>([])
    const [realCredits, setRealCredits] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const router = useRouter()

    useEffect(() => {
        if (session?.user) {
            fetchProjects()
            fetchLatestCredits()
        }
    }, [session])

    async function fetchLatestCredits() {
        try {
            const res = await fetch('/api/user/credits')
            const data = await res.json()
            if (data.credits !== undefined) {
                setRealCredits(data.credits)
            }
        } catch (err) {
            console.error('Error fetching latest credits:', err)
        }
    }

    async function fetchProjects() {
        try {
            const res = await fetch('/api/projects')
            const data = await res.json()
            if (data.projects) {
                setProjects(data.projects)
            }
        } catch (err) {
            console.error('Error fetching projects:', err)
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(e: React.MouseEvent, id: string) {
        e.preventDefault()
        e.stopPropagation()

        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) return

        setDeletingId(id)
        try {
            const res = await fetch('/api/project/delete', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            })

            if (res.ok) {
                setProjects(prev => prev.filter(p => p.id !== id))
            } else {
                alert('Failed to delete project')
            }
        } catch (err) {
            console.error('Error deleting project:', err)
            alert('An error occurred while deleting')
        } finally {
            setDeletingId(null)
        }
    }

    const stats = {
        projects: projects.length,
        deployed: projects.filter(p => p.status === 'deployed').length,
        creditsUsed: projects.reduce((acc, p) => acc + (Number(p.credits_used) || 0), 0),
        remaining: Number(realCredits !== null ? realCredits : ((session?.user as any)?.credits || 0))
    }

    const isNewUser = projects.length === 0 && !loading

    return (
        <div className="dashboard-content">
            {/* Header */}
            <div className="dashboard-header">
                <div>
                    <h2>{isNewUser ? `Welcome, ${session?.user?.name || 'Builder'} 🚀` : `Welcome back, ${session?.user?.name || 'User'} 👋`}</h2>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: 'var(--space-1)' }}>
                        {isNewUser ? "Let's get started by building your first project." : "What would you like to build today?"}
                    </p>
                </div>
            </div>

            {/* Quick Prompt */}
            <div className="quick-prompt-card">
                <div className="quick-prompt-inner">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" style={{ flexShrink: 0 }}>
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                    <input
                        type="text"
                        className="quick-prompt-input"
                        placeholder="Describe what you want to build... (e.g. 'Build a budget planner app')"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && prompt.trim()) {
                                window.location.href = `/project/new?prompt=${encodeURIComponent(prompt)}`
                            }
                        }}
                    />
                    <button
                        className="btn btn-primary"
                        onClick={() => { if (prompt.trim()) window.location.href = `/project/new?prompt=${encodeURIComponent(prompt)}` }}
                    >
                        Build
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <div className="card stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(108, 92, 231, 0.1)', color: 'var(--accent-primary)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
                        </svg>
                    </div>
                    <div>
                        <span className="stat-value">{stats.projects}</span>
                        <span className="stat-label">Projects</span>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(0, 184, 148, 0.1)', color: 'var(--status-success)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                        </svg>
                    </div>
                    <div>
                        <span className="stat-value">{stats.deployed}</span>
                        <span className="stat-label">Deployed</span>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(253, 203, 110, 0.1)', color: 'var(--status-warning)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" /><polygon points="12 6 12 12 16 14" />
                        </svg>
                    </div>
                    <div>
                        <span className="stat-value">{stats.creditsUsed}</span>
                        <span className="stat-label">Credits Used</span>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(116, 185, 255, 0.1)', color: 'var(--status-info)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <div>
                        <span className="stat-value">{stats.remaining}</span>
                        <span className="stat-label">Remaining</span>
                    </div>
                </div>
            </div>

            {/* Recent Projects */}
            <div className="dashboard-section">
                <div className="dashboard-section-header">
                    <h3>{isNewUser ? 'Get Started' : 'Recent Projects'}</h3>
                    <a href="/project/new" className="btn btn-sm btn-secondary">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        New Project
                    </a>
                </div>

                <div className="projects-grid">
                    {/* Always show New Project card if new user, or just as an option */}
                    <a href="/project/new" className="card project-card project-card-new">
                        <div className="project-card-thumb" style={{ background: 'var(--surface- glass)', border: '2px dashed var(--border-subtle)' }}>
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                                <circle cx="12" cy="12" r="10" /><path d="M12 8v8M8 12h8" />
                            </svg>
                        </div>
                        <div className="project-card-info" style={{ textAlign: 'center', justifyContent: 'center' }}>
                            <h4 style={{ color: 'var(--text-muted)' }}>Create New Project</h4>
                            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Start from scratch or template</p>
                        </div>
                    </a>

                    {projects.map((project) => (
                        <div key={project.id} className="project-card-wrapper" style={{ position: 'relative' }}>
                            <a href={`/project/${project.id}`} className="card project-card">
                                <div className="project-card-thumb" style={{
                                    background: `linear-gradient(135deg, var(--accent-primary)33, var(--accent-primary)11)`
                                }}>
                                    <span style={{ fontSize: '2rem' }}>
                                        {project.status === 'deployed' ? '🚀' : project.status === 'building' ? '⚡' : '📁'}
                                    </span>
                                </div>
                                <div className="project-card-info">
                                    <h4 className="project-card-name">{project.name}</h4>
                                    <div className="project-card-meta">
                                        <span className="project-card-status" style={{ color: statusColors[project.status] }}>
                                            <span className="status-dot" style={{ background: statusColors[project.status] }} />
                                            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                                        </span>
                                        <span className="project-card-time">
                                            {new Date(project.updated_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="project-card-footer">
                                        <span className="badge">{project.model}</span>
                                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{project.credits_used} credits</span>
                                    </div>
                                </div>
                            </a>
                            <button
                                className="project-delete-btn"
                                onClick={(e) => handleDelete(e, project.id)}
                                disabled={deletingId === project.id}
                                title="Delete Project"
                            >
                                {deletingId === project.id ? (
                                    <div className="spinner-sm" />
                                ) : (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
