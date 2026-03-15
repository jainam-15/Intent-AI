'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

/* ─── Dashboard Layout with Sidebar ─── */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [confirmLogout, setConfirmLogout] = useState(false)
    const { data: session, status } = useSession()
    const router = useRouter()

    // Redirect to sign-in if not authenticated
    if (status === 'unauthenticated') {
        router.push('/auth/signin')
        return null
    }

    const userName = session?.user?.name || 'User'
    const userEmail = session?.user?.email || 'user@email.com'
    const userInitial = userName.charAt(0).toUpperCase()

    return (
        <div className="dashboard-wrapper">
            {/* Sidebar */}
            <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
                <div className="sidebar-header">
                    <a href="/" className="navbar-brand">
                        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                            <rect width="32" height="32" rx="8" fill="url(#sb-logo)" />
                            <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            <defs><linearGradient id="sb-logo" x1="0" y1="0" x2="32" y2="32"><stop stopColor="#6c5ce7" /><stop offset="1" stopColor="#a29bfe" /></linearGradient></defs>
                        </svg>
                        {sidebarOpen && <span>Intent</span>}
                    </a>
                    <button className="btn-icon btn-ghost" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ color: 'var(--text-tertiary)' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            {sidebarOpen ? (
                                <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
                            ) : (
                                <path d="M13 5l7 7-7 7M6 5l7 7-7 7" />
                            )}
                        </svg>
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <a href="/dashboard" className="sidebar-link active">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                            <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                        </svg>
                        {sidebarOpen && <span>Dashboard</span>}
                    </a>
                    <a href="/project/new" className="sidebar-link">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" /><path d="M12 8v8M8 12h8" />
                        </svg>
                        {sidebarOpen && <span>New Project</span>}
                    </a>
                    <a href="/dashboard/billing" className="sidebar-link">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="1" y="4" width="22" height="16" rx="2" /><path d="M1 10h22" />
                        </svg>
                        {sidebarOpen && <span>Billing</span>}
                    </a>
                    <a href="/dashboard/settings" className="sidebar-link">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                        </svg>
                        {sidebarOpen && <span>Settings</span>}
                    </a>
                </nav>

                {/* Credits */}
                {sidebarOpen && session?.user && (
                    <div className="sidebar-credits">
                        <div className="credits-meter">
                            <div className="credits-meter-bar" style={{ width: `${((session.user as any).credits || 0) * 10}%` }} />
                        </div>
                        <div className="credits-info">
                            <span className="credits-amount">{(session.user as any).credits || 0} / 10 credits</span>
                            <span className="credits-plan">{(session.user as any).plan ? (String((session.user as any).plan).charAt(0).toUpperCase() + String((session.user as any).plan).slice(1)) : 'Free'} Plan</span>
                        </div>
                        <a href="/pricing" className="btn btn-sm btn-secondary" style={{ width: '100%', marginTop: 'var(--space-2)' }}>
                            Upgrade
                        </a>
                    </div>
                )}

                {/* User + Sign Out */}
                <div className="sidebar-user">
                    {session?.user?.image ? (
                        <img
                            src={session.user.image}
                            alt={userName}
                            className="sidebar-user-avatar-img"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <div className="sidebar-user-avatar">{userInitial}</div>
                    )}
                    {sidebarOpen && (
                        <>
                            <div className="sidebar-user-info">
                                <span className="sidebar-user-name">{userName}</span>
                                <span className="sidebar-user-email">{userEmail}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                                {confirmLogout ? (
                                    <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                                        <button className="btn btn-icon btn-ghost" onClick={() => setConfirmLogout(false)} title="Cancel">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M18 6L6 18M6 6l12 12" />
                                            </svg>
                                        </button>
                                        <button className="btn btn-icon btn-ghost" onClick={() => signOut({ callbackUrl: '/' })} title="Confirm Logout" style={{ color: 'var(--status-error)' }}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M20 6L9 17l-5-5" />
                                            </svg>
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        className="btn-icon btn-ghost sidebar-signout-btn"
                                        onClick={() => setConfirmLogout(true)}
                                        title="Sign Out"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">
                {status === 'loading' ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <div className="navbar-skeleton" style={{ width: 200, height: 24 }} />
                    </div>
                ) : (
                    children
                )}
            </main>
        </div>
    )
}
