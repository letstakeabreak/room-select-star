import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { supabase, hasBackend } from './supabase'
import { COLORS, COLOR_HEX, COLOR_KO, POLICIES, sqlLine, type Color, type Policy } from './policies'

function useHash() {
  const [h, setH] = useState(window.location.hash)
  useEffect(() => {
    const f = () => setH(window.location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

const SIM_COLORS: Color[] = Array.from({ length: 40 }, (_, i) => COLORS[(i * 7 + (i >> 2)) % 4])

function Dots({ items }: { items: { color: Color; lit: boolean }[] }) {
  return (
    <div className="dots">
      {items.map((d, i) => (
        <span key={i} className={d.lit ? 'dot lit' : 'dot'} style={{ ['--c' as string]: COLOR_HEX[d.color] }} />
      ))}
    </div>
  )
}

function Landing() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % POLICIES.length), 2600)
    return () => clearInterval(t)
  }, [])
  const p = POLICIES[i]
  const items = useMemo(() => SIM_COLORS.map((c) => ({ color: c, lit: p.test(c) })), [p])
  return (
    <main className="wrap">
      <h1 className="headline">규칙 한 줄을 바꾸면,<br />이 방의 휴대폰이 켜졌다 꺼져요</h1>
      <p className="sub">점 하나가 이 방에 있는 휴대폰 한 대예요. 밝은 점은 이 규칙을 통과해서 자기 정보를 볼 수 있는 휴대폰이고, 어두운 점은 가려진 휴대폰이에요.</p>
      <p className="rule">지금 규칙: <b>{p.label}</b></p>
      <Dots items={items} />
      <p className="count" aria-live="polite">{items.filter((d) => d.lit).length} / {items.length}대가 켜져 있어요</p>
      <code className="sql">{sqlLine(p.using)}</code>
      <p className="note">위 한 줄이 Supabase의 RLS(행 단위 보안) 정책이에요. 이 줄만 바꾸면 앱 코드는 그대로인데 누가 무엇을 볼 수 있는지가 바뀌어요.</p>
      <a className="btn" href="#/join" aria-label="휴대폰으로 이 방에 들어가기">내 휴대폰도 이 방에 넣어 보기</a>
      <p className="note">위 점은 연출용 모의 데이터예요. 직접 들어오면 진짜 한 줄이 되고, 무대에서 규칙을 바꿀 때 내 휴대폰이 켜졌다 꺼져요.</p>
    </main>
  )
}

function Join() {
  const [color, setColor] = useState<Color | null>(null)
  const [lit, setLit] = useState<boolean | null>(null)
  const [policy, setPolicy] = useState<Policy>(POLICIES[0])
  const [err, setErr] = useState('')

  const refresh = async () => {
    const { data: rs } = await supabase.from('room_state').select('policy').eq('id', 1).single()
    if (rs) setPolicy(POLICIES.find((p) => p.name === rs.policy) ?? POLICIES[0])
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) return
    const { data } = await supabase.from('people').select('id').eq('id', u.user.id)
    const next = Boolean(data && data.length)
    setLit((prev) => {
      if (prev !== null && prev !== next && 'vibrate' in navigator) navigator.vibrate(next ? [60] : [30, 40, 30])
      return next
    })
  }

  const join = async (c: Color) => {
    setErr('')
    try {
      const { data: s } = await supabase.auth.getSession()
      if (!s.session) {
        const { error } = await supabase.auth.signInAnonymously()
        if (error) throw error
      }
      const { error: e2 } = await supabase.rpc('join_room', { p_color: c })
      if (e2) throw e2
      setColor(c)
      await refresh()
    } catch (e) {
      setErr(String((e as Error).message ?? e))
    }
  }

  useEffect(() => {
    if (!color) return
    const ch = supabase.channel('room_state').on('postgres_changes', { event: '*', schema: 'public', table: 'room_state' }, refresh).subscribe()
    const t = setInterval(refresh, 3000)
    return () => { supabase.removeChannel(ch); clearInterval(t) }
  }, [color])

  if (!color) {
    return (
      <main className="wrap">
        <h1 className="title">당신의 색을 고르세요</h1>
        <p className="sub">고르면 이 방의 한 줄이 됩니다.</p>
        <div className="picker">
          {COLORS.map((c) => (
            <button key={c} className="swatch" style={{ background: COLOR_HEX[c], color: c === 'white' ? '#111' : '#fff' }} onClick={() => join(c)}>{COLOR_KO[c]}</button>
          ))}
        </div>
        {err && <p className="err">{err}</p>}
      </main>
    )
  }
  return (
    <main className={lit ? 'phone lit' : 'phone'} style={{ ['--c' as string]: COLOR_HEX[color] }}>
      <p className="sqlsmall">{sqlLine(policy.using)}</p>
      <h1>{lit ? '내 줄이 보입니다' : '내 줄이 가려졌습니다'}</h1>
      <p>색: {COLOR_KO[color]} · 현재 규칙: {policy.label}</p>
    </main>
  )
}

function Stage() {
  const pass = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('pass') ?? ''
  const [rows, setRows] = useState<{ color: Color; lit: boolean }[]>([])
  const [policy, setPolicy] = useState<Policy>(POLICIES[0])
  const [err, setErr] = useState('')
  const [qr, setQr] = useState('')
  useEffect(() => {
    QRCode.toDataURL(window.location.origin + '/#/join', { margin: 1, width: 180 }).then(setQr)
  }, [])

  const refresh = async () => {
    const { data } = await supabase.rpc('room_status')
    if (data) setRows(data as { color: Color; lit: boolean }[])
    const { data: rs } = await supabase.from('room_state').select('policy').eq('id', 1).single()
    if (rs) setPolicy(POLICIES.find((p) => p.name === rs.policy) ?? POLICIES[0])
  }
  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 1000)
    return () => clearInterval(t)
  }, [])

  const apply = async (name: string) => {
    setErr('')
    const { error } = await supabase.rpc('apply_policy', { p_name: name, p_pass: pass })
    if (error) setErr(error.message)
    refresh()
  }

  return (
    <main className="wrap stage">
      <code className="sql big">{sqlLine(policy.using)}</code>
      <Dots items={rows} />
      <p className="count big">접속 {rows.length}대, 켜짐 {rows.filter((r) => r.lit).length}대</p>
      <div className="buttons">
        {POLICIES.map((p) => (
          <button key={p.name} className={p.name === policy.name ? 'pbtn on' : 'pbtn'} onClick={() => apply(p.name)}>{p.label}</button>
        ))}
      </div>
      {qr && <div className="qrbox"><img src={qr} alt="join QR" /><p>휴대폰으로 스캔해서 이 방에 들어오세요</p></div>}
      {err && <p className="err">{err}</p>}
    </main>
  )
}

export default function App() {
  const h = useHash()
  if (!hasBackend && !h.startsWith('#/stage')) return <Landing />
  if (h.startsWith('#/stage')) return <Stage />
  if (h.startsWith('#/join')) return <Join />
  return <Landing />
}
