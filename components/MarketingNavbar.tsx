'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'

interface MarketingNavbarProps {
    activeLink?: 'build' | 'pricing' | 'integrations' | 'enterprise'
}

export default function MarketingNavbar({ activeLink }: MarketingNavbarProps) {
    const { data: session, status } = useSession()
    const [scrolled, setScrolled] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const linkStyle = (link: string) =>
        activeLink === link ? { color: 'var(--text-primary)' } : undefined

    return (
        <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
            <div className="container navbar-inner">
                <a href="/" className="navbar-brand">
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                        <rect width="32" height="32" rx="8" fill="url(#shared-nav-logo)" />
                        <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <defs>
                            <linearGradient id="shared-nav-logo" x1="0" y1="0" x2="32" y2="32">
                                <stop stopColor="#6c5ce7" />
                                <stop offset="1" stopColor="#a29bfe" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <span>Intent</span>
                </a>

                <div className="navbar-links">
                    <a href="/build" className="navbar-link" style={linkStyle('build')}>Build</a>
                    <a href="/pricing" className="navbar-link" style={linkStyle('pricing')}>Pricing</a>
                    <a href="/integrations" className="navbar-link" style={linkStyle('integrations')}>Integrations</a>
                    <a href="/enterprise" className="navbar-link" style={linkStyle('enterprise')}>Enterprise</a>
                </div>

                <div className="navbar-actions">
                    {status === 'loading' ? (
                        <div className="navbar-skeleton" />
                    ) : session?.user ? (
                        <>
                            <a href="/dashboard" className="btn btn-ghost">Dashboard</a>
                            <button className="navbar-user-btn" onClick={() => setMenuOpen(!menuOpen)}>
                                {session.user.image ? (
                                    <img
                                        src={session.user.image}
                                        alt={session.user.name || 'User'}
                                        className="navbar-avatar"
                                        referrerPolicy="no-referrer"
                                    />
                                ) : (
                                    <div className="navbar-avatar-fallback">
                                        {(session.user.name || session.user.email || 'U').charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </button>
                            {menuOpen && (
                                <>
                                    <div className="navbar-menu-backdrop" onClick={() => setMenuOpen(false)} />
                                    <div className="navbar-user-menu">
                                        <div className="navbar-menu-user-info">
                                            <span className="navbar-menu-name">{session.user.name || 'User'}</span>
                                            <span className="navbar-menu-email">{session.user.email}</span>
                                        </div>
                                        <div className="navbar-menu-divider" />
                                        <a href="/dashboard" className="navbar-menu-item">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                                                <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                                            </svg>
                                            Dashboard
                                        </a>
                                        <a href="/dashboard/settings" className="navbar-menu-item">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="12" r="3" />
                                                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                                            </svg>
                                            Settings
                                        </a>
                                        <a href="/dashboard/billing" className="navbar-menu-item">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="1" y="4" width="22" height="16" rx="2" /><path d="M1 10h22" />
                                            </svg>
                                            Billing
                                        </a>
                                        <div className="navbar-menu-divider" />
                                        <button className="navbar-menu-item navbar-menu-signout" onClick={() => signOut({ callbackUrl: '/' })}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                                            </svg>
                                            Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <>
                            <button className="btn btn-ghost" onClick={() => signIn(undefined, { callbackUrl: '/dashboard' })}>Log in</button>
                            <button className="btn btn-primary" onClick={() => signIn(undefined, { callbackUrl: '/dashboard' })}>Get Started</button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    )
}
