import { prisma } from './prisma'

/**
 * Checks if a user is eligible for a token refill and resets them if 10 minutes have passed.
 */
export async function checkAndRefillTokens(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { credits_remaining: true, last_refill_at: true }
    })

    if (!user || !user.last_refill_at) return null

    const lastRefill = new Date(user.last_refill_at).getTime()
    const now = Date.now()
    const tenMinutes = 10 * 60 * 1000

    if (now - lastRefill >= tenMinutes && user.credits_remaining !== null && user.credits_remaining < 10) {
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                credits_remaining: 10,
                last_refill_at: new Date()
            }
        })

        return updatedUser || user
    }

    return user
}

/**
 * Deducts tokens for a building action.
 */
export async function deductTokens(userId: string, amount: number = 3) {
    // First ensure they are refilled if needed
    const user = await checkAndRefillTokens(userId)
    if (!user) return { error: 'User not found' }

    // Convert to number for strict TS check, assuming 0 if somehow null
    const credits = user.credits_remaining ?? 0;

    if (credits < amount) {
        return { error: 'Insufficient tokens' }
    }

    try {
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                credits_remaining: credits - amount
            }
        });

        return { success: true, credits: updatedUser.credits_remaining }
    } catch (error) {
        return { error: 'Failed to deduct tokens' }
    }
}
