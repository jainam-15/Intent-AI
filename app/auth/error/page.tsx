'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function ErrorContent() {
    const searchParams = useSearchParams()
    const error = searchParams.get('error')

    const errorMessages: Record<string, string> = {
        Configuration: 'There is a problem with the server configuration. Check if your Google OAuth credentials are set in .env.local.',
        AccessDenied: 'Access denied. You do not have permission to sign in.',
        Verification: 'The verification link has expired or has already been used.',
        Default: 'An unexpected error occurred during sign in.',
    }

    const message = errorMessages[error || ''] || errorMessages.Default

    return (
        <div className="auth-page">
            <div className="auth-error-card">
                <div className="auth-error-icon">⚠️</div>
                <h1>Authentication Error</h1>
                <p>{message}</p>
                {error === 'Configuration' && (
                    <div className="auth-error-hint">
                        <p><strong>Developer Note:</strong></p>
                        <code>
                            GOOGLE_CLIENT_ID=your_client_id<br />
                            GOOGLE_CLIENT_SECRET=your_client_secret
                        </code>
                    </div>
                )}
                <Link href="/auth/signin" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
                    Try Again
                </Link>
            </div>
        </div>
    )
}

export default function AuthErrorPage() {
    return (
        <Suspense fallback={<div className="auth-page"><div className="auth-error-card"><p>Loading...</p></div></div>}>
            <ErrorContent />
        </Suspense>
    )
}
