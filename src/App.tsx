import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { supabase, hasBackend } from './supabase'
import { COLORS, COLOR_HEX, POLICIES, sqlLine, type Color, type Policy } from './policies'
import { LANGS, useLang, type Lang } from './i18n'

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

function LangSwitch({ lang, setLang, label }: { lang: string; setLang: (l: Lang) => void; label: string }) {
  return (
    <div className="lang" role="group" aria-label={label}>
      {LANGS.map((l) => (
        <button key={l.id} lang={l.id} className={l.id === lang ? 'lbtn on' : 'lbtn'} aria-pressed={l.id === lang} aria-label={l.name} title={l.name} onClick={() => setLang(l.id)}>{l.label}</button>
      ))}
    </div>
  )
}

function Dots({ items, label }: { items: { color: Color; lit: boolean }[]; label: string }) {
  return (
    <div className="dots" role="img" aria-label={label}>
      {items.map((d, i) => (
        <span key={i} className={d.lit ? 'dot lit' : 'dot'} style={{ ['--c' as string]: COLOR_HEX[d.color] }} />
      ))}
    </div>
  )
}

const VOTE_URL = 'https://supabase.com/builderday/city/seoul'

function VoteCta({ t }: { t: (k: string) => string }) {
  return (
    <div className="vote">
      <a className="btn vote-btn" href={VOTE_URL} target="_blank" rel="noopener noreferrer">{t('vote')}</a>
      <p className="vote-help">{t('voteHelp')}</p>
    </div>
  )
}

function ShareButton({ t }: { t: (k: string) => string }) {
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const tm = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(tm)
  }, [toast])
  const share = async () => {
    const url = window.location.href
    const text = t('shareText')
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text, url }) } catch { /* cancelled */ }
      return
    }
    let ok = false
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      ok = true
    } catch {
      const ta = document.createElement('textarea')
      ta.value = `${text} ${url}`
      document.body.appendChild(ta)
      try {
        ta.select()
        ok = document.execCommand('copy')
      } catch { /* copy unsupported */ } finally {
        ta.remove()
      }
    }
    if (ok) setToast(t('copied'))
  }
  return (
    <>
      <button type="button" className="btn share" onClick={share}>{t('share')}</button>
      <div className={toast ? 'toast show' : 'toast'} role="status" aria-live="polite">{toast}</div>
    </>
  )
}

function Landing() {
  const { lang, setLang, t } = useLang()
  const [i, setI] = useState(0)
  useEffect(() => {
    const tm = setInterval(() => setI((x) => (x + 1) % POLICIES.length), 2600)
    return () => clearInterval(tm)
  }, [])
  const p = POLICIES[i]
  const items = useMemo(() => SIM_COLORS.map((c) => ({ color: c, lit: p.test(c) })), [p])
  return (
    <main className="wrap">
      <LangSwitch lang={lang} setLang={setLang} label={t('language')} />
      <h1 className="headline">{t('headline').split('\n').map((l, k) => <span key={k}>{l}<br /></span>)}</h1>
      <p className="sub">{t('sub')}</p>
      <p className="rule">{t('rule')}: <b>{t(p.label)}</b></p>
      <Dots items={items} label={t('count', { n: items.filter((d) => d.lit).length, m: items.length })} />
      <p className="count" aria-live="polite">{t('count', { n: items.filter((d) => d.lit).length, m: items.length })}</p>
      <code className="sql" dir="ltr">{sqlLine(p.using)}</code>
      <p className="note">{t('sqlnote')}</p>
      <VoteCta t={t} />
      <a className="btn secondary" href="#/join">{t('join')}</a>
      <ShareButton t={t} />
      <p className="note">{t('mock')}</p>
      <section className="tutorial">
        <h2>{t('tutTitle')}</h2>
        <ol>
          <li>{t('tut1')}</li>
          <li>{t('tut2')}</li>
          <li>{t('tut3')}</li>
        </ol>
      </section>
    </main>
  )
}

function Join() {
  const { lang, setLang, t } = useLang()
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
    // Realtime Presence: this phone announces itself to the stage. Broadcast: the stage tells phones to refresh at once.
    const live = supabase.channel('room-live', { config: { broadcast: { self: false } } })
    live.on('broadcast', { event: 'policy' }, refresh).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await live.track({ color, at: Date.now() })
    })
    const t = setInterval(refresh, 3000)
    return () => { supabase.removeChannel(ch); supabase.removeChannel(live); clearInterval(t) }
  }, [color])

  if (!color) {
    return (
      <main className="wrap">
        <LangSwitch lang={lang} setLang={setLang} label={t('language')} />
        <h1 className="title">{t('pickTitle')}</h1>
        <p className="sub">{t('pickSub')}</p>
        <div className="picker">
          {COLORS.map((c) => (
            <button key={c} className="swatch" style={{ background: COLOR_HEX[c], color: c === 'white' ? '#111' : '#fff' }} aria-label={t(c)} onClick={() => join(c)}>{t(c)}</button>
          ))}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
      </main>
    )
  }
  return (
    <main className={lit ? 'phone lit' : lit === null ? 'phone checking' : 'phone'} style={{ ['--c' as string]: COLOR_HEX[color], ['--on' as string]: color === 'black' ? '#fff' : '#0b0d10' }}>
      <p className="sqlsmall">{sqlLine(policy.using)}</p>
      <span className="lamp" aria-hidden="true" />
      <div role="status" aria-live="polite"><h1>{lit === null ? t('checking') : lit ? t('seen') : t('hidden')}</h1></div>
      <p>{t('colorLine', { c: t(color), p: t(policy.label) })}</p>
      <VoteCta t={t} />
    </main>
  )
}

function Stage() {
  const { lang, setLang, t } = useLang()
  const pass = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('pass') ?? ''
  const [rows, setRows] = useState<{ color: Color; lit: boolean }[]>([])
  const [policy, setPolicy] = useState<Policy>(POLICIES[0])
  const [err, setErr] = useState('')
  const [qr, setQr] = useState('')
  useEffect(() => {
    QRCode.toDataURL(window.location.origin + '/#/join', { margin: 1, width: 480 }).then(setQr)
  }, [])

  const refresh = async () => {
    const { data } = await supabase.rpc('room_status')
    if (data) setRows(data as { color: Color; lit: boolean }[])
    const { data: rs } = await supabase.from('room_state').select('policy').eq('id', 1).single()
    if (rs) setPolicy(POLICIES.find((p) => p.name === rs.policy) ?? POLICIES[0])
  }
  const [livePhones, setLivePhones] = useState(0)
  const [liveCh] = useState(() => supabase.channel('room-live', { config: { broadcast: { self: false } } }))
  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 2000)
    const dbCh = supabase.channel('stage_room_state').on('postgres_changes', { event: '*', schema: 'public', table: 'room_state' }, refresh).subscribe()
    liveCh.on('presence', { event: 'sync' }, () => setLivePhones(Object.keys(liveCh.presenceState()).length)).subscribe()
    return () => { clearInterval(t); supabase.removeChannel(dbCh); supabase.removeChannel(liveCh) }
  }, [])

  const apply = async (name: string) => {
    setErr('')
    const { error } = await supabase.rpc('apply_policy', { p_name: name, p_pass: pass })
    if (error) setErr(error.message)
    else liveCh.send({ type: 'broadcast', event: 'policy', payload: { name } })
    refresh()
  }

  return (
    <main className="wrap stage">
      <LangSwitch lang={lang} setLang={setLang} label={t('language')} />
      <code className="sql big" dir="ltr" aria-live="polite">{sqlLine(policy.using)}</code>
      <Dots items={rows} label={t('conn', { m: rows.length, n: rows.filter((r) => r.lit).length })} />
      <p className="count big" aria-live="polite">{t('conn', { m: rows.length, n: rows.filter((r) => r.lit).length })}</p>
      <p className="count">{t('live', { n: livePhones })}</p>
      <div className="buttons" role="group" aria-label={t('rule')}>
        {POLICIES.map((p) => (
          <button key={p.name} className={p.name === policy.name ? 'pbtn on' : 'pbtn'} aria-pressed={p.name === policy.name} onClick={() => apply(p.name)}>{t(p.label)}</button>
        ))}
      </div>
      {qr && <div className="qrbox"><img src={qr} alt={t('scan')} /><p aria-hidden="true">{t('scan')}</p></div>}
      {err && <p className="err" role="alert">{err}</p>}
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
