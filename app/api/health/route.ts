import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { error } = await supabase.from('events').select('id').limit(1)
    if (error) return Response.json({ status: 'error', database: 'unavailable' }, { status: 503 })
    return Response.json({ status: 'ok', database: 'connected' })
  } catch {
    return Response.json({ status: 'error', database: 'unavailable' }, { status: 503 })
  }
}
