import { createClient } from '@/lib/supabase/server'
import { cleanFields, contentFields, errorResponse, getAdminContext, isContentResource, readJson } from '@/lib/school-api'

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params
  if (!isContentResource(resource)) return errorResponse('Content type not found.', 404)
  const supabase = await createClient()
  let query = supabase.from(resource).select('*')
  if (resource === 'events') query = query.order('event_date', { ascending: true }).order('created_at', { ascending: false })
  else if (resource === 'news' || resource === 'announcements') query = query.order('posted_date', { ascending: false }).order('created_at', { ascending: false })
  else query = query.order('created_at', { ascending: false })
  const { data, error } = await query
  if (error) return errorResponse('Failed to fetch content.', 500)
  return Response.json(data)
}

export async function POST(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params
  if (!isContentResource(resource)) return errorResponse('Content type not found.', 404)
  const admin = await getAdminContext()
  if (!admin) return errorResponse('Unauthorized.', 401)
  const body = await readJson(request)
  if (!body) return errorResponse('A JSON request body is required.')
  const payload = cleanFields(body, contentFields[resource])
  const required = resource === 'gallery' ? ['title', 'image_url']
    : resource === 'events' ? ['title', 'event_date']
      : resource === 'news' || resource === 'announcements' ? ['title', 'content', 'posted_date'] : []
  if (required.some(field => !payload[field])) return errorResponse(`Required fields: ${required.join(', ')}.`)
  const { data, error } = await admin.supabase.from(resource).insert(payload).select('*').single()
  if (error) {
    const marker = '/storage/v1/object/public/lcn-media/'
    const objectPath = payload.image_url?.split(marker)[1]
    if (objectPath) await admin.supabase.storage.from('lcn-media').remove([decodeURIComponent(objectPath)])
    return errorResponse('Failed to save content.', 400)
  }
  return Response.json(data, { status: 201 })
}
