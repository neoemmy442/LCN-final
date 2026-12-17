import { createClient } from '@/lib/supabase/server'

export const contentFields = {
  gallery: ['title', 'image_url', 'category', 'description'],
  events: ['title', 'description', 'event_date', 'event_time', 'location', 'image_url'],
  news: ['title', 'content', 'image_url', 'posted_date'],
  announcements: ['title', 'content', 'posted_date'],
} as const

export type ContentResource = keyof typeof contentFields

export function isContentResource(value: string): value is ContentResource {
  return Object.hasOwn(contentFields, value)
}

export function errorResponse(message: string, status = 400) {
  return Response.json({ message }, { status })
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function cleanFields(input: Record<string, unknown>, fields: readonly string[]) {
  return Object.fromEntries(fields.flatMap(field => {
    const value = input[field]
    if (typeof value !== 'string') return []
    const cleaned = value.trim()
    return cleaned ? [[field, cleaned]] : []
  })) as Record<string, string>
}

export async function getAdminContext() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  const userId = error ? null : data?.claims?.sub
  if (!userId) return null
  const { data: membership, error: membershipError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (membershipError || !membership) return null
  return { supabase, userId }
}

export async function readJson(request: Request) {
  try {
    const value: unknown = await request.json()
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    return value as Record<string, unknown>
  } catch {
    return null
  }
}
