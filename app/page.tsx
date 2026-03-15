'use client'

import { useState, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'

/* ─── Animated Prompt Scroller ─── */
const prompts = [
    'Build a budget planner app',
    'Clone Netflix with AI',
    'Create a dating app',
    'Build an e-commerce store',
    'Make a project management tool',
    'Design a portfolio website',
    'Create a CRM dashboard',
    'Build a real-time chat app',
]

function PromptScroller() {
    const [currentIndex, setCurrentIndex] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % prompts.length)
        }, 2500)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="prompt-scroller">
            <div className="prompt-scroller-track" style={{ transform: `translateY(-${currentIndex * 48}px)` }}>
                {prompts.map((p, i) => (
                    <div key={i} className="prompt-scroller-item">{p}</div>
                ))}
            </div>
        </div>
    )
}

/* ─── Auth Modal ─── */
function AuthModal({ isOpen, onClose, initialMode = 'signup' }: { isOpen: boolean; onClose: () => void; initialMode?: 'login' | 'signup' }) {
    const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
    const [email, setEmail] = useState('')
    const [name, setName] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (isOpen) {
            setMode(initialMode)
            setError('')
            setEmail('')
            setName('')
            setPassword('')
            setConfirmPassword('')
            setShowPassword(false)
        }
    }, [isOpen, initialMode])

    if (!isOpen) return null

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        if (mode === 'signup') {
            // Validations
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(email)) {
                setError('Invalid email format')
                setLoading(false)
                return
            }
            if (password.length < 8) {
                setError('Password must be at least 8 characters')
                setLoading(false)
                return
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match')
                setLoading(false)
                return
            }

            try {
                const res = await fetch('/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, name, password, confirmPassword })
                })
                const data = await res.json()
                if (!res.ok) {
                    setError(data.error || 'Signup failed')
                    setLoading(false)
                    return
                }
                // Auto sign in after signup
                await signIn('credentials', { email, password, callbackUrl: '/dashboard' })
            } catch (err) {
                setError('Something went wrong. Please try again.')
                setLoading(false)
            }
        } else {
            // Login
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
                callbackUrl: '/dashboard'
            })
            if (result?.error) {
                setError('Invalid email or password')
                setLoading(false)
            } else {
                window.location.href = '/dashboard'
            }
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content auth-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>

                <div className="auth-modal-header">
                    <div className="auth-logo">
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                            <rect width="32" height="32" rx="8" fill="url(#logo-grad)" />
                            <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            <defs>
                                <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
                                    <stop stopColor="#6c5ce7" />
                                    <stop offset="1" stopColor="#a29bfe" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <h3>{mode === 'signup' ? 'Welcome to Intent' : 'Welcome Back'}</h3>
                    <p>{mode === 'signup' ? 'Build full-stack apps with Ralph AI' : 'Log in to your account to continue building'}</p>
                </div>

                {error && <div className="auth-error-message" style={{ color: 'var(--status-error)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)', textAlign: 'center' }}>{error}</div>}

                <button className="btn-google" onClick={() => signIn('google', { callbackUrl: '/dashboard' })} disabled={loading}>
                    <svg width="20" height="20" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                </button>

                <div className="auth-divider">
                    <span>OR</span>
                </div>

                <form className="auth-form" onSubmit={handleEmailAuth}>
                    {mode === 'signup' && (
                        <input type="text" className="input" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
                    )}
                    <input type="email" className="input" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />

                    <div className="password-input-wrapper" style={{ position: 'relative', width: '100%' }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            className="input"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ paddingRight: 'var(--space-10)' }}
                        />
                        <button
                            type="button"
                            className="btn-icon btn-ghost password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ position: 'absolute', right: 'var(--space-2)', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                        >
                            {showPassword ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {mode === 'signup' && (
                        <input
                            type={showPassword ? "text" : "password"}
                            className="input"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-2)' }} disabled={loading}>
                        {loading ? 'Processing...' : mode === 'signup' ? 'Get Started' : 'Log In'}
                    </button>
                </form>

                <div className="auth-switch" style={{ marginTop: 'var(--space-6)', textAlign: 'center', fontSize: 'var(--text-sm)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                        {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}
                    </span>
                    <button
                        className="btn btn-link btn-sm"
                        onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
                        style={{ marginLeft: 'var(--space-2)', color: 'var(--accent-primary)', fontWeight: 600 }}
                    >
                        {mode === 'signup' ? 'Log in' : 'Sign up'}
                    </button>
                </div>

                <p className="auth-terms">
                    By continuing, you agree to our{' '}
                    <a href="/terms">Terms of Service</a> and{' '}
                    <a href="/privacy">Privacy Policy</a>.
                </p>
            </div>
        </div>
    )
}

/* ─── Navbar ─── */
function Navbar({ onAuth }: { onAuth: (mode: 'login' | 'signup') => void }) {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
            <div className="container navbar-inner">
                <a href="/" className="navbar-brand">
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                        <rect width="32" height="32" rx="8" fill="url(#nav-logo)" />
                        <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <defs>
                            <linearGradient id="nav-logo" x1="0" y1="0" x2="32" y2="32">
                                <stop stopColor="#6c5ce7" />
                                <stop offset="1" stopColor="#a29bfe" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <span>Intent</span>
                </a>

                <div className="navbar-links">
                    <a href="/" className="navbar-link">Home</a>
                    <a href="/build" className="navbar-link">Build</a>
                    <a href="/pricing" className="navbar-link">Pricing</a>
                    <a href="/integrations" className="navbar-link">Integrations</a>
                    <a href="/enterprise" className="navbar-link">Enterprise</a>
                </div>

                <div className="navbar-actions">
                    <button className="btn btn-ghost" onClick={() => onAuth('login')}>Log in</button>
                    <button className="btn btn-primary" onClick={() => onAuth('signup')}>Get Started</button>
                </div>
            </div>
        </nav>
    )
}

/* ─── Hero ─── */
function Hero({ onGetStarted }: { onGetStarted: () => void }) {
    return (
        <section className="hero">
            <div className="hero-bg">
                <div className="hero-glow hero-glow-1" />
                <div className="hero-glow hero-glow-2" />
                <div className="hero-grid" />
            </div>

            <div className="container hero-content">
                <div className="hero-badge animate-fade-in">
                    <span className="badge badge-accent">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        Powered by Ralph AI
                    </span>
                </div>

                <h1 className="hero-title animate-fade-in-up">
                    Build Full-Stack<br />
                    <span className="text-gradient">Web & Mobile Apps</span><br />
                    in Minutes
                </h1>

                <p className="hero-subtitle animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    The world&apos;s first agentic vibe-coding platform. Ralph AI transforms your ideas
                    into production-ready applications — no coding required.
                </p>

                <div className="hero-prompt animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <div className="hero-prompt-input">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        <PromptScroller />
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                        Start Building
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                <div className="hero-social-proof animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                    <div className="social-proof-item">
                        <span className="social-proof-number">3M+</span>
                        <span className="social-proof-label">users worldwide building & launching real applications</span>
                    </div>
                    <div className="social-proof-divider" />
                    <div className="social-proof-item">
                        <span className="social-proof-yc">Y</span>
                        <span className="social-proof-label">Combinator S24</span>
                    </div>
                </div>
            </div>
        </section>
    )
}

/* ─── Features ─── */
const features = [
    {
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
            </svg>
        ),
        title: 'Build websites and mobile apps',
        desc: 'Transform your ideas into fully functional websites and mobile apps with instant deployment, seamless data connections, and powerful scalability.',
    },
    {
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
            </svg>
        ),
        title: 'Build Custom Agents',
        desc: 'Create specialized AI agents that understand your domain, follow your rules, and execute complex workflows autonomously.',
    },
    {
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <path d="M9 15l2 2 4-4" />
            </svg>
        ),
        title: 'Build powerful integrations',
        desc: 'Connect your apps with 10,000+ services, APIs, and AI models to create powerful, automated workflows.',
    },
    {
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
        title: 'Build with your favourite people',
        desc: 'Collaborate in real-time with team workspaces, shared projects, and instant version restore for safe experimentation.',
    },
]

function Features() {
    return (
        <section className="section" id="features">
            <div className="container">
                <div className="section-header">
                    <h2>What can Intent do for you?</h2>
                    <p>From concept to deployment, Ralph handles every aspect of software development so you can focus on what matters most — your vision!</p>
                </div>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <div key={i} className="card feature-card" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div className="feature-icon">{f.icon}</div>
                            <h4>{f.title}</h4>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

/* ─── Pricing ─── */
function Pricing({ onAuth, isLoggedIn }: { onAuth: (mode: 'login' | 'signup') => void; isLoggedIn: boolean }) {
    const [isAnnual, setIsAnnual] = useState(true)
    const [tab, setTab] = useState<'individual' | 'enterprise'>('individual')

    return (
        <section className="section section-pricing" id="pricing">
            <div className="container">
                <div className="section-header">
                    <h2>Transparent pricing for every builder</h2>
                    <p>Choose the plan that fits your building ambitions. From weekend projects to enterprise applications, we&apos;ve got you covered.</p>
                </div>

                <div className="pricing-tabs">
                    <button className={`pricing-tab ${tab === 'individual' ? 'active' : ''}`} onClick={() => setTab('individual')}>Individual</button>
                    <button className={`pricing-tab ${tab === 'enterprise' ? 'active' : ''}`} onClick={() => setTab('enterprise')}>Enterprise</button>
                </div>

                <div className="pricing-toggle">
                    <span className={!isAnnual ? 'active' : ''}>Monthly</span>
                    <button className={`toggle ${isAnnual ? 'active' : ''}`} onClick={() => setIsAnnual(!isAnnual)}>
                        <div className="toggle-thumb" />
                    </button>
                    <span className={isAnnual ? 'active' : ''}>Annual</span>
                    {isAnnual && <span className="badge badge-success">Save up to 20%</span>}
                </div>

                <div className="pricing-grid">
                    {/* Free */}
                    <div className="card pricing-card">
                        <div className="pricing-card-header">
                            <span className="pricing-plan-name">Free</span>
                            <p className="pricing-plan-desc">Get started with essential features at no cost</p>
                        </div>
                        <div className="pricing-price">
                            <span className="pricing-amount">$0</span>
                            <span className="pricing-period">/ month</span>
                        </div>
                        <ul className="pricing-features">
                            <li><PricingCheck />10 free monthly credits</li>
                            <li><PricingCheck />Unlock all core platform features</li>
                            <li><PricingCheck />Build elegant Web and Mobile experiences</li>
                            <li><PricingCheck />Instant access to the most advanced models</li>
                            <li><PricingCheck />One-click LLM integration</li>
                        </ul>
                        <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => onAuth('signup')}>
                            {isLoggedIn ? 'Current Plan' : 'Get Started'}
                        </button>
                    </div>

                    {/* Standard */}
                    <div className="card pricing-card pricing-card-popular">
                        <div className="pricing-popular-badge">Popular</div>
                        <div className="pricing-card-header">
                            <div className="flex items-center gap-2">
                                <span className="pricing-plan-name">Standard</span>
                                {isAnnual && <span className="badge badge-accent">Annual</span>}
                            </div>
                            <p className="pricing-plan-desc">Perfect for first-time builders</p>
                        </div>
                        <div className="pricing-price">
                            <span className="pricing-amount">${isAnnual ? '20' : '23'}</span>
                            <span className="pricing-period">/ month</span>
                        </div>
                        {isAnnual && <p className="pricing-savings">Save $36</p>}
                        <ul className="pricing-features">
                            <li className="pricing-features-header">Everything in Free, plus:</li>
                            <li><PricingCheck />Build web & mobile apps</li>
                            <li><PricingCheck />Private project hosting</li>
                            <li><PricingCheck />100 credits per month</li>
                            <li><PricingCheck />Purchase extra credits as needed</li>
                            <li><PricingCheck />GitHub integration</li>
                            <li><PricingCheck />Fork tasks</li>
                        </ul>
                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onAuth('signup')}>
                            {isLoggedIn ? 'Upgrade' : 'Get Started'}
                        </button>
                    </div>

                    {/* Pro */}
                    <div className="card pricing-card">
                        <div className="pricing-card-header">
                            <div className="flex items-center gap-2">
                                <span className="pricing-plan-name">Pro</span>
                                {isAnnual && <span className="badge badge-accent">Annual</span>}
                            </div>
                            <p className="pricing-plan-desc">Built for serious creators and brands</p>
                        </div>
                        <div className="pricing-price">
                            <span className="pricing-amount">${isAnnual ? '200' : '233'}</span>
                            <span className="pricing-period">/ month</span>
                        </div>
                        {isAnnual && <p className="pricing-savings">Save $396</p>}
                        <ul className="pricing-features">
                            <li className="pricing-features-header">Everything in Standard, plus:</li>
                            <li><PricingCheck />1M context window</li>
                            <li><PricingCheck />Ultra thinking</li>
                            <li><PricingCheck />System Prompt Edit</li>
                            <li><PricingCheck />Create custom AI agents</li>
                            <li><PricingCheck />High-performance computing</li>
                            <li><PricingCheck />750 Monthly Credits</li>
                            <li><PricingCheck />Priority customer support</li>
                        </ul>
                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onAuth('signup')}>
                            {isLoggedIn ? 'Upgrade' : 'Get Started'}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}

function PricingCheck() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" strokeWidth="2" style={{ flexShrink: 0 }}>
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

/* ─── FAQ ─── */
const faqs = [
    {
        q: 'What is Intent and how does it work?',
        a: 'Intent is an AI-powered development platform that transforms your ideas into fully functional applications. Simply describe what you want to build in natural language, and our AI agent Ralph handles the coding, design, and deployment. No programming experience required.',
    },
    {
        q: 'What can I build with Intent?',
        a: 'You can build virtually anything — websites, web apps, mobile apps, dashboards, SaaS tools, e-commerce stores, portfolios, and more. Ralph handles frontend, backend, databases, authentication, and deployment.',
    },
    {
        q: "How does Intent's pricing work?",
        a: 'Intent uses a credit-based system. Each plan comes with monthly credits. A full app build uses approximately 7-9 credits, and iterations cost about 3 credits. You can purchase additional credits as needed on Standard and Pro plans.',
    },
    {
        q: 'Do I need coding experience to use Intent?',
        a: 'Not at all! Intent is designed for everyone — from complete beginners to experienced developers. Simply describe what you want in plain English, and Ralph will build it for you.',
    },
    {
        q: 'How is Intent different from other no-code platforms?',
        a: "Unlike traditional no-code tools that use drag-and-drop, Intent uses agentic AI that writes real, production-grade code. You get full ownership of your codebase, can export to GitHub, and aren't locked into any platform.",
    },
    {
        q: 'What happens to the code Intent creates?',
        a: 'You own 100% of the code. You can export it to GitHub, download it, modify it, and host it anywhere you want. There is zero vendor lock-in.',
    },
]

function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    return (
        <section className="section" id="faq">
            <div className="container">
                <div className="section-header">
                    <h2>Curious about Intent?</h2>
                    <p>We got you covered</p>
                </div>
                <div className="faq-list">
                    {faqs.map((faq, i) => (
                        <div key={i} className={`faq-item ${openIndex === i ? 'open' : ''}`}>
                            <button className="faq-question" onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                                <span>{faq.q}</span>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="faq-chevron">
                                    <polyline points="6 9 12 15 18 9" />
                                </svg>
                            </button>
                            <div className="faq-answer">
                                <p>{faq.a}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

/* ─── CTA Banner ─── */
function CTABanner({ onGetStarted }: { onGetStarted: () => void }) {
    return (
        <section className="section cta-section">
            <div className="container cta-content">
                <h2>Start building<br />on Intent today</h2>
                <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                    Start Building
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </section>
    )
}

/* ─── Footer ─── */
function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-top">
                    <div className="footer-brand">
                        <div className="flex items-center gap-2">
                            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                                <rect width="32" height="32" rx="8" fill="url(#footer-logo)" />
                                <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                <defs>
                                    <linearGradient id="footer-logo" x1="0" y1="0" x2="32" y2="32">
                                        <stop stopColor="#6c5ce7" />
                                        <stop offset="1" stopColor="#a29bfe" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span style={{ fontWeight: 600 }}>Intent</span>
                        </div>
                        <p>Build production-ready apps through conversation. Chat with Ralph AI agents that design, code, and deploy your application from start to finish.</p>
                    </div>

                    <div className="footer-links">
                        <div className="footer-col">
                            <h5>Product</h5>
                            <a href="/build">Build</a>
                            <a href="/pricing">Pricing</a>
                            <a href="/integrations">Integrations</a>
                        </div>
                        <div className="footer-col">
                            <h5>Solutions</h5>
                            <a href="/enterprise">Enterprise</a>
                            <a href="/solutions/it-agencies">IT Agencies</a>
                            <a href="/solutions/smb-owners">SMB Owners</a>
                            <a href="/solutions/product-managers">Product Managers</a>
                        </div>
                        <div className="footer-col">
                            <h5>Resources</h5>
                            <a href="/docs">Docs</a>
                            <a href="/tutorials">Tutorials</a>
                            <a href="/blog">Blog</a>
                            <a href="/community">Community</a>
                        </div>
                        <div className="footer-col">
                            <h5>Company</h5>
                            <a href="/careers">Careers</a>
                            <a href="/privacy">Privacy Policy</a>
                            <a href="/terms">Terms of Service</a>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>© Intent {new Date().getFullYear()}. Designed and built with 🩵</p>
                </div>
            </div>
        </footer>
    )
}

/* ─── Main Page ─── */
export default function HomePage() {
    const { data: session } = useSession()
    const [authOpen, setAuthOpen] = useState(false)
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup')

    const openAuth = (mode: 'login' | 'signup') => {
        setAuthMode(mode)
        setAuthOpen(true)
    }

    const isLoggedIn = !!session

    return (
        <>
            <Navbar onAuth={openAuth} />
            <main>
                <Hero onGetStarted={() => openAuth('signup')} />
                <Features />
                <Pricing onAuth={openAuth} isLoggedIn={isLoggedIn} />
                <FAQ />
                <CTABanner onGetStarted={() => openAuth('signup')} />
            </main>
            <Footer />
            <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode={authMode} />
        </>
    )
}
