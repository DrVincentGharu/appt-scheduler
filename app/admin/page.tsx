'use client'
import { useState, useEffect, useCallback } from 'react'

type Person = { id: string; name: string; created_at: string }
type Appointment = {
  id: string; person_id: string; nickname: string; date: string;
  time: string; note: string; status: 'pending' | 'confirmed' | 'declined';
  created_at: string; people?: { name: string }
}

const EMOJIS = ['😈','🍑','💋','🍆']
const AVATAR_COLORS = [
  { bg: '#3d0a1e', text: '#f48fb1' },
  { bg: '#2a0a3d', text: '#ce93d8' },
  { bg: '#3d1a00', text: '#ffcc80' },
  { bg: '#0a2a3d', text: '#80cbc4' },
  { bg: '#0a3d1a', text: '#a5d6a7' },
  { bg: '#3d2a00', text: '#ffe082' },
]

function initials(name: string) {
  return name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)
}
function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
function personEmoji(i: number) { return EMOJIS[i % EMOJIS.length] }

export default function AdminPage() {
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [tab, setTab] = useState<'requests' | 'people' | 'links'>('requests')
  const [people, setPeople] = useState<Person[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    'x-admin-token': token,
  }), [token])

  const fetchData = useCallback(async () => {
    const [p, a] = await Promise.all([
      fetch('/api/people', { headers: headers() }).then(r => r.json()),
      fetch('/api/appointments', { headers: headers() }).then(r => r.json()),
    ])
    if (Array.isArray(p)) setPeople(p)
    if (Array.isArray(a)) setAppointments(a)
  }, [headers])

  useEffect(() => {
    const saved = localStorage.getItem('admin_token')
    if (saved) setToken(saved)
  }, [])

  useEffect(() => {
    if (token) fetchData()
  }, [token, fetchData])

  async function login() {
    setLoginError('')
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    if (res.ok) { localStorage.setItem('admin_token', password); setToken(password) }
    else setLoginError('Wrong password')
  }

  async function addPerson() {
    if (!newName.trim()) return
    setLoading(true)
    await fetch('/api/people', { method: 'POST', headers: headers(), body: JSON.stringify({ name: newName.trim() }) })
    setNewName('')
    await fetchData()
    setLoading(false)
  }

  async function removePerson(id: string) {
    await fetch('/api/people', { method: 'DELETE', headers: headers(), body: JSON.stringify({ id }) })
    await fetchData()
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/appointments/${id}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ status }) })
    await fetchData()
  }

  function copyLink(personId: string) {
    const url = `${window.location.origin}/book/${personId}`
    navigator.clipboard.writeText(url)
    setCopied(personId)
    setTimeout(() => setCopied(null), 2000)
  }

  const s = { background: '#1a0a0f', minHeight: '100vh', color: '#f9f0f4', fontFamily: 'system-ui, sans-serif' }

  if (!token) return (
    <div style={{ ...s, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#2a0f1a', border: '0.5px solid #c2185b', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 360, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>😈</div>
        <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4, color: '#f9f0f4' }}>Hot Scheduler</h1>
        <p style={{ fontSize: 13, color: '#c48090', marginBottom: '1.5rem' }}>Admin access only 🔒</p>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && login()} placeholder="Password"
          style={{ width: '100%', background: '#1a0a0f', border: '0.5px solid #c2185b', borderRadius: 8, padding: '10px 14px', color: '#f9f0f4', fontSize: 15, marginBottom: 12, outline: 'none' }} />
        {loginError && <p style={{ color: '#f48fb1', fontSize: 13, marginBottom: 8 }}>{loginError}</p>}
        <button onClick={login} style={{ width: '100%', background: '#c2185b', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
          Enter 💋
        </button>
      </div>
    </div>
  )

  const pending = appointments.filter(a => a.status === 'pending')
  const confirmed = appointments.filter(a => a.status === 'confirmed')
  const filtered = statusFilter === 'all' ? appointments : appointments.filter(a => a.status === statusFilter)

  const card = { background: '#2a0f1a', border: '0.5px solid #5a1a2a', borderRadius: 12, padding: '1rem 1.25rem' }
  const input = { background: '#1a0a0f', border: '0.5px solid #5a1a2a', borderRadius: 8, padding: '9px 13px', color: '#f9f0f4', fontSize: 14, outline: 'none', width: '100%' }

  return (
    <div style={s}>
      <div style={{ maxWidth: 540, margin: '0 auto', padding: '1rem 1rem 3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingTop: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 22 }}>😈</span>
              <span style={{ fontSize: 18, fontWeight: 500 }}>Hot Scheduler</span>
            </div>
            <div style={{ fontSize: 12, color: '#c48090', marginTop: 2 }}>Your 🍆 appointment dashboard</div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 18 }}>💋</span><span style={{ fontSize: 18 }}>🍑</span>
            <button onClick={() => { localStorage.removeItem('admin_token'); setToken('') }}
              style={{ marginLeft: 8, fontSize: 12, color: '#c48090', background: 'none', border: 'none', cursor: 'pointer' }}>out</button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: '1.25rem' }}>
          {[
            { label: '🔥 Pending', val: pending.length, color: '#f57f17' },
            { label: '✅ Confirmed', val: confirmed.length, color: '#4caf50' },
            { label: '😈 People', val: people.length, color: '#f48fb1' },
          ].map(s2 => (
            <div key={s2.label} style={{ background: '#2a0f1a', border: '0.5px solid #5a1a2a', borderRadius: 10, padding: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#c48090' }}>{s2.label}</div>
              <div style={{ fontSize: 24, fontWeight: 500, color: s2.color, marginTop: 2 }}>{s2.val}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: '#0f0509', borderRadius: 12, padding: 4, marginBottom: '1.25rem' }}>
          {([['requests', `💋 Requests${pending.length ? ` (${pending.length})` : ''}`], ['people', '🍑 People'], ['links', '🍆 Links']] as [string,string][]).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t as typeof tab)}
              style={{ flex: 1, padding: '7px 4px', fontSize: 13, borderRadius: 8, border: tab === t ? '0.5px solid #5a1a2a' : 'none',
                background: tab === t ? '#2a0f1a' : 'transparent', color: tab === t ? '#f9f0f4' : '#c48090', cursor: 'pointer', fontWeight: 500 }}>
              {label}
            </button>
          ))}
        </div>

        {/* Requests */}
        {tab === 'requests' && <>
          <div style={{ display: 'flex', gap: 6, marginBottom: '1rem', flexWrap: 'wrap' as const }}>
            {['all','pending','confirmed','declined'].map(f => (
              <button key={f} onClick={() => setStatusFilter(f)}
                style={{ fontSize: 12, padding: '4px 12px', borderRadius: 20, cursor: 'pointer', fontWeight: 500,
                  background: statusFilter === f ? '#c2185b' : 'transparent',
                  border: `0.5px solid ${statusFilter === f ? '#c2185b' : '#5a1a2a'}`,
                  color: statusFilter === f ? '#fff' : '#c48090' }}>
                {f}
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#c48090' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🍑</div>
              <div style={{ fontSize: 14 }}>No requests yet — share your links!</div>
            </div>
          )}
          {filtered.map((appt, i) => {
            const pi = people.findIndex(p => p.id === appt.person_id)
            const col = AVATAR_COLORS[(pi >= 0 ? pi : i) % AVATAR_COLORS.length]
            return (
              <div key={appt.id} style={{ ...card, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: col.bg, color: col.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 500, flexShrink: 0 }}>
                      {initials(appt.nickname)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{appt.nickname} {EMOJIS[i % EMOJIS.length]}</div>
                      <div style={{ fontSize: 13, color: '#c48090' }}>📅 {formatDate(appt.date)} · 🕐 {appt.time}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 6, fontWeight: 500,
                    background: appt.status === 'pending' ? '#2a1a00' : appt.status === 'confirmed' ? '#0a2a0a' : '#2a0a0a',
                    color: appt.status === 'pending' ? '#ffb300' : appt.status === 'confirmed' ? '#66bb6a' : '#ef5350' }}>
                    {appt.status === 'pending' ? '🔥' : appt.status === 'confirmed' ? '✅' : '❌'} {appt.status}
                  </span>
                </div>
                {appt.note && (
                  <div style={{ fontSize: 13, color: '#c48090', background: '#1a0a0f', borderRadius: 6, padding: '8px 10px', marginBottom: 10, borderLeft: '3px solid #c2185b' }}>
                    "{appt.note}"
                  </div>
                )}
                {appt.status === 'pending' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => updateStatus(appt.id, 'confirmed')}
                      style={{ flex: 1, background: 'transparent', border: '0.5px solid #4caf50', color: '#66bb6a', borderRadius: 6, padding: '6px', fontSize: 13, cursor: 'pointer' }}>
                      ✓ Confirm it 😈
                    </button>
                    <button onClick={() => updateStatus(appt.id, 'declined')}
                      style={{ flex: 1, background: 'transparent', border: '0.5px solid #f44336', color: '#ef5350', borderRadius: 6, padding: '6px', fontSize: 13, cursor: 'pointer' }}>
                      ✕ Not this time
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </>}

        {/* People */}
        {tab === 'people' && <>
          <div style={{ ...card, marginBottom: 12 }}>
            {people.length === 0 && <div style={{ textAlign: 'center', padding: '1.5rem', color: '#c48090', fontSize: 14 }}>🍑 Nobody added yet</div>}
            {people.map((p, i) => {
              const col = AVATAR_COLORS[i % AVATAR_COLORS.length]
              const reqs = appointments.filter(a => a.person_id === p.id).length
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < people.length - 1 ? '0.5px solid #3a1525' : 'none' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: col.bg, color: col.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 500, flexShrink: 0 }}>
                    {initials(p.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name} {personEmoji(i)}</div>
                    <div style={{ fontSize: 12, color: '#c48090' }}>{reqs} request{reqs !== 1 ? 's' : ''}</div>
                  </div>
                  <button onClick={() => removePerson(p.id)}
                    style={{ fontSize: 12, color: '#ef5350', border: '0.5px solid #5a1a1a', background: 'transparent', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>
                    Remove
                  </button>
                </div>
              )
            })}
          </div>
          <div style={{ ...card, border: '0.5px solid #c2185b' }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10, color: '#f48fb1' }}>🍑 Add someone new</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={newName} onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPerson()}
                placeholder="Name or nickname"
                style={{ ...input, flex: 1 }} />
              <button onClick={addPerson} disabled={loading}
                style={{ background: '#c2185b', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                Add 😈
              </button>
            </div>
          </div>
        </>}

        {/* Links */}
        {tab === 'links' && <>
          <p style={{ fontSize: 13, color: '#c48090', marginBottom: '1rem' }}>💋 Send each person their own private link.</p>
          {people.length === 0 && <div style={{ textAlign: 'center', padding: '3rem', color: '#c48090', fontSize: 14 }}>🍆 Add people first to generate links</div>}
          {people.map((p, i) => {
            const col = AVATAR_COLORS[i % AVATAR_COLORS.length]
            const url = typeof window !== 'undefined' ? `${window.location.origin}/book/${p.id}` : `/book/${p.id}`
            return (
              <div key={p.id} style={{ ...card, marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: col.bg, color: col.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500 }}>
                    {initials(p.name)}
                  </div>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>{p.name} {personEmoji(i)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#0f0509', borderRadius: 8, padding: '8px 12px' }}>
                  <span style={{ flex: 1, fontSize: 12, color: '#f48fb1', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</span>
                  <button onClick={() => copyLink(p.id)}
                    style={{ fontSize: 12, color: copied === p.id ? '#66bb6a' : '#c48090', border: '0.5px solid #5a1a2a', background: 'transparent', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', flexShrink: 0 }}>
                    {copied === p.id ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            )
          })}
        </>}
      </div>
    </div>
  )
}
