import type { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        }),
        CredentialsProvider({
            name: 'Email',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email }
                })

                if (!user || !user.password_hash) {
                    return null
                }

                const isValid = await bcrypt.compare(credentials.password, user.password_hash)
                if (!isValid) return null

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.avatar_url,
                }
            },
        }),
    ],
    pages: {
        signIn: '/auth/signin',
        error: '/auth/error',
    },
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === 'google' && user.email) {
                const existingUser = await prisma.user.findUnique({
                    where: { email: user.email }
                })

                if (!existingUser) {
                    // Create new user for Google sign-in
                    await prisma.user.create({
                        data: {
                            email: user.email,
                            name: user.name,
                            avatar_url: user.image,
                            provider: 'google',
                            credits_remaining: 10,
                            credits_monthly: 10,
                            plan: 'free',
                            role: 'owner'
                        }
                    })
                }
            }
            return true
        },
        async jwt({ token, user, account }) {
            if (user) {
                token.userId = user.id
                token.provider = account?.provider
            }

            // Fetch latest user data from DB to get credits
            if (token.userId) {
                const dbUser = await prisma.user.findUnique({
                    where: { id: token.userId as string },
                    select: { credits_remaining: true, plan: true }
                })

                if (dbUser) {
                    (token as any).credits = dbUser.credits_remaining;
                    (token as any).plan = dbUser.plan;
                }
            }

            return token
        },
        async session({ session, token }) {
            if (session.user) {
                (session.user as any).id = token.userId as string;
                (session.user as any).provider = token.provider as string;
                (session.user as any).credits = (token as any).credits;
                (session.user as any).plan = (token as any).plan;
            }
            return session
        },
    },
    session: {
        strategy: 'jwt',
    },
    secret: process.env.NEXTAUTH_SECRET,
}
