const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function checkProjects() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const { data: projects, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('Latest 5 projects:')
    projects.forEach(p => {
        console.log(`ID: ${p.id}, Name: ${p.name}, Status: ${p.status}, Files: ${p.files ? p.files.length : 0}, Created: ${p.created_at}`)
    })
}

checkProjects()
