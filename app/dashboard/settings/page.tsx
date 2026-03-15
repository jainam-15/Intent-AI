'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
    const { data: session, update } = useSession()
    const router = useRouter()
    const [name, setName] = useState(session?.user?.name || '')
    const [isUpdating, setIsUpdating] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const isGoogle = (session?.user as any)?.provider === 'google'

    async function handleUpdateName() {
        if (!name.trim() || name === session?.user?.name) return
        setIsUpdating(true)
        try {
            const res = await fetch('/api/user', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name }),
            })
            if (res.ok) {
                await update({ name })
                alert('Profile updated!')
            } else {
                alert('Failed to update profile')
            }
        } catch (err) {
            console.error(err)
        } finally {
            setIsUpdating(false)
        }
    }

    async function handleDeleteAccount() {
        if (!showDeleteConfirm) {
            setShowDeleteConfirm(true)
            return
        }

        setIsDeleting(true)
        try {
            const res = await fetch('/api/user', { method: 'DELETE' })
            if (res.ok) {
                await signOut({ callbackUrl: '/' })
            } else {
                alert('Failed to delete account')
                setIsDeleting(false)
            }
        } catch (err) {
            console.error(err)
            setIsDeleting(false)
        }
    }

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <div>
                    <h2>Settings</h2>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: 'var(--space-1)' }}>
                        Manage your account preferences
                    </p>
                </div>
            </div>

            {/* Profile Section */}
            <div className="settings-section">
                <div className="settings-section-header">
                    <h3>Profile</h3>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                        {isGoogle ? 'Your information is managed by Google' : 'Update your personal information'}
                    </p>
                </div>
                <div className="card settings-card">
                    <div className="settings-row">
                        <label className="settings-label">Display Name</label>
                        <div className="settings-value">
                            <input
                                type="text"
                                className="input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={isGoogle || isUpdating}
                                style={{ opacity: isGoogle ? 0.6 : 1 }}
                            />
                            {isGoogle ? (
                                <span className="settings-hint">Managed by your Google account</span>
                            ) : (
                                <button
                                    className="btn btn-sm btn-secondary"
                                    onClick={handleUpdateName}
                                    disabled={isUpdating || name === session?.user?.name}
                                    style={{ marginTop: 'var(--space-2)' }}
                                >
                                    {isUpdating ? 'Updating...' : 'Update Name'}
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="settings-divider" />
                    <div className="settings-row">
                        <label className="settings-label">Email</label>
                        <div className="settings-value">
                            <input type="email" className="input" value={session?.user?.email || ''} disabled style={{ opacity: 0.6 }} />
                            <span className="settings-hint">Email cannot be changed currently</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Preferences Section */}
            <div className="settings-section">
                <div className="settings-section-header">
                    <h3>Preferences</h3>
                </div>
                <div className="card settings-card">
                    <div className="settings-row">
                        <label className="settings-label">Default Model</label>
                        <div className="settings-value">
                            <select className="input" defaultValue="gemini-flash" style={{ maxWidth: 240 }}>
                                <option value="gemini-flash">Gemini 2.0 Flash</option>
                                <option value="gemini-pro">Gemini 1.5 Pro (Coming Soon)</option>
                            </select>
                            <span className="settings-hint">Used for new project builds</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="settings-section">
                <div className="settings-section-header">
                    <h3 style={{ color: 'var(--status-error)' }}>Danger Zone</h3>
                </div>
                <div className="card settings-card" style={{ borderColor: 'rgba(255, 71, 87, 0.3)' }}>
                    <div className="settings-row">
                        <div>
                            <label className="settings-label">Delete Account</label>
                            <span className="settings-hint" style={{ display: 'block', marginTop: 'var(--space-1)' }}>
                                Permanently delete your account and all associated data. This action cannot be undone.
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', alignItems: 'flex-end' }}>
                            {showDeleteConfirm && (
                                <span style={{ color: 'var(--status-error)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                                    Are you absolutely sure?
                                </span>
                            )}
                            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                {showDeleteConfirm && (
                                    <button className="btn btn-sm btn-secondary" onClick={() => setShowDeleteConfirm(false)}>
                                        Cancel
                                    </button>
                                )}
                                <button
                                    className="btn btn-sm"
                                    onClick={handleDeleteAccount}
                                    disabled={isDeleting}
                                    style={{
                                        background: showDeleteConfirm ? 'var(--status-error)' : 'rgba(255, 71, 87, 0.1)',
                                        color: showDeleteConfirm ? 'white' : 'var(--status-error)',
                                        border: '1px solid rgba(255, 71, 87, 0.3)',
                                        flexShrink: 0
                                    }}
                                >
                                    {isDeleting ? 'Deleting...' : showDeleteConfirm ? 'Confirm Delete' : 'Delete Account'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
