import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { name } = await req.json()
        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 })
        }

        // Only allow name change if provider is credentials
        if ((session.user as any).provider === 'google') {
            return NextResponse.json({ error: 'Google accounts must change name in Google settings' }, { status: 403 })
        }

        await prisma.user.update({
            where: { id: (session.user as any).id },
            data: { name }
        });

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const userId = (session.user as any).id

        // 1. Delete user account (Cascades to projects, files, etc.)
        await prisma.user.delete({
            where: { id: userId }
        });

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
