'use client'

import { useState } from 'react'
import MarketingNavbar from '@/components/MarketingNavbar'

/* ─── Pricing Check Icon ─── */
function Check() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" strokeWidth="2" style={{ flexShrink: 0 }}>
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

export default function PricingPage() {
    const [isAnnual, setIsAnnual] = useState(true)
    const [tab, setTab] = useState<'individual' | 'enterprise'>('individual')

    return (
        <>
            <MarketingNavbar activeLink="pricing" />
            <main style={{ paddingTop: 'calc(var(--nav-height) + var(--space-16))' }}>
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <div className="section-header">
                            <h1 style={{ fontSize: 'var(--text-hero)', fontWeight: 800, letterSpacing: '-0.03em' }}>
                                Transparent pricing<br />for <span className="text-gradient">every builder</span>
                            </h1>
                            <p style={{ marginTop: 'var(--space-4)' }}>Start for free. Scale as you grow. No hidden fees.</p>
                        </div>

                        {/* Tabs */}
                        <div className="pricing-tabs">
                            <button className={`pricing-tab ${tab === 'individual' ? 'active' : ''}`} onClick={() => setTab('individual')}>Individual</button>
                            <button className={`pricing-tab ${tab === 'enterprise' ? 'active' : ''}`} onClick={() => setTab('enterprise')}>Enterprise</button>
                        </div>

                        {/* Toggle */}
                        <div className="pricing-toggle">
                            <span className={!isAnnual ? 'active' : ''}>Monthly</span>
                            <button className={`toggle ${isAnnual ? 'active' : ''}`} onClick={() => setIsAnnual(!isAnnual)}>
                                <div className="toggle-thumb" />
                            </button>
                            <span className={isAnnual ? 'active' : ''}>Annual</span>
                            {isAnnual && <span className="badge badge-success">Save up to 20%</span>}
                        </div>

                        {tab === 'individual' ? (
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
                                        <li><Check />10 free monthly credits</li>
                                        <li><Check />Unlock all core platform features</li>
                                        <li><Check />Build elegant Web and Mobile experiences</li>
                                        <li><Check />Instant access to advanced models</li>
                                        <li><Check />One-click LLM integration</li>
                                    </ul>
                                    <button className="btn btn-secondary" style={{ width: '100%' }}>Get Started</button>
                                </div>

                                {/* Standard */}
                                <div className="card pricing-card pricing-card-popular">
                                    <div className="pricing-popular-badge">Popular</div>
                                    <div className="pricing-card-header">
                                        <span className="pricing-plan-name">Standard</span>
                                        <p className="pricing-plan-desc">Perfect for first-time builders</p>
                                    </div>
                                    <div className="pricing-price">
                                        <span className="pricing-amount">${isAnnual ? '20' : '23'}</span>
                                        <span className="pricing-period">/ month</span>
                                    </div>
                                    {isAnnual && <p className="pricing-savings">Billed annually · Save $36</p>}
                                    <ul className="pricing-features">
                                        <li className="pricing-features-header">Everything in Free, plus:</li>
                                        <li><Check />Build web & mobile apps</li>
                                        <li><Check />Private project hosting</li>
                                        <li><Check />100 credits per month</li>
                                        <li><Check />Purchase extra credits as needed</li>
                                        <li><Check />GitHub integration</li>
                                        <li><Check />Fork tasks</li>
                                    </ul>
                                    <button className="btn btn-primary" style={{ width: '100%' }}>Get Started</button>
                                </div>

                                {/* Pro */}
                                <div className="card pricing-card">
                                    <div className="pricing-card-header">
                                        <span className="pricing-plan-name">Pro</span>
                                        <p className="pricing-plan-desc">Built for serious creators and brands</p>
                                    </div>
                                    <div className="pricing-price">
                                        <span className="pricing-amount">${isAnnual ? '200' : '233'}</span>
                                        <span className="pricing-period">/ month</span>
                                    </div>
                                    {isAnnual && <p className="pricing-savings">Billed annually · Save $396</p>}
                                    <ul className="pricing-features">
                                        <li className="pricing-features-header">Everything in Standard, plus:</li>
                                        <li><Check />1M context window</li>
                                        <li><Check />Ultra thinking</li>
                                        <li><Check />System Prompt Edit</li>
                                        <li><Check />Create custom AI agents</li>
                                        <li><Check />High-performance computing</li>
                                        <li><Check />750 monthly credits</li>
                                        <li><Check />Priority customer support</li>
                                    </ul>
                                    <button className="btn btn-primary" style={{ width: '100%' }}>Get Started</button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: 'var(--space-16) 0' }}>
                                <div className="card" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
                                    <h3>Enterprise</h3>
                                    <p style={{ margin: 'var(--space-4) 0 var(--space-6)' }}>
                                        Custom pricing for organizations that need advanced security, compliance, and collaboration features.
                                    </p>
                                    <ul className="pricing-features" style={{ textAlign: 'left', marginBottom: 'var(--space-6)' }}>
                                        <li><Check />Everything in Pro</li>
                                        <li><Check />SSO (SAML / OAuth / OpenID)</li>
                                        <li><Check />Team workspaces</li>
                                        <li><Check />Role-based access control</li>
                                        <li><Check />App health monitoring</li>
                                        <li><Check />Audit logs</li>
                                        <li><Check />Dedicated support</li>
                                        <li><Check />Custom credit volume</li>
                                    </ul>
                                    <button className="btn btn-primary btn-lg" style={{ width: '100%' }}>Contact Sales</button>
                                </div>
                            </div>
                        )}

                        {/* Feature comparison */}
                        <div style={{ marginTop: 'var(--space-16)', textAlign: 'center' }}>
                            <h3 style={{ marginBottom: 'var(--space-8)' }}>Compare Plans</h3>
                            <div className="card" style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                                            <th style={{ padding: 'var(--space-4)', textAlign: 'left', color: 'var(--text-tertiary)' }}>Feature</th>
                                            <th style={{ padding: 'var(--space-4)', textAlign: 'center' }}>Free</th>
                                            <th style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--accent-primary)' }}>Standard</th>
                                            <th style={{ padding: 'var(--space-4)', textAlign: 'center' }}>Pro</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            ['Monthly Credits', '10', '100', '750'],
                                            ['Web App Building', '✓', '✓', '✓'],
                                            ['Mobile App Building', '—', '✓', '✓'],
                                            ['Live Preview', '✓', '✓', '✓'],
                                            ['GitHub Integration', '—', '✓', '✓'],
                                            ['Fork Tasks', '—', '✓', '✓'],
                                            ['System Prompt Edit', '—', '—', '✓'],
                                            ['Ultra Thinking', '—', '—', '✓'],
                                            ['Custom AI Agents', '—', '—', '✓'],
                                            ['1M Context Window', '—', '—', '✓'],
                                            ['Priority Support', '—', '—', '✓'],
                                        ].map(([feature, free, standard, pro], i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid var(--surface-border)' }}>
                                                <td style={{ padding: 'var(--space-3) var(--space-4)', textAlign: 'left', color: 'var(--text-secondary)' }}>{feature}</td>
                                                <td style={{ padding: 'var(--space-3)', textAlign: 'center', color: free === '—' ? 'var(--text-muted)' : 'var(--text-secondary)' }}>{free}</td>
                                                <td style={{ padding: 'var(--space-3)', textAlign: 'center', color: standard === '—' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{standard}</td>
                                                <td style={{ padding: 'var(--space-3)', textAlign: 'center', color: pro === '—' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{pro}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    )
}
