import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        const id = params.id
        const userId = (session.user as any).id

        console.log(`[API] Fetching normalized project: ${id} for user: ${userId}`)

        const project = await prisma.project.findUnique({
            where: { id },
            include: {
                files: true,
                messages: {
                    orderBy: { created_at: 'asc' }
                }
            }
        })

        if (!project) {
            console.warn(`[API] Project NOT FOUND: ${id}`)
            return new Response(JSON.stringify({ error: 'Project not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        // Ownership check
        if (project.user_id !== userId) {
            console.warn(`[API] Forbidden access: project ${id} owned by ${project.user_id}, requested by ${userId}`)
            return new Response(JSON.stringify({ error: 'Forbidden' }), {
                status: 403,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        // Map split data to flat frontend format
        return new Response(JSON.stringify({
            id: project.id,
            name: project.name,
            prompt: project.description,
            files: (project.files || []).map((f: any) => ({
                path: f.path,
                lang: f.file_type || f.path.split('.').pop(),
                content: f.content
            })),
            messages: (project.messages || []).map((m: any) => ({
                role: m.role,
                content: m.content,
                agentName: m.agent_name
            })).sort((a: any, b: any) => (a.created_at > b.created_at ? 1 : -1)),
            createdAt: project.created_at,
            provider: project.model,
            userId: project.user_id,
            creditsUsed: project.credits_used || 0
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        })

    } catch (error: any) {
        console.error('API Error in /api/project/[id]:', error)
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        })
    }
}
