import { prisma } from './prisma'

export interface ProjectData {
    id: string
    name: string
    prompt: string
    files: Array<{ path: string; lang: string; content: string }>
    messages: Array<{ role: 'user' | 'agent' | 'assistant' | 'system'; content: string; agentName?: string }>
    createdAt?: string
    provider?: 'gemini' | 'groq' | 'openrouter' | string
    userId?: string
}

export async function saveProject(data: ProjectData) {
    if (!data.userId) {
        console.error("No user ID provided when saving project")
        return;
    }

    try {
        // 1. Upsert Main Project Row
        await prisma.project.upsert({
            where: { id: data.id },
            update: {
                name: data.name,
                description: data.prompt,
                model: data.provider || 'gemini',
                status: 'ready',
                credits_used: 3,
                updated_at: new Date()
            },
            create: {
                id: data.id,
                user_id: data.userId,
                name: data.name,
                description: data.prompt,
                model: data.provider || 'gemini',
                status: 'ready',
                credits_used: 3,
                updated_at: new Date()
            }
        });

        // 2. Save Files
        if (data.files && data.files.length > 0) {
            for (const f of data.files) {
                await prisma.projectFile.upsert({
                    where: {
                        project_id_path: {
                            project_id: data.id,
                            path: f.path
                        }
                    },
                    update: {
                        content: f.content,
                        file_type: f.path.split('.').pop() || '',
                        updated_at: new Date()
                    },
                    create: {
                        project_id: data.id,
                        path: f.path,
                        content: f.content,
                        file_type: f.path.split('.').pop() || '',
                    }
                });
            }
        }

        // 3. Save Messages (Clear and Re-insert)
        if (data.messages && data.messages.length > 0) {
            await prisma.message.deleteMany({
                where: { project_id: data.id }
            });

            await prisma.message.createMany({
                data: data.messages.map(m => ({
                    project_id: data.id,
                    role: m.role,
                    agent_name: m.agentName || 'assistant',
                    content: m.content
                }))
            });
        }
    } catch (err) {
        console.error('Error saving project:', err);
        throw err;
    }
}

export async function getProjects(userId: string): Promise<ProjectData[]> {
    try {
        const projects = await prisma.project.findMany({
            where: { user_id: userId },
            orderBy: { updated_at: 'desc' }
        });

        return projects.map((p: any) => ({
            id: p.id,
            name: p.name,
            prompt: p.description || '',
            files: [],
            messages: [],
            createdAt: p.created_at?.toISOString() || new Date().toISOString(),
            provider: p.model as any,
            userId: p.user_id
        }));
    } catch (error) {
        console.error('Error getting projects:', error);
        return [];
    }
}

export async function getProject(id: string): Promise<ProjectData | null> {
    try {
        const project = await prisma.project.findUnique({
            where: { id },
            include: {
                files: true,
                messages: {
                    orderBy: { created_at: 'asc' }
                }
            }
        });

        if (!project) return null;

        return {
            id: project.id,
            name: project.name,
            prompt: project.description || '',
            files: project.files.map((f: any) => ({
                path: f.path,
                lang: f.file_type || f.path.split('.').pop() || '',
                content: f.content || ''
            })),
            messages: project.messages.map((m: any) => ({
                role: m.role as any,
                content: m.content,
                agentName: m.agent_name || undefined
            })),
            createdAt: project.created_at?.toISOString() || new Date().toISOString(),
            provider: project.model as any,
            userId: project.user_id
        };
    } catch (error) {
        console.error('Error getting project', error);
        return null;
    }
}

export async function deleteProject(id: string) {
    try {
        await prisma.project.delete({
            where: { id }
        });
    } catch (error) {
        console.error('Error deleting project:', error);
        throw error;
    }
}
