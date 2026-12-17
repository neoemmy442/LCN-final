import { getAdminContext, errorResponse, isContentResource } from '@/lib/school-api'

export async function DELETE(_request: Request, { params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params
  if (!isContentResource(resource)) return errorResponse('Content type not found.', 404)
  const admin = await getAdminContext()
  if (!admin) return errorResponse('Unauthorized.', 401)
  const table = admin.supabase.from(resource)
  const { data: existing, error: readError } = await table.select('id,image_url').eq('id', id).maybeSingle()
  if (readError) return errorResponse('Failed to find content.', 500)
  if (!existing) return errorResponse('Content not found.', 404)
  const { error } = await table.delete().eq('id', id)
  if (error) return errorResponse('Failed to delete content.', 400)
  if (typeof existing.image_url === 'string') {
    const marker = '/storage/v1/object/public/lcn-media/'
    const objectPath = existing.image_url.split(marker)[1]
    if (objectPath) await admin.supabase.storage.from('lcn-media').remove([decodeURIComponent(objectPath)])
  }
  return Response.json({ message: 'Content deleted.' })
}
