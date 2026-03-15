'use client'

import { useState } from 'react'
import MarketingNavbar from '@/components/MarketingNavbar'

const integrationCategories = [
    {
        name: 'Communication',
        icon: '💬',
        integrations: ['Slack', 'Discord', 'Microsoft Teams', 'Twilio', 'SendGrid', 'Mailchimp', 'WhatsApp'],
    },
    {
        name: 'E-Commerce',
        icon: '🛒',
        integrations: ['Stripe', 'Shopify', 'WooCommerce', 'Razorpay', 'PayPal', 'Square'],
    },
    {
        name: 'AI & ML',
        icon: '🤖',
        integrations: ['OpenAI', 'Google Gemini', 'Anthropic Claude', 'Hugging Face', 'Replicate', 'Stability AI'],
    },
    {
        name: 'Database',
        icon: '🗃️',
        integrations: ['Supabase', 'Firebase', 'MongoDB', 'PostgreSQL', 'Redis', 'PlanetScale'],
    },
    {
        name: 'Cloud & DevOps',
        icon: '☁️',
        integrations: ['Vercel', 'AWS', 'Google Cloud', 'Netlify', 'Docker', 'GitHub Actions'],
    },
    {
        name: 'Analytics',
        icon: '📊',
        integrations: ['Google Analytics', 'Mixpanel', 'Amplitude', 'PostHog', 'Segment', 'Plausible'],
    },
    {
        name: 'Authentication',
        icon: '🔐',
        integrations: ['Auth0', 'Clerk', 'Supabase Auth', 'Firebase Auth', 'NextAuth.js', 'Okta'],
    },
    {
        name: 'Project Management',
        icon: '📋',
        integrations: ['Jira', 'Linear', 'Notion', 'Asana', 'Trello', 'Monday.com'],
    },
    {
        name: 'CRM',
        icon: '👥',
        integrations: ['Salesforce', 'HubSpot', 'Pipe drive', 'Zoho CRM', 'Freshsales'],
    },
    {
        name: 'Design',
        icon: '🎨',
        integrations: ['Figma', 'Canva', 'Adobe XD', 'Sketch', 'Framer'],
    },
    {
        name: 'Storage',
        icon: '📦',
        integrations: ['AWS S3', 'Cloudflare R2', 'Google Cloud Storage', 'Uploadthing', 'Cloudinary'],
    },
    {
        name: 'Marketing',
        icon: '📣',
        integrations: ['Google Ads', 'Facebook Ads', 'Intercom', 'Crisp', 'Drift'],
    },
]

export default function IntegrationsPage() {
    const [search, setSearch] = useState('')

    const filtered = search
        ? integrationCategories
            .map((cat) => ({
                ...cat,
                integrations: cat.integrations.filter((i) =>
                    i.toLowerCase().includes(search.toLowerCase())
                ),
            }))
            .filter((cat) => cat.integrations.length > 0)
        : integrationCategories

    const totalIntegrations = integrationCategories.reduce((sum, cat) => sum + cat.integrations.length, 0)

    return (
        <>
            <MarketingNavbar activeLink="integrations" />

            <main style={{ paddingTop: 'calc(var(--nav-height) + var(--space-16))' }}>
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <div className="section-header">
                            <div className="badge badge-accent" style={{ marginBottom: 'var(--space-4)' }}>
                                {totalIntegrations}+ integrations
                            </div>
                            <h1 style={{ fontSize: 'var(--text-hero)', fontWeight: 800, letterSpacing: '-0.03em' }}>
                                Connect with<br /><span className="text-gradient">10,000+ apps & APIs</span>
                            </h1>
                            <p style={{ marginTop: 'var(--space-4)' }}>
                                Ralph can integrate any API or service into your application with a single command.
                            </p>
                        </div>

                        {/* Search bar */}
                        <div style={{ maxWidth: 480, margin: '0 auto var(--space-12)' }}>
                            <div style={{ position: 'relative' }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                                    style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}>
                                    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                                </svg>
                                <input
                                    type="text"
                                    className="input input-lg"
                                    placeholder="Search integrations..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    style={{ paddingLeft: 48 }}
                                />
                            </div>
                        </div>

                        {/* Categories Grid */}
                        <div className="integrations-grid">
                            {filtered.map((cat, i) => (
                                <div key={i} className="card integration-category-card">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                                        <span style={{ fontSize: '1.5rem' }}>{cat.icon}</span>
                                        <h4>{cat.name}</h4>
                                    </div>
                                    <div className="integration-chips">
                                        {cat.integrations.map((integ, j) => (
                                            <span key={j} className="integration-chip">{integ}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filtered.length === 0 && (
                            <div style={{ textAlign: 'center', padding: 'var(--space-16) 0' }}>
                                <p style={{ color: 'var(--text-muted)' }}>No integrations found for &quot;{search}&quot;</p>
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </>
    )
}
