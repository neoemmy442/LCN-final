import { getAdminContext, errorResponse } from '@/lib/school-api'

export async function GET() {
  const admin = await getAdminContext()
  if (!admin) return errorResponse('Unauthorized.', 401)
  const tables = ['gallery', 'events', 'news', 'announcements', 'contact_messages', 'applications'] as const
  const rows = await Promise.all(tables.map(async table => {
    const { data, error } = await admin.supabase.from(table).select('*').order('created_at', { ascending: false })
    return [table, error ? null : data] as const
  }))
  if (rows.some(([, data]) => data === null)) return errorResponse('Failed to load dashboard data.', 500)
  return Response.json(Object.fromEntries(rows))
}
