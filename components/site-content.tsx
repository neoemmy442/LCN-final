'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

type Row = Record<string, string | number | null>
type FeedType = 'gallery' | 'events' | 'news' | 'announcements'

export function ContentFeed({ type }: { type: FeedType }) {
  const [rows, setRows] = useState<Row[]>([])
  const [active, setActive] = useState(0)
  const [preview, setPreview] = useState<Row | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/content/${type}`, { signal: controller.signal, cache: 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Could not load school updates.')))
      .then(data => setRows(data as Row[]))
      .catch(error => { if (error.name !== 'AbortError') setRows([]) })
    return () => controller.abort()
  }, [type])

  if (type === 'gallery') return <div className="carousel-container">
    <div className="carousel">{rows.length ? rows.map((row, index) => <button type="button" className={`slide ${index === active ? 'active' : index === (active - 1 + rows.length) % rows.length ? 'prev-slide' : index === (active + 1) % rows.length ? 'next-slide' : ''}`} key={row.id} onClick={() => setPreview(row)}><img src={String(row.image_url)} alt={String(row.title || 'School gallery')} /><span>{String(row.title || '')}</span></button>) : <p className="rounded-xl bg-slate-100 p-8 text-slate-600">No gallery photos have been added yet.</p>}</div>
    {rows.length > 1 && <><button type="button" className="prev" aria-label="Previous photo" onClick={() => setActive((active - 1 + rows.length) % rows.length)}>‹</button><button type="button" className="next" aria-label="Next photo" onClick={() => setActive((active + 1) % rows.length)}>›</button></>}
    {preview && <div className="gallery-lightbox-overlay open" role="dialog" aria-modal="true" onClick={() => setPreview(null)}><div className="gallery-lightbox-content" onClick={event => event.stopPropagation()}><button type="button" className="gallery-lightbox-close" aria-label="Close gallery preview" onClick={() => setPreview(null)}>×</button><img className="gallery-lightbox-image" src={String(preview.image_url)} alt={String(preview.title || '')} /><div className="gallery-lightbox-caption">{String(preview.title || '')}</div></div></div>}
  </div>

  if (!rows.length) return <div className={`rounded-2xl bg-white/80 p-6 text-slate-600 shadow-sm ${type === 'events' ? 'cards-grid' : type === 'news' ? 'news-grid' : 'announcement-list'}`}><p>No {type === 'events' ? 'upcoming events' : type} available right now.</p></div>
  if (type === 'news') return <div className="news-grid">{rows.map(row => <article className="news-item" key={row.id}>
    <div className="news-image">{row.image_url ? <img className="img-placeholder" src={String(row.image_url)} alt={String(row.title || '')} /> : <i className="fas fa-newspaper" />}</div>
    <div className="news-content"><div className="news-date">{String(row.posted_date || '')}</div><h3>{String(row.title || '')}</h3><p>{String(row.content || '')}</p></div>
  </article>)}</div>
  return <div className={type === 'events' ? 'cards-grid' : 'announcement-list'}>{rows.map(row => <article className="card" key={row.id}>
    {'image_url' in row && row.image_url ? <img className="dynamic-card-image" src={String(row.image_url)} alt={String(row.title || '')} /> : null}
    <h3>{String(row.title || '')}</h3><p>{String(row.content || row.description || '')}</p>
    {'posted_date' in row ? <p>{String(row.posted_date || '')}</p> : null}
    {'event_date' in row ? <p><strong>Date:</strong> {String(row.event_date)} <strong>Time:</strong> {String(row.event_time || 'N/A')} <strong>Location:</strong> {String(row.location || 'School premises')}</p> : null}
  </article>)}</div>
}

export function ContactForm({ kind }: { kind: 'contact' | 'application' }) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      const payload = kind === 'contact'
        ? { name: form.get('name'), email: form.get('email'), phone: form.get('phone'), subject: form.get('subject'), message: form.get('message') }
        : { student_name: form.get('studentName'), dob: form.get('dateOfBirth'), gender: form.get('gender'), class_applying: form.get('classApplying'), parent_name: form.get('parentName'), parent_phone: form.get('parentPhone'), parent_email: form.get('parentEmail'), address: form.get('address'), previous_school: form.get('previousSchool') }
      const response = await fetch(kind === 'contact' ? '/api/contact' : '/api/applications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) { setStatus(result.message || 'Could not submit this form.'); return }
      setStatus(result.message)
      formElement.reset()
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not submit this form.') }
    finally { setBusy(false) }
  }

  return <form className="form space-y-4" onSubmit={submit}>
    {kind === 'contact' ? <>
      <div className="form-group"><label htmlFor="contact-name">Full Name *</label><input id="contact-name" name="name" required type="text" /></div>
      <div className="form-group"><label htmlFor="contact-email">Email Address *</label><input id="contact-email" name="email" required type="email" /></div>
      <div className="form-group"><label htmlFor="contact-phone">Phone Number</label><input id="contact-phone" name="phone" type="tel" /></div>
      <div className="form-group"><label htmlFor="contact-subject">Subject *</label><select id="contact-subject" name="subject" required><option value="">Select Subject</option><option value="admission">Admission Inquiry</option><option value="academic">Academic Information</option><option value="general">General Inquiry</option><option value="complaint">Complaint/Feedback</option></select></div>
      <div className="form-group"><label htmlFor="contact-message">Message *</label><textarea id="contact-message" name="message" required rows={5} /></div>
      <button className="btn btn-primary transition hover:-translate-y-0.5" disabled={busy}>{busy ? 'Sending…' : 'Send Message'}</button>
    </> : <>
      <div className="form-group"><label htmlFor="student-name">Student name *</label><input id="student-name" name="studentName" required /></div>
      <div className="form-group"><label htmlFor="student-dob">Date of birth *</label><input id="student-dob" name="dateOfBirth" type="date" required /></div>
      <div className="form-group"><label htmlFor="student-gender">Gender *</label><select id="student-gender" name="gender" required><option value="">Select</option><option>Female</option><option>Male</option></select></div>
      <div className="form-group"><label htmlFor="student-class">Class applying for *</label><input id="student-class" name="classApplying" required /></div>
      <div className="form-group"><label htmlFor="parent-name">Parent or guardian name *</label><input id="parent-name" name="parentName" required /></div>
      <div className="form-group"><label htmlFor="parent-phone">Parent or guardian phone *</label><input id="parent-phone" name="parentPhone" required /></div>
      <div className="form-group"><label htmlFor="parent-email">Parent or guardian email</label><input id="parent-email" name="parentEmail" type="email" /></div>
      <div className="form-group"><label htmlFor="home-address">Address *</label><textarea id="home-address" name="address" required /></div>
      <div className="form-group"><label htmlFor="previous-school">Previous school</label><input id="previous-school" name="previousSchool" /></div>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit Application'}</button>
    </>}
    <p role="status" aria-live="polite" className="text-sm text-slate-600">{status}</p>
  </form>
}
