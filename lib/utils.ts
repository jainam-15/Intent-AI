// ─── Utility Functions ───

export function cn(...classes: (string | boolean | undefined | null)[]): string {
    return classes.filter(Boolean).join(' ')
}

export function formatCredits(credits: number): string {
    return credits.toFixed(credits % 1 === 0 ? 0 : 1)
}

export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date): string {
    const now = new Date()
    const target = new Date(date)
    const diffMs = now.getTime() - target.getTime()
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffSecs < 60) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 30) return `${diffDays}d ago`
    return formatDate(date)
}

export function truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str
    return str.slice(0, maxLength - 3) + '...'
}

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

export function generateId(): string {
    return crypto.randomUUID()
}

// File type to language mapping
export function getLanguageFromExtension(ext: string): string {
    const map: Record<string, string> = {
        ts: 'typescript',
        tsx: 'typescript',
        js: 'javascript',
        jsx: 'javascript',
        css: 'css',
        html: 'html',
        json: 'json',
        md: 'markdown',
        sql: 'sql',
        py: 'python',
    }
    return map[ext] || 'text'
}

// Extract file extension
export function getExtension(path: string): string {
    const parts = path.split('.')
    return parts.length > 1 ? parts[parts.length - 1] : ''
}

// Get file icon based on extension
export function getFileIcon(ext: string): string {
    const icons: Record<string, string> = {
        ts: '📘',
        tsx: '⚛️',
        js: '📒',
        jsx: '⚛️',
        css: '🎨',
        html: '🌐',
        json: '📋',
        md: '📝',
        sql: '🗃️',
        py: '🐍',
    }
    return icons[ext] || '📄'
}

// Format bytes to human-readable
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Sleep utility
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}
