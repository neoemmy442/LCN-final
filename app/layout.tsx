import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'London College Nansana',
  description: 'London College Nansana — learning, leadership, and community.',
  icons: { icon: '/images/logo.png' },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" /></head><body className="m-0 min-h-screen font-sans antialiased">{children}</body></html>
}
