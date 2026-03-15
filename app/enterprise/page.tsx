'use client'

import MarketingNavbar from '@/components/MarketingNavbar'

/* ─── Enterprise Features Page ─── */
const sections = [
    {
        title: 'Unified Security',
        subtitle: 'Enterprise-grade security with complete control',
        features: [
            {
                icon: '🔐',
                title: 'Single Sign-On (SSO)',
                desc: 'Connect your identity provider with SAML, OAuth, or OpenID Connect. One login for your entire team.',
            },
            {
                icon: '🛡️',
                title: 'Role-Based Access Control',
                desc: 'Fine-grained permissions with Admin, Builder, and Viewer roles. Control who can build, deploy, and manage.',
            },
            {
                icon: '📋',
                title: 'Audit Logs',
                desc: 'Complete visibility into every action. Track who did what, when, across all projects and team members.',
            },
        ],
    },
    {
        title: 'Collaboration',
        subtitle: 'Build together, ship faster',
        features: [
            {
                icon: '👥',
                title: 'Team Workspaces',
                desc: 'Shared spaces for your team to collaborate on projects. Real-time visibility into progress and changes.',
            },
            {
                icon: '⏪',
                title: 'Instant Version Restore',
                desc: 'Roll back to any previous version with one click. Experiment freely knowing you can always undo.',
            },
            {
                icon: '🔀',
                title: 'Project Forking',
                desc: 'Fork any project to experiment with new ideas without affecting the original. Merge back when ready.',
            },
        ],
    },
    {
        title: 'End-to-End Building',
        subtitle: 'Everything you need, built in',
        features: [
            {
                icon: '🔑',
                title: 'Native Authentication',
                desc: 'Built-in auth with Google, GitHub, email/password, and magic links. Secure user management out of the box.',
            },
            {
                icon: '🗃️',
                title: 'Managed Database',
                desc: 'PostgreSQL databases automatically provisioned and managed. Schema migrations handled by Ralph.',
            },
            {
                icon: '🌐',
                title: 'One-Click Hosting',
                desc: 'Deploy to production with a single click. SSL, CDN, and global edge network included.',
            },
            {
                icon: '📊',
                title: 'App Health Monitoring',
                desc: 'Real-time dashboards showing uptime, response times, errors, and user analytics for all deployed apps.',
            },
            {
                icon: '🐛',
                title: 'Autonomous Debugging',
                desc: 'Ralph detects and fixes bugs automatically. Preview errors are caught, diagnosed, and resolved in real-time.',
            },
            {
                icon: '🔌',
                title: '10,000+ Integrations',
                desc: 'Connect any API, database, or AI model. From Stripe to OpenAI, Supabase to Twilio — one command.',
            },
        ],
    },
]

export default function EnterprisePage() {
    return (
        <>
            <MarketingNavbar activeLink="enterprise" />

            <main style={{ paddingTop: 'calc(var(--nav-height) + var(--space-16))' }}>
                {/* Hero */}
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <div className="section-header">
                            <div className="badge badge-accent" style={{ marginBottom: 'var(--space-4)' }}>Enterprise</div>
                            <h1 style={{ fontSize: 'var(--text-hero)', fontWeight: 800, letterSpacing: '-0.03em' }}>
                                Build at scale with<br /><span className="text-gradient">enterprise-grade AI</span>
                            </h1>
                            <p style={{ marginTop: 'var(--space-4)' }}>
                                Security, collaboration, and control for organizations that build with Intent.
                            </p>
                            <div style={{ marginTop: 'var(--space-8)', display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
                                <button className="btn btn-primary btn-lg">Contact Sales</button>
                                <button className="btn btn-secondary btn-lg">View Pricing</button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Feature Sections */}
                {sections.map((section, i) => (
                    <section key={i} className="section" style={{ background: i % 2 === 1 ? 'var(--bg-secondary)' : 'transparent' }}>
                        <div className="container">
                            <div className="section-header">
                                <h2>{section.title}</h2>
                                <p>{section.subtitle}</p>
                            </div>
                            <div className="enterprise-features-grid">
                                {section.features.map((feat, j) => (
                                    <div key={j} className="card feature-card">
                                        <div className="feature-icon" style={{ fontSize: '1.5rem', background: 'var(--surface-glass)' }}>
                                            {feat.icon}
                                        </div>
                                        <h4>{feat.title}</h4>
                                        <p>{feat.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                ))}

                {/* CTA */}
                <section className="section cta-section">
                    <div className="container cta-content">
                        <h2>Ready to build<br />at enterprise scale?</h2>
                        <p style={{ color: 'var(--text-tertiary)', maxWidth: 500 }}>
                            Get custom pricing, dedicated support, and security features tailored to your organization.
                        </p>
                        <button className="btn btn-primary btn-lg">Contact Sales</button>
                    </div>
                </section>
            </main>
        </>
    )
}
