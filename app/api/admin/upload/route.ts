import { getAdminContext, errorResponse } from '@/lib/school-api'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export async function POST(request: Request) {
  const admin = await getAdminContext()
  if (!admin) return errorResponse('Unauthorized.', 401)
  const form = await request.formData()
  const file = form.get('image')
  if (!(file instanceof File)) return errorResponse('An image file is required.')
  if (!allowedTypes.has(file.type) || file.size > 5 * 1024 * 1024) return errorResponse('Choose a JPG, PNG, WebP, or GIF image smaller than 5 MB.')
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
  const path = `${admin.userId}/${crypto.randomUUID()}-${safeName}`
  const { error } = await admin.supabase.storage.from('lcn-media').upload(path, file, { contentType: file.type, upsert: false })
  if (error) return errorResponse('Failed to upload image.', 400)
  const { data } = admin.supabase.storage.from('lcn-media').getPublicUrl(path)
  return Response.json({ image_url: data.publicUrl }, { status: 201 })
}
