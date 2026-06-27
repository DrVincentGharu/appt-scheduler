import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient, getPublicClient } from '@/lib/supabase'
import { sendTelegramMessage } from '@/lib/telegram'

function isAdmin(req: NextRequest) {
  return req.headers.get('x-admin-token') === process.env.ADMIN_PASSWORD
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const db = getServiceClient()
  const { data, error } = await db
    .from('appointments')
    .select('*, people(name)')
    .order('date', { ascending: true })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const { person_id, nickname, date, time, note } = await req.json()
  if (!person_id || !nickname || !date || !time) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  // Verify person exists
  const { data: person } = await getPublicClient().from('people').select('id, name').eq('id', person_id).single()
  if (!person) return NextResponse.json({ error: 'Invalid booking link' }, { status: 404 })

  const db = getServiceClient()
  const { data, error } = await db
    .from('appointments')
    .insert({ person_id, nickname, date, time, note })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Send Telegram notification
  const dateFormatted = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })
  const msg = [
    `🔔 <b>New Appointment Request!</b>`,
    ``,
    `👤 <b>From:</b> ${nickname}`,
    `📅 <b>Date:</b> ${dateFormatted}`,
    `🕐 <b>Time:</b> ${time}`,
    note ? `💬 <b>Note:</b> ${note}` : null,
    ``,
    `Open your dashboard to confirm or decline.`,
  ].filter(Boolean).join('\n')

  await sendTelegramMessage(msg)

  return NextResponse.json(data)
}
