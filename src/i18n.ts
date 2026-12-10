import { useEffect, useState } from 'react'

export type Lang = 'ko' | 'en' | 'ja'
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'ko', label: '한국어' },
  { id: 'en', label: 'EN' },
  { id: 'ja', label: '日本語' },
]

type Dict = Record<string, string>
const ko: Dict = {
  headline: '규칙 한 줄을 바꾸면,\n이 방의 휴대폰이 켜졌다 꺼져요',
  sub: '점 하나가 이 방의 휴대폰 한 대예요. 밝으면 규칙을 통과한 폰, 어두우면 가려진 폰이에요.',
  rule: '지금 규칙',
  count: '{n} / {m}대가 켜져 있어요',
  sqlnote: '위 한 줄이 Supabase의 RLS(행 단위 보안) 정책이에요. 이 줄만 바꾸면 앱 코드는 그대로인데 누가 무엇을 볼 수 있는지가 바뀌어요.',
  join: '내 휴대폰도 이 방에 넣어 보기',
  mock: '위 점은 연출용 모의 데이터예요. 직접 들어오면 진짜 한 줄이 되고, 무대에서 규칙을 바꿀 때 내 휴대폰이 켜졌다 꺼져요.',
  tutTitle: '처음이세요? 3단계로 해 보세요',
  tut1: '아래 버튼으로 들어와서 색을 하나 고르세요. 그 순간 내 휴대폰이 이 방의 한 줄이 돼요.',
  tut2: '무대에서 규칙 버튼을 누르면 내 휴대폰 화면이 켜지거나 꺼져요. 켜지면 규칙이 나를 통과한 거예요.',
  tut3: '마음에 들면 Builder Day 페이지에서 Supabase 계정으로 로그인해서 투표해 주세요.',
  pickTitle: '당신의 색을 고르세요',
  pickSub: '고르면 이 방의 한 줄이 돼요.',
  seen: '내 줄이 보여요',
  hidden: '내 줄이 가려졌어요',
  colorLine: '색: {c} · 현재 규칙: {p}',
  conn: '접속 {m}대, 켜짐 {n}대',
  live: '지금 실시간으로 연결된 휴대폰 {n}대',
  scan: '휴대폰으로 스캔해서 이 방에 들어오세요',
  black: '검정', white: '하양', blue: '파랑', red: '빨강',
  all: '모두 보임', blk: '검정만', not_black: '검정만 빼고', blue_red: '파랑과 빨강', none: '아무도 안 보임',
}
const en: Dict = {
  headline: 'Change one rule,\nand the phones in this room light up or go dark',
  sub: 'Each dot is one phone in this room. Bright means it passes the rule. Dark means it is hidden.',
  rule: 'Current rule',
  count: '{n} / {m} phones are on',
  sqlnote: 'That single line is a Supabase RLS (row level security) policy. Change only this line and the app code stays the same, but who can see what changes.',
  join: 'Put my phone in this room',
  mock: 'The dots above are simulated for the demo. Join and you become a real row; when the rule changes on stage, your phone lights up or goes dark.',
  tutTitle: 'First time? Try it in 3 steps',
  tut1: 'Tap the button below and pick a color. Your phone becomes one row in this room.',
  tut2: 'When the rule changes on stage, your screen lights up or goes dark. Lit means the rule let you through.',
  tut3: 'If you like it, sign in with Supabase on the Builder Day page and vote.',
  pickTitle: 'Pick your color',
  pickSub: 'Once you pick, you become one row in this room.',
  seen: 'Your row is visible',
  hidden: 'Your row is hidden',
  colorLine: 'Color: {c} · Rule: {p}',
  conn: '{m} connected, {n} lit',
  live: '{n} phones connected live right now',
  scan: 'Scan with your phone to join this room',
  black: 'Black', white: 'White', blue: 'Blue', red: 'Red',
  all: 'Everyone', blk: 'Black only', not_black: 'Everyone but black', blue_red: 'Blue and red', none: 'Nobody',
}
const ja: Dict = {
  headline: 'ルールを1行変えると、\nこの部屋のスマホが点いたり消えたりします',
  sub: '点1つがこの部屋のスマホ1台です。明るい点はルールを通過、暗い点は隠された状態です。',
  rule: '今のルール',
  count: '{n} / {m}台が点灯中',
  sqlnote: '上の1行がSupabaseのRLS(行レベルセキュリティ)ポリシーです。この行だけを変えると、アプリのコードはそのままで誰が何を見られるかが変わります。',
  join: '自分のスマホもこの部屋に入れる',
  mock: '上の点は演出用の模擬データです。入室すると本物の1行になり、ステージでルールが変わると自分のスマホが点いたり消えたりします。',
  tutTitle: '初めての方へ、3ステップ',
  tut1: '下のボタンで入って色を1つ選びます。その瞬間、あなたのスマホがこの部屋の1行になります。',
  tut2: 'ステージでルールのボタンが押されると、画面が点いたり消えたりします。点灯はルールを通過した合図です。',
  tut3: '気に入ったらBuilder DayのページでSupabaseアカウントにログインして投票してください。',
  pickTitle: '色を選んでください',
  pickSub: '選ぶとこの部屋の1行になります。',
  seen: 'あなたの行が見えます',
  hidden: 'あなたの行は隠されました',
  colorLine: '色: {c} · ルール: {p}',
  conn: '接続 {m}台、点灯 {n}台',
  live: '今リアルタイムで接続中のスマホ {n}台',
  scan: 'スマホでスキャンして入室',
  black: '黒', white: '白', blue: '青', red: '赤',
  all: '全員', blk: '黒のみ', not_black: '黒以外', blue_red: '青と赤', none: '誰も見えない',
}
const DICTS: Record<Lang, Dict> = { ko, en, ja }

const detect = (): Lang => {
  try {
    const saved = localStorage.getItem('lang') as Lang | null
    if (saved && DICTS[saved]) return saved
  } catch { /* ignore */ }
  const n = (navigator.language || 'ko').toLowerCase()
  return n.startsWith('ja') ? 'ja' : n.startsWith('en') ? 'en' : 'ko'
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>(detect)
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const setLang = (l: Lang) => {
    setLangState(l)
    try { localStorage.setItem('lang', l) } catch { /* ignore */ }
  }
  const t = (key: string, vars: Record<string, string | number> = {}) => {
    let s = DICTS[lang][key] ?? DICTS.ko[key] ?? key
    for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v))
    return s
  }
  return { lang, setLang, t }
}
