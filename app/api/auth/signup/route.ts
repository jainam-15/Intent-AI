import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
    try {
        const { email, name, password, confirmPassword } = await req.json()

        // 1. Validation
        if (!email || !name || !password || !confirmPassword) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
        }

        // Password length check
        if (password.length < 8) {
            return NextResponse.json({ error: 'Password must be at least 8 characters long' }, { status: 400 })
        }

        // Password match check
        if (password !== confirmPassword) {
            return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 })
        }

        // 2. Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 400 })
        }

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // 4. Create user
        await prisma.user.create({
            data: {
                email,
                name,
                password_hash: hashedPassword,
                provider: 'email',
                credits_remaining: 10,
                credits_monthly: 10,
                plan: 'free',
                role: 'owner'
            }
        })

        return NextResponse.json({ message: 'User created successfully' }, { status: 201 })
    } catch (error) {
        console.error('Registration error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
