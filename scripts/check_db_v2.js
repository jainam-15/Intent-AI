const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')

function getEnv(key) {
    try {
        const env = fs.readFileSync('.env.local', 'utf8')
        const lines = env.split('\n')
        for (const line of lines) {
            const [k, v] = line.split('=')
            if (k && k.trim() === key) return v.trim().replace(/^"(.*)"$/, '$1')
        }
    } catch (e) { }
    return process.env[key]
}

async function checkProjects() {
    const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL')
    const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !serviceRoleKey) {
        console.error('Missing env vars')
        return
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const { data: projects, error } = await supabase
        .from('projects')
        .select('id, name, status, created_at, user_id')
        .order('created_at', { ascending: false })
        .limit(10)

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('--- Latest 10 Projects ---')
    projects.forEach(p => {
        console.log(`ID: ${p.id} | Name: ${p.name} | Status: ${p.status} | User: ${p.user_id} | Created: ${p.created_at}`)
    })
}

checkProjects()
