import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/* ─── GET /api/projects ─── */
export async function GET() {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userId = (session.user as any).id

        // Fetch projects for the logged-in user
        const projects = await prisma.project.findMany({
            where: { user_id: userId },
            orderBy: { updated_at: 'desc' }
        })

        return NextResponse.json({
            projects: projects || [],
            total: projects?.length || 0,
        })
    } catch (error) {
        console.error('API Error in /api/projects:', error)
        return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }
}
