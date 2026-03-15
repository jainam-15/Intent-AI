import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { saveProject } from '@/lib/storage'

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        const { id, name, prompt, files, messages, provider } = await req.json()

        if (!id) {
            return new Response(JSON.stringify({ error: 'Missing Project ID' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        const userId = (session.user as any).id

        // Use the centralized saveProject method from storage (now using Prisma)
        await saveProject({
            id,
            userId,
            name: name || 'AI Project',
            prompt,
            model: provider || 'gemini',
            files: files || [],
            messages: messages || []
        } as any)

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        })

    } catch (error: any) {
        console.error('API Error in /api/project/save:', error)
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        })
    }
}
