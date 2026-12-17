import { createClient } from '@/lib/supabase/server'
import { cleanFields, errorResponse, isValidEmail, readJson } from '@/lib/school-api'

export async function POST(request: Request) {
  const body = await readJson(request)
  if (!body) return errorResponse('A JSON request body is required.')
  const payload = cleanFields(body, ['name', 'email', 'phone', 'subject', 'message'])
  if (!payload.name || !payload.email || !payload.subject || !payload.message) {
    return errorResponse('Please fill in all required contact form fields.')
  }
  if (!isValidEmail(payload.email)) return errorResponse('Please enter a valid email address.')
  const supabase = await createClient()
  const { error } = await supabase.from('contact_messages').insert(payload)
  if (error) return errorResponse('Failed to save your message.', 500)
  return Response.json({ message: 'Thank you! Your message has been sent successfully.' }, { status: 201 })
}
