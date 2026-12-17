'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

const tables = ['gallery', 'events', 'news', 'announcements'] as const
type Table = typeof tables[number]
type Item = Record<string, string | number | null>

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [message, setMessage] = useState(''); const [data, setData] = useState<Record<string, Item[]>>({})
  const [busy, setBusy] = useState(false)
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)

  async function refresh() {
    const response = await fetch('/api/admin/dashboard', { cache: 'no-store' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'Could not load the admin dashboard.')
    setData(result)
  }

  useEffect(() => {
    if (!configured) return
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => { if (data.user) void authorize(data.user) })
  }, [configured])

  async function authorize(current: User) {
    setUser(current)
    try {
      await refresh()
      setAuthorized(true)
      setMessage('')
    } catch {
      setMessage('This account does not have dashboard access. Ask a project owner to add it as an admin.')
      await createClient().auth.signOut()
      setUser(null)
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('')
    const { data: result, error } = await createClient().auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) { setMessage(error.message); return }
    if (result.user) await authorize(result.user)
  }

  async function save(event: FormEvent<HTMLFormElement>, table: Table) {
    event.preventDefault(); setBusy(true); setMessage('')
    const form = event.currentTarget; const values = new FormData(form)
    const payload: Record<string, string | null> = {}
    for (const [key, value] of values.entries()) if (typeof value === 'string' && value.trim()) payload[key] = value.trim()
    const image = values.get('image')
    if (image instanceof File && image.size) {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(image.type) || image.size > 5 * 1024 * 1024) { setBusy(false); setMessage('Choose a JPG, PNG, WebP, or GIF image smaller than 5 MB.'); return }
      const uploadForm = new FormData(); uploadForm.set('image', image)
      const uploaded = await fetch('/api/admin/upload', { method: 'POST', body: uploadForm })
      const uploadedResult = await uploaded.json()
      if (!uploaded.ok) { setBusy(false); setMessage(uploadedResult.message || 'Image upload failed.'); return }
      payload.image_url = uploadedResult.image_url
    }
    const response = await fetch(`/api/content/${table}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const result = await response.json()
    setBusy(false)
    if (!response.ok) { setMessage(result.message || 'Could not save content.'); return }
    form.reset(); setMessage('Saved successfully.'); await refresh()
  }

  async function remove(table: Table, item: Item) {
    if (!confirm('Delete this item?')) return
    const response = await fetch(`/api/content/${table}/${item.id}`, { method: 'DELETE' })
    const result = await response.json()
    setMessage(result.message || (response.ok ? 'Item deleted.' : 'Could not delete item.'))
    if (response.ok) await refresh()
  }

  async function logout() { await createClient().auth.signOut(); setUser(null); setAuthorized(false); setData({}) }

  if (!configured) return <main className="admin-page min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8"><section className="content-section active admin-shell mx-auto max-w-5xl"><div className="section-header"><h2>Supabase setup required</h2><p>Add the public Supabase URL and publishable key to .env.local.</p></div></section></main>
  if (!authorized) return <main className="admin-page min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8"><section className="content-section active admin-shell mx-auto max-w-5xl"><div className="section-header"><h2>Admin Dashboard</h2><p>Sign in with an authorized staff account.</p></div><form className="card admin-auth mx-auto max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8" onSubmit={login}>
    <div className="form-group"><label htmlFor="admin-email">Email</label><input id="admin-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
    <div className="form-group"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
    <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><p role="status">{message}</p>
  </form><p><Link href="/">← Back to website</Link></p></section></main>

  return <main className="admin-page min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8"><section className="content-section active admin-shell mx-auto max-w-7xl"><div className="section-header"><h2>Admin Dashboard</h2><p>Signed in as {user?.email}</p><button className="btn btn-secondary" onClick={logout}>Sign out</button></div>
    {message && <p role="status">{message}</p>}
    <div className="admin-grid grid gap-5 xl:grid-cols-2">{tables.map(table => <div className="card admin-form-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" key={table}><h3>{table === 'gallery' ? 'Upload Gallery Image' : `Add ${table.slice(0, -1).replace(/^./, s => s.toUpperCase())}`}</h3>
      <form onSubmit={event => save(event, table)}>
      <div className="form-group"><label htmlFor={`${table}-title`}>Title</label><input id={`${table}-title`} name="title" required /></div>
        {table === 'gallery' && <><div className="form-group"><label htmlFor="gallery-category">Category</label><input id="gallery-category" name="category" /></div><div className="form-group"><label htmlFor="gallery-description">Description</label><textarea id="gallery-description" name="description" rows={3} /></div></>}
        {table === 'events' && <><div className="form-group"><label htmlFor="events-description">Description</label><textarea id="events-description" name="description" rows={3} /></div><div className="form-group"><label htmlFor="events-date">Date</label><input id="events-date" name="event_date" type="date" required /></div><div className="form-group"><label htmlFor="events-time">Time</label><input id="events-time" name="event_time" /></div><div className="form-group"><label htmlFor="events-location">Location</label><input id="events-location" name="location" /></div></>}
        {table === 'news' && <><div className="form-group"><label htmlFor="news-date">Date</label><input id="news-date" name="posted_date" type="date" required /></div><div className="form-group"><label htmlFor="news-content">Content</label><textarea id="news-content" name="content" required rows={4} /></div></>}
        {table === 'announcements' && <><div className="form-group"><label htmlFor="announcements-date">Date</label><input id="announcements-date" name="posted_date" type="date" required /></div><div className="form-group"><label htmlFor="announcements-content">Content</label><textarea id="announcements-content" name="content" required rows={4} /></div></>}
        {table !== 'announcements' && <div className="form-group"><label htmlFor={`${table}-image`}>Image (optional, max 5 MB)</label><input id={`${table}-image`} name="image" accept="image/jpeg,image/png,image/webp,image/gif" type="file" required={table === 'gallery'} /></div>}
        <button className="btn btn-primary" disabled={busy}>Save</button>
      </form>
      <div className="admin-list">{(data[table] || []).map(item => <div className="admin-item" key={item.id}><div><strong>{String(item.title)}</strong>{item.image_url && <img className="admin-thumb" src={String(item.image_url)} alt="" />}</div><button className="btn btn-secondary" onClick={() => void remove(table, item)}>Delete</button></div>)}</div>
    </div>)}</div>
    {(['contact_messages', 'applications'] as const).map(table => <div className="card admin-form-card" key={table}><h3>{table === 'contact_messages' ? 'Messages' : 'Applications'} ({data[table]?.length || 0})</h3>{(data[table] || []).map(item => <article className="admin-item stacked-item" key={item.id}><strong>{String(item.name || item.student_name)}</strong><p>{String(item.email || item.parent_name)} {item.subject ? `— ${item.subject}` : `· ${item.class_applying}`}</p><p>{String(item.message || item.address || '')}</p><small>{String(item.created_at || '')}</small></article>)}</div>)}
    <p><Link href="/">← Back to website</Link></p></section></main>
}
