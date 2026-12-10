export type Color = 'black' | 'white' | 'blue' | 'red'
export const COLORS: Color[] = ['black', 'white', 'blue', 'red']
export const COLOR_HEX: Record<Color, string> = { black: '#1b1f24', white: '#f2f2f2', blue: '#4c8dff', red: '#ff5c6a' }
export const COLOR_KO: Record<Color, string> = { black: '검정', white: '하양', blue: '파랑', red: '빨강' }

export type Policy = { name: string; label: string; using: string; test: (c: Color) => boolean }
export const POLICIES: Policy[] = [
  { name: 'all', label: 'all', using: 'true', test: () => true },
  { name: 'black', label: 'blk', using: "color = 'black'", test: (c: Color) => c === 'black' },
  { name: 'not_black', label: 'not_black', using: "color <> 'black'", test: (c: Color) => c !== 'black' },
  { name: 'blue_red', label: 'blue_red', using: "color in ('blue','red')", test: (c: Color) => c === 'blue' || c === 'red' },
  { name: 'none', label: 'none', using: 'false', test: () => false },
]

export const sqlLine = (using: string) =>
  `create policy see_room on people for select using (id = auth.uid() and (${using}));`
