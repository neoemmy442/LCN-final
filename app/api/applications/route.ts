import { createClient } from '@/lib/supabase/server'
import { cleanFields, errorResponse, isValidEmail, readJson } from '@/lib/school-api'

export async function POST(request: Request) {
  const body = await readJson(request)
  if (!body) return errorResponse('A JSON request body is required.')
  const payload = cleanFields(body, ['student_name', 'dob', 'gender', 'class_applying', 'parent_name', 'parent_phone', 'parent_email', 'address', 'previous_school'])
  const required = ['student_name', 'dob', 'gender', 'class_applying', 'parent_name', 'parent_phone', 'address']
  if (required.some(field => !payload[field])) return errorResponse('Please fill in all required application fields.')
  if (payload.parent_email && !isValidEmail(payload.parent_email)) return errorResponse('Please enter a valid parent or guardian email address.')
  const supabase = await createClient()
  const { error } = await supabase.from('applications').insert(payload)
  if (error) return errorResponse('Failed to submit the application.', 500)
  return Response.json({ message: 'Application submitted successfully.' }, { status: 201 })
}
