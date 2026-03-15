import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { id } = await req.json()
        if (!id) {
            return NextResponse.json({ error: 'Project ID is required' }, { status: 400 })
        }

        const userId = (session.user as any).id

        // 1. Verify ownership before deleting
        const project = await prisma.project.findUnique({
            where: { id },
            select: { user_id: true }
        })

        if (!project || project.user_id !== userId) {
            return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 })
        }

        // 2. Cascading delete (Prisma handles files & messages via onDelete: Cascade)
        await prisma.project.delete({
            where: { id }
        })

        return NextResponse.json({ message: 'Project deleted successfully' }, { status: 200 })

    } catch (error) {
        console.error('API Error in /api/project/delete:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
