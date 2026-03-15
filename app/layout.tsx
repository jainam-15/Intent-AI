import type { Metadata } from 'next'
import './globals.css'
import Providers from './providers'

export const metadata: Metadata = {
    title: 'Intent | Build Apps with AI - No Coding Required',
    description: 'Build real products with Intent\'s vibe-coding platform. Ralph AI creates production-ready applications from natural language — no developers required.',
    keywords: ['AI', 'app builder', 'no code', 'vibe coding', 'web development', 'mobile apps'],
    openGraph: {
        title: 'Intent | Build Apps with AI',
        description: 'Build real products with Intent\'s vibe-coding platform. Ralph AI creates production-ready applications from natural language.',
        type: 'website',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    )
}
