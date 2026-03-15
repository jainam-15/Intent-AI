'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

interface Project {
    id: string
    name: string
    created_at: string
    credits_used: number
}

export default function BillingPage() {
    const { data: session } = useSession()
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (session?.user) {
            fetchProjects()
        }
    }, [session])

    async function fetchProjects() {
        try {
            const res = await fetch('/api/projects')
            const data = await res.json()
            if (data.projects) {
                setProjects(data.projects)
            }
        } catch (err) {
            console.error('Error fetching projects for billing:', err)
        } finally {
            setLoading(false)
        }
    }

    const creditsRemaining = (session?.user as any)?.credits || 0
    const plan = (session?.user as any)?.plan || 'free'
    const totalCredits = plan === 'pro' ? 100 : 10
    const creditsUsed = projects.reduce((acc, p) => acc + (p.credits_used || 0), 0)
    const usagePercent = Math.min((creditsRemaining / totalCredits) * 100, 100)

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr)
        const now = new Date()
        const diff = now.getTime() - date.getTime()
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))

        if (days === 0) return 'Today'
        if (days === 1) return 'Yesterday'
        if (days < 7) return `${days} days ago`
        return date.toLocaleDateString()
    }

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <div>
                    <h2>Billing</h2>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: 'var(--space-1)' }}>
                        Manage your subscription and credits
                    </p>
                </div>
            </div>

            {/* Current Plan */}
            <div className="billing-plan-card card">
                <div className="billing-plan-header">
                    <div>
                        <span className="badge badge-accent">Current Plan</span>
                        <h3 style={{ marginTop: 'var(--space-2)', textTransform: 'capitalize' }}>{plan}</h3>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
                            {plan === 'pro' ? 'Unlimited projects · Priority support' : '10 credits per refill · Basic features'}
                        </p>
                    </div>
                    <a href="/pricing" className="btn btn-primary">
                        {plan === 'pro' ? 'Manage Plan' : 'Upgrade Plan'}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </a>
                </div>
            </div>

            {/* Credit Usage */}
            <div className="billing-section">
                <h3>Credit Usage</h3>
                <div className="card" style={{ marginTop: 'var(--space-4)' }}>
                    <div className="billing-credits-overview">
                        <div className="billing-credits-meter">
                            <div className="billing-credits-bar">
                                <div className="billing-credits-fill" style={{ width: `${usagePercent}%` }} />
                            </div>
                            <div className="billing-credits-labels">
                                <span>{creditsRemaining} remaining</span>
                                <span>{totalCredits} total</span>
                            </div>
                        </div>
                        <div className="billing-credits-remaining">
                            <span className="billing-remaining-number">{creditsRemaining}</span>
                            <span className="billing-remaining-label">credits remaining</span>
                        </div>
                    </div>

                    <div className="billing-usage-table">
                        <div className="billing-usage-header">
                            <span>Activity</span>
                            <span>Credits</span>
                            <span>Date</span>
                        </div>
                        {loading ? (
                            <div className="billing-usage-row" style={{ justifyContent: 'center' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Loading activity...</span>
                            </div>
                        ) : projects.length === 0 ? (
                            <div className="billing-usage-row" style={{ justifyContent: 'center' }}>
                                <span style={{ color: 'var(--text-muted)' }}>No recent activity</span>
                            </div>
                        ) : (
                            projects.map(p => (
                                <div key={p.id} className="billing-usage-row">
                                    <span>{p.name || 'Untitled Project'} — Full build</span>
                                    <span className="billing-credit-cost">−{p.credits_used || 0}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>{formatDate(p.created_at)}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Payment Method */}
            <div className="billing-section">
                <h3>Payment Method</h3>
                <div className="card" style={{ marginTop: 'var(--space-4)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <div style={{
                                width: 40, height: 28, borderRadius: 'var(--radius-sm)',
                                background: 'var(--surface-glass)', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                fontSize: 'var(--text-xs)', color: 'var(--text-muted)'
                            }}>
                                💳
                            </div>
                            <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                                No payment method added
                            </span>
                        </div>
                        <button className="btn btn-sm btn-secondary">Add Payment</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
