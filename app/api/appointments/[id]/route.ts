import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { sendTelegramMessage } from '@/lib/telegram'

function isAdmin(req: NextRequest) {
  return req.headers.get('x-admin-token') === process.env.ADMIN_PASSWORD
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const { status } = await req.json()
  if (!['confirmed', 'declined'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const db = getServiceClient()
  const { data, error } = await db
    .from('appointments')
    .update({ status })
    .eq('id', id)
    .select('*, people(name)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Notify on confirmation
  if (status === 'confirmed') {
    const dateFormatted = new Date(data.date).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric'
    })
    await sendTelegramMessage(
      `✅ <b>Confirmed:</b> ${data.nickname} — ${dateFormatted} at ${data.time}`
    )
  }

  return NextResponse.json(data)
}
