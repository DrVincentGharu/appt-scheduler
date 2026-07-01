'use client'
import { useState, use } from 'react'

type Step = 'identify' | 'form' | 'done'

const TIMES = [
  '01:00','02:00','03:00','04:00','05:00','06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00','23:00','00:00'
]

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  })
}

export default function BookPage({ params }: { params: Promise<{ personId: string }> }) {
  const { personId } = use(params)
  const [step, setStep] = useState<Step>('identify')
  const [nickname, setNickname] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  const s = {
    background: '#1a0a0f', minHeight: '100vh', color: '#f9f0f4',
    fontFamily: 'system-ui, sans-serif', display: 'flex',
    alignItems: 'center', justifyContent: 'center', padding: '1rem'
  }
  const card = {
    background: '#2a0f1a', border: '0.5px solid #c2185b',
    borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 380
  }
  const inp = {
    width: '100%', background: '#1a0a0f', border: '0.5px solid #5a1a2a',
    borderRadius: 8, padding: '10px 14px', color: '#f9f0f4',
    fontSize: 15, outline: 'none', marginBottom: 12, fontFamily: 'system-ui, sans-serif'
  }
  const label = { display: 'block', fontSize: 13, color: '#f48fb1', marginBottom: 6, marginTop: 12 }

  async function submit() {
    if (!date || !time) { setError('Pick a date and time first 👆'); return }
    setError('')
    setLoading(true)
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ person_id: personId, nickname, date, time, note }),
    })
    setLoading(false)
    if (res.ok) setStep('done')
    else { const d = await res.json(); setError(d.error || 'Something went wrong') }
  }

  if (step === 'done') return (
    <div style={s}>
      <div style={{ ...card, textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>💋</div>
        <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 6 }}>Request sent! 😈</h2>
        <p style={{ fontSize: 14, color: '#f48fb1', marginBottom: 4 }}>{formatDate(date)} at {time}</p>
        <p style={{ fontSize: 13, color: '#c48090', marginBottom: '1.5rem' }}>You'll hear back soon 🍑</p>
        <button onClick={() => { setStep('identify'); setNickname(''); setDate(''); setTime(''); setNote('') }}
          style={{ fontSize: 13, color: '#f48fb1', background: 'transparent', border: '0.5px solid #c2185b', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' }}>
          Make another request
        </button>
      </div>
    </div>
  )

  if (step === 'form') return (
    <div style={{ ...s, alignItems: 'flex-start', paddingTop: '2rem' }}>
      <div style={{ ...card, maxWidth: 420 }}>
        <button onClick={() => setStep('identify')}
          style={{ fontSize: 13, color: '#c48090', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '1.25rem', padding: 0 }}>
          ← Back
        </button>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🍆</div>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Hi {nickname} 💋</h1>
        <p style={{ fontSize: 14, color: '#c48090', marginBottom: '1.25rem' }}>Pick your slot 😈</p>

        <div>
          <label style={label}>📅 Date</label>
          <input type="date" value={date} min={today} onChange={e => setDate(e.target.value)} style={inp} />
          <label style={label}>🕐 Time</label>
          <select value={time} onChange={e => setTime(e.target.value)}
            style={{ ...inp, appearance: 'none' as const }}>
            <option value="">Select a time...</option>
            {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <label style={label}>💬 Note <span style={{ color: '#c48090', fontWeight: 400 }}>(optional)</span></label>
          <textarea value={note} onChange={e => setNote(e.target.value)}
            placeholder="Something spicy to say? 😏" rows={3}
            style={{ ...inp, resize: 'vertical' as const, minHeight: 80 }} />
          {error && <p style={{ color: '#ef5350', fontSize: 13, marginBottom: 8 }}>{error}</p>}
          <button onClick={submit} disabled={loading}
            style={{ width: '100%', background: '#c2185b', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontSize: 15, fontWeight: 500, cursor: 'pointer', opacity: loading ? 0.6 : 1, marginTop: 4 }}>
            {loading ? 'Sending...' : 'Send request 🍑'}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={s}>
      <div style={{ ...card, textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>😈</div>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Book an appointment</h1>
        <p style={{ fontSize: 14, color: '#c48090', marginBottom: '1.5rem' }}>Enter your nickname to get started 💋</p>
        <input type="text" value={nickname} onChange={e => setNickname(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && nickname.trim() && setStep('form')}
          placeholder="Your nickname" style={{ ...inp, textAlign: 'center' }} />
        <button onClick={() => nickname.trim() && setStep('form')} disabled={!nickname.trim()}
          style={{ width: '100%', background: '#c2185b', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontSize: 15, fontWeight: 500, cursor: 'pointer', opacity: nickname.trim() ? 1 : 0.5 }}>
          Let's go 🍆
        </button>
      </div>
    </div>
  )
}
