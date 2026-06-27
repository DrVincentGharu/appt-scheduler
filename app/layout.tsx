import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Appointment Scheduler',
  description: 'Book your appointment',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
