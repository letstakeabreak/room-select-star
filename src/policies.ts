export type Color = 'black' | 'white' | 'blue' | 'red'
export const COLORS: Color[] = ['black', 'white', 'blue', 'red']
export const COLOR_HEX: Record<Color, string> = { black: '#1b1f24', white: '#f2f2f2', blue: '#4c8dff', red: '#ff5c6a' }
export const COLOR_KO: Record<Color, string> = { black: '검정', white: '하양', blue: '파랑', red: '빨강' }

export type Policy = { name: string; label: string; using: string; test: (c: Color) => boolean }
export const POLICIES: Policy[] = [
  { name: 'all', label: '모두 보임', using: 'true', test: () => true },
  { name: 'black', label: '검정만', using: "color = 'black'", test: (c: Color) => c === 'black' },
  { name: 'not_black', label: '검정만 빼고', using: "color <> 'black'", test: (c: Color) => c !== 'black' },
  { name: 'blue_red', label: '파랑과 빨강', using: "color in ('blue','red')", test: (c: Color) => c === 'blue' || c === 'red' },
  { name: 'none', label: '아무도 안 보임', using: 'false', test: () => false },
]

export const sqlLine = (using: string) =>
  `create policy see_room on people for select using (id = auth.uid() and (${using}));`
