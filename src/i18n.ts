import { useEffect, useState } from 'react'

export type Lang = 'ko' | 'en' | 'ja' | 'es' | 'zh' | 'fr'
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'ko', label: '한국어', name: '한국어' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'ja', label: '日本語', name: '日本語' },
  { id: 'es', label: 'ES', name: 'Español' },
  { id: 'zh', label: '中文', name: '简体中文' },
  { id: 'fr', label: 'FR', name: 'Français' },
]
const RTL_LANGS = ['ar', 'he', 'fa', 'ur']
export const dirOf = (lang: string): 'rtl' | 'ltr' => (RTL_LANGS.includes(lang.split('-')[0]) ? 'rtl' : 'ltr')

type Dict = Record<string, string>
const ko: Dict = {
  language: '언어',
  headline: '인스타 ‘친한 친구’처럼,\n규칙 하나가 누구 폰이 보일지 정해요',
  sub: '점 하나가 이 방의 휴대폰 한 대예요. 밝으면 규칙을 통과한 폰, 어두우면 가려진 폰이에요.',
  rule: '지금 규칙',
  count: '{n} / {m}대가 켜져 있어요',
  sqlnote: '위 한 줄이 Supabase의 RLS(행 단위 보안) 정책이에요. 이 줄만 바꾸면 앱 코드는 그대로인데 누가 무엇을 볼 수 있는지가 바뀌어요.',
  join: '내 휴대폰도 이 방에 넣어 보기',
  vote: '이 프로젝트에 투표하기',
  voteHelp: 'Supabase로 로그인한 뒤 SELECT * FROM room에서 Vote를 눌러 주세요',
  share: '공유하기',
  copied: '링크를 복사했어요',
  shareText: '내 정보를 누가 볼 수 있는지는 규칙 하나로 정해져요. 그 규칙이 바뀌면 누구 화면이 꺼질까? 눌러 보고 마음에 들면 Supabase로 로그인해서 투표해 줘!',
  mock: '위 점은 연출용 모의 데이터예요. 직접 들어오면 진짜 한 줄이 되고, 무대에서 규칙을 바꿀 때 내 휴대폰이 켜졌다 꺼져요.',
  tutTitle: '처음이세요? 3단계로 해 보세요',
  tut1: '위 버튼으로 들어와서 색을 하나 고르세요. 그 순간 내 휴대폰이 이 방의 한 줄이 돼요.',
  tut2: '무대에서 규칙 버튼을 누르면 내 휴대폰 화면이 켜지거나 꺼져요. 켜지면 규칙이 나를 통과한 거예요.',
  tut3: '마음에 들면 Builder Day 페이지에서 Supabase 계정으로 로그인해서 투표해 주세요.',
  pickTitle: '당신의 색을 고르세요',
  pickSub: '고르면 이 방의 한 줄이 돼요.',
  checking: '확인하는 중…',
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
  language: 'Language',
  headline: 'Like Instagram Close Friends,\none rule decides whose phone you can see',
  sub: 'Each dot is one phone in this room. Bright means it passes the rule. Dark means it is hidden.',
  rule: 'Current rule',
  count: '{n} / {m} phones are on',
  sqlnote: 'That single line is a Supabase RLS (row level security) policy. Change only this line and the app code stays the same, but who can see what changes.',
  join: 'Put my phone in this room',
  vote: 'Vote for this project',
  voteHelp: 'Sign in with Supabase, then press Vote on SELECT * FROM room',
  share: 'Share',
  copied: 'Link copied',
  shareText: 'Who can see your data comes down to one rule. Change that rule, and whose screen goes dark? Tap to try it, and if you like it, sign in with Supabase and vote!',
  mock: 'The dots above are simulated for the demo. Join and you become a real row; when the rule changes on stage, your phone lights up or goes dark.',
  tutTitle: 'First time? Try it in 3 steps',
  tut1: 'Tap the button above and pick a color. Your phone becomes one row in this room.',
  tut2: 'When the rule changes on stage, your screen lights up or goes dark. Lit means the rule let you through.',
  tut3: 'If you like it, sign in with Supabase on the Builder Day page and vote.',
  pickTitle: 'Pick your color',
  pickSub: 'Once you pick, you become one row in this room.',
  checking: 'Checking…',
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
  language: '言語',
  headline: 'インスタの「親しい友達」のように、\nルール1つで誰のスマホが見えるかが決まります',
  sub: '点1つがこの部屋のスマホ1台です。明るい点はルールを通過、暗い点は隠された状態です。',
  rule: '今のルール',
  count: '{n} / {m}台が点灯中',
  sqlnote: '上の1行がSupabaseのRLS(行レベルセキュリティ)ポリシーです。この行だけを変えると、アプリのコードはそのままで誰が何を見られるかが変わります。',
  join: '自分のスマホもこの部屋に入れる',
  vote: 'このプロジェクトに投票する',
  voteHelp: 'Supabaseでログインして、SELECT * FROM room の Vote を押してください',
  share: 'シェア',
  copied: 'リンクをコピーしました',
  shareText: '自分の情報を誰が見られるかは、ルール1つで決まります。そのルールが変わったら、誰の画面が消える？触ってみて、気に入ったらSupabaseでログインして投票してね！',
  mock: '上の点は演出用の模擬データです。入室すると本物の1行になり、ステージでルールが変わると自分のスマホが点いたり消えたりします。',
  tutTitle: '初めての方へ、3ステップ',
  tut1: '上のボタンで入って色を1つ選びます。その瞬間、あなたのスマホがこの部屋の1行になります。',
  tut2: 'ステージでルールのボタンが押されると、画面が点いたり消えたりします。点灯はルールを通過した合図です。',
  tut3: '気に入ったらBuilder DayのページでSupabaseアカウントにログインして投票してください。',
  pickTitle: '色を選んでください',
  pickSub: '選ぶとこの部屋の1行になります。',
  checking: '確認中…',
  seen: 'あなたの行が見えます',
  hidden: 'あなたの行は隠されました',
  colorLine: '色: {c} · ルール: {p}',
  conn: '接続 {m}台、点灯 {n}台',
  live: '今リアルタイムで接続中のスマホ {n}台',
  scan: 'スマホでスキャンして入室',
  black: '黒', white: '白', blue: '青', red: '赤',
  all: '全員', blk: '黒のみ', not_black: '黒以外', blue_red: '青と赤', none: '誰も見えない',
}
const es: Dict = {
  language: 'Idioma',
  headline: 'Como Mejores amigos de Instagram,\nuna regla decide qué teléfonos se ven',
  sub: 'Cada punto es un teléfono de esta sala. Brillante: cumple la regla. Oscuro: está oculto.',
  rule: 'Regla actual',
  count: '{n} / {m} teléfonos encendidos',
  sqlnote: 'Esa única línea es una política RLS (seguridad a nivel de fila) de Supabase. Cambia solo esta línea: el código de la app sigue igual, pero cambia quién puede ver qué.',
  join: 'Meter mi teléfono en esta sala',
  vote: 'Vota por este proyecto',
  voteHelp: 'Inicia sesión con Supabase y pulsa Vote en SELECT * FROM room',
  share: 'Compartir',
  copied: 'Enlace copiado',
  shareText: 'Quién puede ver tus datos depende de una sola regla. Si esa regla cambia, ¿qué pantalla se apaga? Pruébalo y, si te gusta, inicia sesión con Supabase y vota.',
  mock: 'Los puntos de arriba son una simulación para la demo. Si entras, te conviertes en una fila real; cuando cambie la regla en el escenario, tu teléfono se encenderá o se apagará.',
  tutTitle: '¿Primera vez? Pruébalo en 3 pasos',
  tut1: 'Pulsa el botón de arriba y elige un color. Tu teléfono se convierte en una fila de esta sala.',
  tut2: 'Cuando cambie la regla en el escenario, tu pantalla se encenderá o se apagará. Encendida significa que la regla te dejó pasar.',
  tut3: 'Si te gusta, inicia sesión con Supabase en la página de Builder Day y vota.',
  pickTitle: 'Elige tu color',
  pickSub: 'Al elegir, te conviertes en una fila de esta sala.',
  checking: 'Comprobando…',
  seen: 'Tu fila es visible',
  hidden: 'Tu fila está oculta',
  colorLine: 'Color: {c} · Regla: {p}',
  conn: '{m} conectados, {n} encendidos',
  live: '{n} teléfonos conectados en vivo ahora',
  scan: 'Escanea con tu teléfono para entrar en esta sala',
  black: 'Negro', white: 'Blanco', blue: 'Azul', red: 'Rojo',
  all: 'Todos', blk: 'Solo negro', not_black: 'Todos menos negro', blue_red: 'Azul y rojo', none: 'Nadie',
}
const zh: Dict = {
  language: '语言',
  headline: '就像 Instagram 的“密友”，\n一条规则决定谁的手机能被看见',
  sub: '每个点代表这个房间里的一部手机。亮表示通过了规则，暗表示被隐藏。',
  rule: '当前规则',
  count: '{n} / {m} 部手机亮着',
  sqlnote: '这一行就是 Supabase 的 RLS（行级安全）策略。只改这一行，应用代码完全不变，但谁能看到什么就变了。',
  join: '把我的手机加入这个房间',
  vote: '为这个项目投票',
  voteHelp: '用 Supabase 登录，然后在 SELECT * FROM room 上点 Vote',
  share: '分享',
  copied: '链接已复制',
  shareText: '谁能看到你的信息，只由一条规则决定。规则一变，谁的屏幕会熄灭？点进来试试，喜欢的话用 Supabase 登录投个票吧！',
  mock: '上面的点是演示用的模拟数据。加入后你会成为真实的一行；舞台上规则一变，你的手机就会亮起或变暗。',
  tutTitle: '第一次来？三步就能体验',
  tut1: '点击上方按钮并选一个颜色，你的手机就成为这个房间里的一行。',
  tut2: '舞台上规则改变时，你的屏幕会亮起或变暗。亮起表示规则让你通过了。',
  tut3: '喜欢的话，请在 Builder Day 页面用 Supabase 账号登录并投票。',
  pickTitle: '选择你的颜色',
  pickSub: '选好后，你就成为这个房间里的一行。',
  checking: '正在确认…',
  seen: '你的行可见',
  hidden: '你的行已被隐藏',
  colorLine: '颜色：{c} · 规则：{p}',
  conn: '已连接 {m} 部，亮起 {n} 部',
  live: '此刻实时连接的手机：{n} 部',
  scan: '用手机扫码加入这个房间',
  black: '黑', white: '白', blue: '蓝', red: '红',
  all: '所有人', blk: '仅黑色', not_black: '除黑色外', blue_red: '蓝色和红色', none: '没有人',
}
const fr: Dict = {
  language: 'Langue',
  headline: 'Comme Amis proches sur Instagram,\nune règle décide quels téléphones on voit',
  sub: 'Chaque point est un téléphone de cette salle. Lumineux : il respecte la règle. Sombre : il est masqué.',
  rule: 'Règle actuelle',
  count: '{n} / {m} téléphones allumés',
  sqlnote: 'Cette seule ligne est une politique RLS (sécurité au niveau des lignes) de Supabase. Changez uniquement cette ligne : le code de l’app reste le même, mais qui voit quoi change.',
  join: 'Ajouter mon téléphone à cette salle',
  vote: 'Voter pour ce projet',
  voteHelp: 'Connectez-vous avec Supabase, puis appuyez sur Vote sur SELECT * FROM room',
  share: 'Partager',
  copied: 'Lien copié',
  shareText: 'Qui peut voir tes données dépend d’une seule règle. Si cette règle change, quel écran s’éteint ? Essaie, et si ça te plaît, connecte-toi avec Supabase et vote !',
  mock: 'Les points ci-dessus sont simulés pour la démo. Rejoignez la salle et vous devenez une vraie ligne ; quand la règle change sur scène, votre téléphone s’allume ou s’éteint.',
  tutTitle: 'Première fois ? Essayez en 3 étapes',
  tut1: 'Appuyez sur le bouton ci-dessus et choisissez une couleur. Votre téléphone devient une ligne de cette salle.',
  tut2: 'Quand la règle change sur scène, votre écran s’allume ou s’éteint. Allumé signifie que la règle vous laisse passer.',
  tut3: 'Si ça vous plaît, connectez-vous avec Supabase sur la page Builder Day et votez.',
  pickTitle: 'Choisissez votre couleur',
  pickSub: 'Une fois choisie, vous devenez une ligne de cette salle.',
  checking: 'Vérification…',
  seen: 'Votre ligne est visible',
  hidden: 'Votre ligne est masquée',
  colorLine: 'Couleur : {c} · Règle : {p}',
  conn: '{m} connectés, {n} allumés',
  live: '{n} téléphones connectés en direct',
  scan: 'Scannez avec votre téléphone pour rejoindre la salle',
  black: 'Noir', white: 'Blanc', blue: 'Bleu', red: 'Rouge',
  all: 'Tout le monde', blk: 'Noir uniquement', not_black: 'Tous sauf noir', blue_red: 'Bleu et rouge', none: 'Personne',
}
const DICTS: Record<Lang, Dict> = { ko, en, ja, es, zh, fr }

const detect = (): Lang => {
  try {
    const saved = localStorage.getItem('lang') as Lang | null
    if (saved && DICTS[saved]) return saved
  } catch { /* ignore */ }
  const n = (navigator.language || 'ko').toLowerCase()
  const hit = LANGS.find((l) => n.startsWith(l.id))
  return hit ? hit.id : 'ko'
}

export function useLang() {
  const [lang, setLangState] = useState<Lang>(detect)
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang
    document.documentElement.dir = dirOf(lang)
  }, [lang])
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
