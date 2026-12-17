'use client'

import { useEffect, type ReactNode } from 'react'

export default function SiteChrome({ name, children }: { name: string; children: ReactNode }) {
  useEffect(() => {
    const savedTheme = localStorage.getItem('lcn-theme') || 'light'
    document.body.classList.toggle('dark-theme', savedTheme === 'dark')
    document.querySelectorAll<HTMLElement>('[data-page]').forEach(link => {
      const href = link.getAttribute('href') || '/'
      const route = new URL(href, location.href).pathname.replace(/\/$/, '')
      link.classList.toggle('active-nav', route === location.pathname.replace(/\/$/, ''))
    })
    const onClick = (event: Event) => {
      const target = event.target as HTMLElement
      if (target.closest('.theme-toggle')) {
        const dark = !document.body.classList.contains('dark-theme')
        document.body.classList.toggle('dark-theme', dark)
        localStorage.setItem('lcn-theme', dark ? 'dark' : 'light')
      }
      if (target.closest('.mobile-menu-toggle')) document.querySelector('.mobile-nav')?.classList.toggle('active')
      if (target.closest('.mobile-dropdown-toggle')) target.closest('.mobile-dropdown')?.classList.toggle('active')
      else if (target.closest('.mobile-nav a')) document.querySelector('.mobile-nav')?.classList.remove('active')
    }
    const sections = [...document.querySelectorAll<HTMLElement>('.content-section')]
    const onHash = () => {
      if (!sections.length) return
      const target = location.hash.slice(1)
      sections.forEach(section => section.classList.toggle('active', section.id === target))
      if (!target) sections[0].classList.add('active')
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHash)
    onHash()
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('hashchange', onHash) }
  }, [name])

  return <div className="min-h-screen font-sans antialiased">{children}</div>
}
