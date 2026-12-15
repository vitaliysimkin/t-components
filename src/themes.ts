/**
 * The colour sets of theme.css (`html[data-t-theme="<id>"]`), with preview colours for a picker.
 * No attribute = `studio`. `haze`: the set has its own `data-t-backdrop="haze"` spots; `backdrops`: the backdrops the
 * set offers (on a change of the set a backdrop it does not offer falls back to `haze`, then `plain`).
 */
/** The colours of a set for a mini preview of a page (one mode). */
export interface TThemeSwatch {
  /** The shell ground. */
  canvas: string
  /** The page sheet (`app-bg`). */
  sheet: string
  /** Cards, inputs, tables. */
  surface: string
  /** Inset fills (`surface-2`). */
  fill: string
  text: string
  muted: string
  border: string
  borderStrong: string
  /** The second colour (`info`): secondary buttons, tags, hover. */
  info: string
  accent: string
  /** The veil over a picture (`--t-backdrop-veil*`): `canvas` at this share; `null` = the set has no picture. */
  veil: { image: string | null; landscape: string | null; ridges: string | null }
  /** The backdrops drawn by the set itself (`haze`, its own variant and its day / night picture): the CSS background (sizes in %, token colours
   * resolved), its size and the canvas under it. The shared ones follow the tokens (see `theme.css`). */
  art: Partial<Record<TThemeBackdrop, { background: string; size: string; canvas?: string }>>
}

/** A main colour of a set: its values in light and dark, the tokens that carry it and its share of the screen. */
export interface TThemeColour {
  light: readonly string[]
  dark: readonly string[]
  /** e.g. `'canvas, sidebar-bg, bg'`; `''` for the statuses. */
  tokens: string
  /** e.g. `'58%'`, `'< 1%'`. */
  share: string
}

export interface TThemeSet {
  id: TThemeId
  /** How good the set is, 0–10. */
  rating: number
  haze: boolean
  /** The backdrops the set offers, each with how it suits the set (0–10). */
  backdrops: readonly { id: TThemeBackdrop; rating: number }[]
  light: TThemeSwatch
  dark: TThemeSwatch
  /** The main colours, from the largest share: sheet, ground, fills and lines, ink, second colour, accent, statuses. */
  main: readonly TThemeColour[]
}

/**
 * `plain`, `haze` (the spots of the set), `wash`, `grid` (from the tokens), `image` (the user's picture), `landscape`
 * (drawn hills, day / night), `ridges` (a photo, day / night) and the own variants of one set: `ribbons` (aurora),
 * `ruled` (paper), `blueprint` (graphite), `tide` (harbor), `afterglow` (dusk), and its own day / night picture drawn in
 * CSS: `dunes` (studio), `lights` (aurora), `fields` (paper), `sea` (harbor), `meadow` (sage), `ridgeline` (dusk); and
 * `mountain` (every set; the sets `mountain-snow`, `mountain-sky`, `mountain-glass` have their own treatment): the KDE wallpaper "Mountain" by Andy Betts (CC BY-SA 4.0, `T_BACKDROP_CREDITS`), light / dark, under
 * the image veil of the set; and five own pictures (every set, CC0, light / dark SVG in `dist/backdrops/<id>/`, under the light
 * veil `T_PICTURE_VEIL`): `mirror-lake`, `sand-dunes`, `winter-valley`, `mountain-dawn`, `violet-dusk`; and five variants of
 * `mountain-dawn` (the same, CC0): `blue-dawn`, `slate-mist`, `peach-amber`, `mint-morning`, `lavender-cream`.
 */
export type TThemeBackdrop =
  | 'plain'
  | 'haze'
  | 'wash'
  | 'grid'
  | 'image'
  | 'landscape'
  | 'ridges'
  | 'ribbons'
  | 'ruled'
  | 'blueprint'
  | 'tide'
  | 'afterglow'
  | 'dunes'
  | 'lights'
  | 'fields'
  | 'sea'
  | 'meadow'
  | 'ridgeline'
  | 'mountain'
  | 'mirror-lake'
  | 'sand-dunes'
  | 'winter-valley'
  | 'mountain-dawn'
  | 'violet-dusk'
  | 'blue-dawn'
  | 'slate-mist'
  | 'peach-amber'
  | 'mint-morning'
  | 'lavender-cream'

/** Every backdrop id. */
export const T_BACKDROPS: readonly TThemeBackdrop[] = [
  'plain', 'haze', 'wash', 'grid', 'image', 'landscape', 'ridges', 'ribbons', 'ruled', 'blueprint', 'tide', 'afterglow',
  'dunes', 'lights', 'fields', 'sea', 'meadow', 'ridgeline', 'mountain',
  'mirror-lake', 'sand-dunes', 'winter-valley', 'mountain-dawn', 'violet-dusk',
  'blue-dawn', 'slate-mist', 'peach-amber', 'mint-morning', 'lavender-cream',
]

/** The veil of the ground over the own pictures (`mirror-lake`, `sand-dunes`, `winter-valley`, `mountain-dawn`, `violet-dusk`; `--t-backdrop-veil-picture`), every set. */
export const T_PICTURE_VEIL: Readonly<Record<'light' | 'dark', string>> = { light: '35%', dark: '50%' }

/** A credit of a third-party backdrop picture: show it to the users (an About or Credits screen) while the backdrop ships. */
export interface TBackdropCredit {
  backdrop: TThemeBackdrop
  title: string
  author: string
  licence: string
  licenceUrl: string
  /** The collection the picture comes from. */
  from: string
  fromUrl: string
  /** The exact source (repository tree at a commit). */
  sourceUrl: string
  /** What was changed. */
  modified: string
}

/** The credits of the third-party backdrop pictures (their files and licence: `dist/backdrops/<id>/`). */
export const T_BACKDROP_CREDITS: readonly TBackdropCredit[] = [
  {
    backdrop: 'mountain',
    title: 'Mountain',
    author: 'Andy Betts',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    from: 'KDE Plasma wallpapers',
    fromUrl: 'https://invent.kde.org/plasma/plasma-workspace-wallpapers',
    sourceUrl: 'https://invent.kde.org/plasma/plasma-workspace-wallpapers/-/tree/b9f8e1df00204fb51463e44388fe6bf0a5618584/Mountain',
    modified: 'resized',
  },
]

/** The drawn hills of `landscape` (`--t-backdrop-landscape`): a day scene and the same scene at night. */
export const T_LANDSCAPE: Readonly<Record<'light' | 'dark', string>> = {
  light:
    'radial-gradient(60% 42% at 28% 100%, #5f7a63 0 60%, transparent 61%), radial-gradient(70% 48% at 86% 100%, #7d8f6c 0 60%, transparent 61%), radial-gradient(30% 22% at 70% 30%, #f3e7c8 0 40%, transparent 70%), linear-gradient(180deg, #a9c0c9 0%, #e3d6bb 70%, #c9b48f 100%)',
  dark:
    'radial-gradient(60% 42% at 28% 100%, #0f1512 0 60%, transparent 61%), radial-gradient(70% 48% at 86% 100%, #18211c 0 60%, transparent 61%), radial-gradient(30% 22% at 70% 30%, #59607a 0 40%, transparent 70%), linear-gradient(180deg, #141a2a 0%, #2a2f45 70%, #3a3446 100%)',
}

export type TThemeId =
  | 'studio'
  | 'aurora'
  | 'mono'
  | 'paper'
  | 'graphite'
  | 'dim'
  | 'harbor'
  | 'sage'
  | 'dusk'
  | 'contrast'
  | 'cards'
  | 'mountain-snow'
  | 'mountain-sky'
  | 'mountain-glass'
  | 'lilac'
  | 'ember'
  | 'nocturne'
  | 'gallery'
  | 'classic'

/** The default set (no `data-t-theme` attribute). */
export const T_DEFAULT_THEME: TThemeId = 'studio'

export const T_THEMES: readonly TThemeSet[] = [
  {
    id: 'studio',
    rating: 9.5,
    haze: true,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'haze', rating: 9 }, { id: 'wash', rating: 8 }, { id: 'grid', rating: 6 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 7 }, { id: 'ridges', rating: 9 }, { id: 'dunes', rating: 8.5 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f2eef7', sheet: '#ffffff', surface: '#ffffff', fill: '#f1ecf6', text: '#231d2e', muted: '#645b72', border: '#e3dcea', borderStrong: '#c7bed3', info: '#1f6b70', accent: '#6b45c2',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #95d7e7 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #f1bea2 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#f2eef7' },
        dunes: { background: 'linear-gradient(color-mix(in srgb, #f2eef7 67%, transparent), color-mix(in srgb, #f2eef7 67%, transparent)), radial-gradient(64% 40% at 24% 100%, #dcc4a0 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #cbb08a 0 60%, transparent 61%), radial-gradient(16% 12% at 72% 26%, #fbf1dc 0 45%, transparent 75%), linear-gradient(180deg, #cfe3e4 0%, #f1e4cf 75%)', size: 'auto, cover, cover, cover, cover', canvas: '#f2eef7' },
      },
    },
    dark: {
      canvas: '#16131d', sheet: '#1e1a26', surface: '#26212f', fill: '#2c2637', text: '#ece7f3', muted: '#a79fb4', border: '#3a3346', borderStrong: '#554c63', info: '#8fdbdc', accent: '#c3a6f5',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #1b6f80 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #885538 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#16131d' },
        dunes: { background: 'linear-gradient(color-mix(in srgb, #16131d 73%, transparent), color-mix(in srgb, #16131d 73%, transparent)), radial-gradient(64% 40% at 24% 100%, #2b251f 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #201b16 0 60%, transparent 61%), radial-gradient(9% 7% at 72% 26%, #77837f 0 45%, transparent 75%), linear-gradient(180deg, #132126 0%, #27373a 75%)', size: 'auto, cover, cover, cover, cover', canvas: '#16131d' },
      },
    },
    main: [
      { light: ['#ffffff'], dark: ['#1e1a26'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#f2eef7'], dark: ['#16131d'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#f1ecf6', '#e3dcea'], dark: ['#2c2637', '#3a3346'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#231d2e', '#645b72'], dark: ['#ece7f3', '#a79fb4'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#1f6b70'], dark: ['#8fdbdc'], tokens: 'info*, hover', share: '5%' },
      { light: ['#6b45c2'], dark: ['#c3a6f5'], tokens: 'accent*', share: '4%' },
      { light: ['#a03f3c', '#206c38', '#7b5824'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'aurora',
    rating: 9,
    haze: true,
    backdrops: [{ id: 'plain', rating: 6 }, { id: 'haze', rating: 9.5 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 4 }, { id: 'image', rating: 6 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 6 }, { id: 'ribbons', rating: 8.5 }, { id: 'lights', rating: 9 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#ebf1fa', sheet: '#ffffff', surface: '#ffffff', fill: '#e6ecff', text: '#1b1f29', muted: '#5d646f', border: '#dae0eb', borderStrong: '#bec4d2', info: '#744cad', accent: '#1f6a67',
      veil: { image: '93%', landscape: '87%', ridges: '88%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #d5c0f0 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #efbf9f 18%, transparent), transparent 70%), radial-gradient(45% 45% at 100% 0%, color-mix(in srgb, #a8cff7 16%, transparent), transparent 70%)', size: 'auto, auto, auto', canvas: '#ebf1fa' },
        ribbons: { background: 'linear-gradient(115deg, color-mix(in srgb, #d5c0f0 22%, transparent) 0%, transparent 38%), linear-gradient(115deg, transparent 30%, color-mix(in srgb, #efbf9f 18%, transparent) 52%, transparent 74%), linear-gradient(115deg, transparent 64%, color-mix(in srgb, #a8cff7 16%, transparent) 100%)', size: 'auto, auto, auto', canvas: '#ebf1fa' },
        lights: { background: 'linear-gradient(color-mix(in srgb, #ebf1fa 54%, transparent), color-mix(in srgb, #ebf1fa 54%, transparent)), radial-gradient(70% 34% at 30% 34%, #d9cff0 0, transparent 70%), radial-gradient(60% 30% at 74% 50%, #f1d9cc 0, transparent 70%), radial-gradient(80% 30% at 50% 100%, #c3cde0 0 60%, transparent 61%), linear-gradient(180deg, #dfe6f5 0%, #f3e6ee 100%)', size: 'auto, cover, cover, cover, cover', canvas: '#ebf1fa' },
      },
    },
    dark: {
      canvas: '#131416', sheet: '#1a1c1e', surface: '#202225', fill: '#262931', text: '#e2e6ed', muted: '#939aa5', border: '#33373f', borderStrong: '#4b505a', info: '#bba3e8', accent: '#87e1db',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #6e5788 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #865634 13%, transparent), transparent 70%), radial-gradient(45% 45% at 100% 0%, color-mix(in srgb, #3e668f 11%, transparent), transparent 70%)', size: 'auto, auto, auto', canvas: '#131416' },
        ribbons: { background: 'linear-gradient(115deg, color-mix(in srgb, #6e5788 16%, transparent) 0%, transparent 38%), linear-gradient(115deg, transparent 30%, color-mix(in srgb, #865634 13%, transparent) 52%, transparent 74%), linear-gradient(115deg, transparent 64%, color-mix(in srgb, #3e668f 11%, transparent) 100%)', size: 'auto, auto, auto', canvas: '#131416' },
        lights: { background: 'linear-gradient(color-mix(in srgb, #131416 42%, transparent), color-mix(in srgb, #131416 42%, transparent)), radial-gradient(70% 34% at 30% 34%, #4a3d70 0, transparent 70%), radial-gradient(60% 30% at 74% 50%, #2f4a70 0, transparent 70%), radial-gradient(80% 30% at 50% 100%, #0c0e14 0 60%, transparent 61%), linear-gradient(180deg, #10131f 0%, #1a1d2e 100%)', size: 'auto, cover, cover, cover, cover', canvas: '#131416' },
      },
    },
    main: [
      { light: ['#ffffff'], dark: ['#1a1c1e'], tokens: 'app-bg, surface', share: '55%' },
      { light: ['#ebf1fa'], dark: ['#131416'], tokens: 'canvas, sidebar-bg, bg, --t-app-backdrop', share: '25%' },
      { light: ['#e6ecff', '#dae0eb'], dark: ['#262931', '#33373f'], tokens: 'surface-2, border', share: '4%' },
      { light: ['#1b1f29', '#5d646f'], dark: ['#e2e6ed', '#939aa5'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#744cad'], dark: ['#bba3e8'], tokens: 'info*, hover', share: '5%' },
      { light: ['#1f6a67'], dark: ['#87e1db'], tokens: 'accent*', share: '5%' },
      { light: ['#a1403d', '#206e38', '#7c5a24'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'mono',
    rating: 8,
    haze: false,
    backdrops: [{ id: 'plain', rating: 9 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 8.5 }, { id: 'image', rating: 6 }, { id: 'landscape', rating: 5 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f2f2f2', sheet: '#ffffff', surface: '#ffffff', fill: '#e5eefd', text: '#1b1b1b', muted: '#626468', border: '#dcdee1', borderStrong: '#bbbec2', info: '#345eb0', accent: '#222222',
      veil: { image: '93%', landscape: '87%', ridges: '88%' },
      art: {},
    },
    dark: {
      canvas: '#121212', sheet: '#191919', surface: '#202020', fill: '#22262d', text: '#e8e8e8', muted: '#96989c', border: '#313336', borderStrong: '#4b4d52', info: '#96b2e4', accent: '#e8e8e8',
      veil: { image: '87%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#191919'], tokens: 'app-bg, surface', share: '60%' },
      { light: ['#f2f2f2'], dark: ['#121212'], tokens: 'canvas, sidebar-bg, bg', share: '14%' },
      { light: ['#e5eefd', '#dcdee1'], dark: ['#22262d', '#313336'], tokens: 'surface-2, border', share: '6%' },
      { light: ['#1b1b1b', '#626468'], dark: ['#e8e8e8', '#96989c'], tokens: 'text, text-muted, accent*', share: '12%' },
      { light: ['#345eb0'], dark: ['#96b2e4'], tokens: 'info*, hover, accent-plain-bg, focus-ring', share: '8%' },
      { light: ['#a1403d', '#216f39', '#7e5b25'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'paper',
    rating: 8.5,
    haze: true,
    backdrops: [{ id: 'plain', rating: 9 }, { id: 'haze', rating: 8 }, { id: 'wash', rating: 6 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 7 }, { id: 'ridges', rating: 7.5 }, { id: 'ruled', rating: 8 }, { id: 'fields', rating: 8.5 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#ede7db', sheet: '#fcf8ec', surface: '#fcf8ec', fill: '#eee6d7', text: '#30241a', muted: '#675b4f', border: '#e0d8c9', borderStrong: '#c2baa8', info: '#963b64', accent: '#2e5b9c',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #e6c598 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #f5b9b4 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#ede7db' },
        ruled: { background: 'linear-gradient(to bottom, transparent 27px, color-mix(in srgb, #c2baa8 60%, transparent) 27px)', size: '100% 28px', canvas: '#ede7db' },
        fields: { background: 'linear-gradient(color-mix(in srgb, #ede7db 70%, transparent), color-mix(in srgb, #ede7db 70%, transparent)), radial-gradient(64% 40% at 24% 100%, #d6c388 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #bdab70 0 60%, transparent 61%), linear-gradient(180deg, #dfe3d6 0%, #f3e7c6 70%, #e6d49c 100%)', size: 'auto, cover, cover, cover', canvas: '#ede7db' },
      },
    },
    dark: {
      canvas: '#191816', sheet: '#22201d', surface: '#282724', fill: '#302c25', text: '#e5ddcc', muted: '#a59e8f', border: '#3d3932', borderStrong: '#57524a', info: '#e496b4', accent: '#92b3e3',
      veil: { image: '91%', landscape: '69%', ridges: '72%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #7e5c2a 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #8b504c 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#191816' },
        ruled: { background: 'linear-gradient(to bottom, transparent 27px, color-mix(in srgb, #57524a 60%, transparent) 27px)', size: '100% 28px', canvas: '#191816' },
        fields: { background: 'linear-gradient(color-mix(in srgb, #191816 40%, transparent), color-mix(in srgb, #191816 40%, transparent)), radial-gradient(64% 40% at 24% 100%, #2b2619 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #1d1a12 0 60%, transparent 61%), linear-gradient(180deg, #1c1b22 0%, #2e2a2a 70%, #3a3222 100%)', size: 'auto, cover, cover, cover', canvas: '#191816' },
      },
    },
    main: [
      { light: ['#fcf8ec'], dark: ['#22201d'], tokens: 'app-bg, surface', share: '60%' },
      { light: ['#ede7db'], dark: ['#191816'], tokens: 'canvas, sidebar-bg, bg', share: '20%' },
      { light: ['#eee6d7', '#e0d8c9'], dark: ['#302c25', '#3d3932'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#30241a', '#675b4f'], dark: ['#e5ddcc', '#a59e8f'], tokens: 'text, text-muted', share: '7%' },
      { light: ['#963b64'], dark: ['#e496b4'], tokens: 'info*, hover', share: '4%' },
      { light: ['#2e5b9c'], dark: ['#92b3e3'], tokens: 'accent*', share: '4%' },
      { light: ['#91432b', '#1f6836', '#775523'], dark: ['#e19e89', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'graphite',
    rating: 9,
    haze: false,
    backdrops: [{ id: 'plain', rating: 9.5 }, { id: 'wash', rating: 6 }, { id: 'grid', rating: 8 }, { id: 'image', rating: 4 }, { id: 'landscape', rating: 4 }, { id: 'ridges', rating: 5 }, { id: 'blueprint', rating: 8 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#ffffff', sheet: '#ffffff', surface: '#ffffff', fill: '#e0ecf8', text: '#191d23', muted: '#60666e', border: '#d6dbe1', borderStrong: '#b4bbc3', info: '#6f50b2', accent: '#345eb0',
      veil: { image: '89%', landscape: '80%', ridges: '81%' },
      art: {
        blueprint: { background: 'linear-gradient(to right, color-mix(in srgb, #d6dbe1 45%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, #d6dbe1 45%, transparent) 1px, transparent 1px)', size: '24px 24px, 24px 24px', canvas: '#ffffff' },
      },
    },
    dark: {
      canvas: '#181a1b', sheet: '#181a1b', surface: '#181a1b', fill: '#252a31', text: '#e4e6ea', muted: '#90979e', border: '#353a40', borderStrong: '#50565d', info: '#b5a5e8', accent: '#96b2e4',
      veil: { image: '91%', landscape: '70%', ridges: '73%' },
      art: {
        blueprint: { background: 'linear-gradient(to right, color-mix(in srgb, #353a40 45%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, #353a40 45%, transparent) 1px, transparent 1px)', size: '24px 24px, 24px 24px', canvas: '#181a1b' },
      },
    },
    main: [
      { light: ['#ffffff'], dark: ['#181a1b'], tokens: 'canvas, app-bg, surface', share: '68%' },
      { light: ['#f0f5fa'], dark: ['#1d1f22'], tokens: 'bg', share: '9%' },
      { light: ['#e0ecf8', '#d6dbe1'], dark: ['#252a31', '#353a40'], tokens: 'surface-2, border', share: '8%' },
      { light: ['#191d23', '#60666e'], dark: ['#e4e6ea', '#90979e'], tokens: 'text, text-muted', share: '7%' },
      { light: ['#6f50b2'], dark: ['#b5a5e8'], tokens: 'info*, hover', share: '4%' },
      { light: ['#345eb0'], dark: ['#96b2e4'], tokens: 'accent*', share: '4%' },
      { light: ['#a4433f', '#21713a', '#7f5c25'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'dim',
    rating: 8.5,
    haze: true,
    backdrops: [{ id: 'plain', rating: 9 }, { id: 'haze', rating: 8 }, { id: 'wash', rating: 8 }, { id: 'grid', rating: 7.5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 8.5 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#d8e1e7', sheet: '#e7eef2', surface: '#f3f7fa', fill: '#d3e1ea', text: '#141c21', muted: '#4f5a61', border: '#c9d3d9', borderStrong: '#a7b3bb', info: '#1c6060', accent: '#6c3baa',
      veil: { image: '93%', landscape: '84%', ridges: '86%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #9ed3f2 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #a3d9bb 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#d8e1e7' },
      },
    },
    dark: {
      canvas: '#232729', sheet: '#2b2f32', surface: '#303538', fill: '#2f383e', text: '#f3f6f7', muted: '#a9b4bb', border: '#40494f', borderStrong: '#576269', info: '#87e1e0', accent: '#c2aeea',
      veil: { image: '90%', landscape: '61%', ridges: '66%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #2e6a8a 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #357153 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#232729' },
      },
    },
    main: [
      { light: ['#e7eef2'], dark: ['#2b2f32'], tokens: 'app-bg, surface', share: '50%' },
      { light: ['#d8e1e7'], dark: ['#232729'], tokens: 'canvas, sidebar-bg, bg', share: '28%' },
      { light: ['#d3e1ea', '#c9d3d9'], dark: ['#2f383e', '#40494f'], tokens: 'surface-2, border', share: '7%' },
      { light: ['#141c21', '#4f5a61'], dark: ['#f3f6f7', '#a9b4bb'], tokens: 'text, text-muted', share: '7%' },
      { light: ['#1c6060'], dark: ['#87e1e0'], tokens: 'info*, hover', share: '4%' },
      { light: ['#6c3baa'], dark: ['#c2aeea'], tokens: 'accent*', share: '4%' },
      { light: ['#963533', '#1d6333', '#715121'], dark: ['#e7a7a1', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'harbor',
    rating: 8.5,
    haze: true,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'haze', rating: 8.5 }, { id: 'wash', rating: 8 }, { id: 'grid', rating: 7 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 7 }, { id: 'ridges', rating: 8.5 }, { id: 'tide', rating: 8.5 }, { id: 'sea', rating: 9 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#e4eef7', sheet: '#ffffff', surface: '#ffffff', fill: '#e1eefa', text: '#14202d', muted: '#54626f', border: '#d4e0eb', borderStrong: '#afc0cf', info: '#2a6390', accent: '#8d4e29',
      veil: { image: '93%', landscape: '85%', ridges: '86%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #95d7e7 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #c5c5f7 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#e4eef7' },
        tide: { background: 'linear-gradient(to top, color-mix(in srgb, #9ed3f2 22%, transparent), transparent 60%)', size: 'auto', canvas: '#e4eef7' },
        sea: { background: 'linear-gradient(color-mix(in srgb, #e4eef7 84%, transparent), color-mix(in srgb, #e4eef7 84%, transparent)), radial-gradient(10% 30% at 62% 78%, #a9c3d6 0, transparent 70%), linear-gradient(180deg, transparent 0 58%, #7fa3bf 58% 72%, #6a90ad 72% 86%, #5d86a6 86% 100%), linear-gradient(180deg, #c5d6e4 0%, #ebe1d2 58%)', size: 'auto, cover, cover, cover', canvas: '#e4eef7' },
      },
    },
    dark: {
      canvas: '#141516', sheet: '#1b1d1f', surface: '#212426', fill: '#242a2f', text: '#e0e7ee', muted: '#909da8', border: '#2e3840', borderStrong: '#46515b', info: '#86b7e0', accent: '#e0a686',
      veil: { image: '87%', landscape: '60%', ridges: '63%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #1b6f80 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #5f5c8f 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#141516' },
        tide: { background: 'linear-gradient(to top, color-mix(in srgb, #2e6a8a 16%, transparent), transparent 60%)', size: 'auto', canvas: '#141516' },
        sea: { background: 'linear-gradient(color-mix(in srgb, #141516 58%, transparent), color-mix(in srgb, #141516 58%, transparent)), radial-gradient(8% 30% at 62% 78%, #4a5f7a 0, transparent 70%), linear-gradient(180deg, transparent 0 58%, #142336 58% 72%, #101d2e 72% 86%, #0c1826 86% 100%), linear-gradient(180deg, #0f1622 0%, #22304a 58%)', size: 'auto, cover, cover, cover', canvas: '#141516' },
      },
    },
    main: [
      { light: ['#ffffff'], dark: ['#1b1d1f'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#e4eef7'], dark: ['#141516'], tokens: 'canvas, sidebar-bg, bg', share: '20%' },
      { light: ['#e1eefa', '#d4e0eb'], dark: ['#242a2f', '#2e3840'], tokens: 'surface-2, border', share: '6%' },
      { light: ['#14202d', '#54626f'], dark: ['#e0e7ee', '#909da8'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#2a6390'], dark: ['#86b7e0'], tokens: 'info*, hover, focus-ring', share: '7%' },
      { light: ['#8d4e29'], dark: ['#e0a686'], tokens: 'accent*', share: '3%' },
      { light: ['#9e3c4e', '#206c38', '#6f5d21'], dark: ['#e598a1', '#87e19b', '#e1cb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'sage',
    rating: 7.5,
    haze: true,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'haze', rating: 8.5 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 8.5 }, { id: 'ridges', rating: 8 }, { id: 'meadow', rating: 9 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#e4efe2', sheet: '#fbfdfa', surface: '#ffffff', fill: '#dff1db', text: '#172319', muted: '#566356', border: '#d5e0d3', borderStrong: '#b3c1b0', info: '#24657a', accent: '#93398e',
      veil: { image: '93%', landscape: '85%', ridges: '86%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #c9d19c 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #93d9d9 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#e4efe2' },
        meadow: { background: 'linear-gradient(color-mix(in srgb, #e4efe2 80%, transparent), color-mix(in srgb, #e4efe2 80%, transparent)), radial-gradient(64% 40% at 24% 100%, #9fba93 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #7c9b78 0 60%, transparent 61%), linear-gradient(180deg, #cfe1dc 0%, #eef0d8 80%)', size: 'auto, cover, cover, cover', canvas: '#e4efe2' },
      },
    },
    dark: {
      canvas: '#141714', sheet: '#1b1f1b', surface: '#222622', fill: '#242d24', text: '#e2e8e1', muted: '#96a195', border: '#313931', borderStrong: '#495349', info: '#87c9e0', accent: '#e38fdb',
      veil: { image: '88%', landscape: '60%', ridges: '64%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #626930 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #157171 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#141714' },
        meadow: { background: 'linear-gradient(color-mix(in srgb, #141714 66%, transparent), color-mix(in srgb, #141714 66%, transparent)), radial-gradient(64% 40% at 24% 100%, #15211a 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #0e1712 0 60%, transparent 61%), radial-gradient(1.2% 1.6% at 22% 18%, #5d6f6c 0 50%, transparent 100%), linear-gradient(180deg, #101a18 0%, #1d2b2a 80%)', size: 'auto, cover, cover, cover, cover', canvas: '#141714' },
      },
    },
    main: [
      { light: ['#fbfdfa'], dark: ['#1b1f1b'], tokens: 'app-bg, surface', share: '56%' },
      { light: ['#e4efe2'], dark: ['#141714'], tokens: 'canvas, sidebar-bg, bg', share: '24%' },
      { light: ['#dff1db', '#d5e0d3'], dark: ['#242d24', '#313931'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#172319', '#566356'], dark: ['#e2e8e1', '#96a195'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#24657a'], dark: ['#87c9e0'], tokens: 'info*, hover', share: '4%' },
      { light: ['#93398e'], dark: ['#e38fdb'], tokens: 'accent*', share: '5%' },
      { light: ['#9d3d39', '#206b46', '#7a5724'], dark: ['#e49b95', '#87e1ae', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'dusk',
    rating: 8,
    haze: true,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'haze', rating: 9 }, { id: 'wash', rating: 8 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 9 }, { id: 'afterglow', rating: 9 }, { id: 'ridgeline', rating: 9 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f0eaf8', sheet: '#fffcfa', surface: '#ffffff', fill: '#f0e6fc', text: '#2f1c33', muted: '#6a5c70', border: '#e1dbe9', borderStrong: '#c2bacd', info: '#5c52ad', accent: '#a53458',
      veil: { image: '93%', landscape: '87%', ridges: '88%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #cdc2f4 22%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #a1d1f4 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#f0eaf8' },
        afterglow: { background: 'linear-gradient(to top, color-mix(in srgb, #e9c399 22%, transparent), transparent 42%), radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, #cdc2f4 18%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#f0eaf8' },
        ridgeline: { background: 'linear-gradient(color-mix(in srgb, #f0eaf8 83%, transparent), color-mix(in srgb, #f0eaf8 83%, transparent)), radial-gradient(64% 40% at 24% 100%, #a79bc4 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #8f82b3 0 60%, transparent 61%), linear-gradient(180deg, #d9d2ec 0%, #f3dcc0 85%)', size: 'auto, cover, cover, cover', canvas: '#f0eaf8' },
      },
    },
    dark: {
      canvas: '#131215', sheet: '#1b1a1e', surface: '#222025', fill: '#292531', text: '#eee4cf', muted: '#a49686', border: '#383441', borderStrong: '#524d5c', info: '#aba9e9', accent: '#e598a9',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {
        haze: { background: 'radial-gradient(70% 60% at 0% 0%, color-mix(in srgb, #665a8c 16%, transparent), transparent 70%), radial-gradient(55% 55% at 100% 100%, color-mix(in srgb, #34698c 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#131215' },
        afterglow: { background: 'linear-gradient(to top, color-mix(in srgb, #805b2c 16%, transparent), transparent 42%), radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, #665a8c 13%, transparent), transparent 70%)', size: 'auto, auto', canvas: '#131215' },
        ridgeline: { background: 'linear-gradient(color-mix(in srgb, #131215 40%, transparent), color-mix(in srgb, #131215 40%, transparent)), radial-gradient(64% 40% at 24% 100%, #1d1830 0 60%, transparent 61%), radial-gradient(72% 46% at 84% 100%, #120f20 0 60%, transparent 61%), linear-gradient(180deg, #15122a 0%, #3a2a4a 85%)', size: 'auto, cover, cover, cover', canvas: '#131215' },
      },
    },
    main: [
      { light: ['#fffcfa'], dark: ['#1b1a1e'], tokens: 'app-bg, surface', share: '50%' },
      { light: ['#f0eaf8'], dark: ['#131215'], tokens: 'canvas, sidebar-bg, bg', share: '26%' },
      { light: ['#f0e6fc', '#e1dbe9'], dark: ['#292531', '#383441'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#2f1c33', '#6a5c70'], dark: ['#eee4cf', '#a49686'], tokens: 'text, text-muted', share: '9%' },
      { light: ['#5c52ad'], dark: ['#aba9e9'], tokens: 'info*, hover', share: '5%' },
      { light: ['#a53458'], dark: ['#e598a9'], tokens: 'accent*', share: '5%' },
      { light: ['#98462d', '#206b37', '#725c22'], dark: ['#e19e89', '#87e19b', '#e1c787'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'contrast',
    rating: 7.5,
    haze: false,
    backdrops: [{ id: 'plain', rating: 10 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f0f0f0', sheet: '#ffffff', surface: '#ffffff', fill: '#e0e0e0', text: '#0d0d0d', muted: '#464646', border: '#bebebe', borderStrong: '#868686', info: '#1b585b', accent: '#2b4e93',
      veil: { image: null, landscape: null, ridges: null },
      art: {},
    },
    dark: {
      canvas: '#070707', sheet: '#0f0f0f', surface: '#161616', fill: '#2b2b2b', text: '#f7f7f7', muted: '#b7b7b7', border: '#4d4d4d', borderStrong: '#747474', info: '#87dde1', accent: '#96b2e4',
      veil: { image: null, landscape: null, ridges: null },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#0f0f0f'], tokens: 'app-bg, surface', share: '62%' },
      { light: ['#f0f0f0'], dark: ['#070707'], tokens: 'canvas, sidebar-bg, bg', share: '14%' },
      { light: ['#e0e0e0', '#bebebe'], dark: ['#2b2b2b', '#4d4d4d'], tokens: 'surface-2, border', share: '8%' },
      { light: ['#0d0d0d', '#464646'], dark: ['#f7f7f7', '#b7b7b7'], tokens: 'text, text-muted', share: '10%' },
      { light: ['#1b585b'], dark: ['#87dde1'], tokens: 'info*, hover', share: '3%' },
      { light: ['#2b4e93'], dark: ['#96b2e4'], tokens: 'accent*', share: '3%' },
      { light: ['#a1403d', '#206e38', '#7c5a24'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'cards',
    rating: 8,
    haze: false,
    backdrops: [{ id: 'plain', rating: 9 }, { id: 'wash', rating: 5 }, { id: 'grid', rating: 7 }, { id: 'image', rating: 4 }, { id: 'landscape', rating: 4 }, { id: 'ridges', rating: 5 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#ffffff', sheet: '#f1eae0', surface: '#ffffff', fill: '#faf0e1', text: '#241e18', muted: '#665f55', border: '#e3ddd4', borderStrong: '#c4bdb1', info: '#5b4fb1', accent: '#236478',
      veil: { image: '86%', landscape: '74%', ridges: '75%' },
      art: {},
    },
    dark: {
      canvas: '#22201d', sheet: '#151412', surface: '#262421', fill: '#2e2a23', text: '#ebe7e1', muted: '#a09a90', border: '#3d3932', borderStrong: '#57524a', info: '#aba9e9', accent: '#87c9e0',
      veil: { image: '92%', landscape: '71%', ridges: '74%' },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#262421'], tokens: 'canvas, sidebar-bg, bg, surface', share: '42%' },
      { light: ['#f1eae0'], dark: ['#151412'], tokens: 'app-bg', share: '36%' },
      { light: ['#faf0e1', '#e3ddd4'], dark: ['#2e2a23', '#3d3932'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#241e18', '#665f55'], dark: ['#ebe7e1', '#a09a90'], tokens: 'text, text-muted', share: '7%' },
      { light: ['#5b4fb1'], dark: ['#aba9e9'], tokens: 'info*, hover', share: '5%' },
      { light: ['#236478'], dark: ['#87c9e0'], tokens: 'accent*', share: '5%' },
      { light: ['#9d3d39', '#1f6a36', '#7a5724'], dark: ['#e49b95', '#87e19b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'mountain-snow',
    rating: 8,
    haze: false,
    backdrops: [{ id: 'plain', rating: 9 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#e4f1f4', sheet: '#ffffff', surface: '#ffffff', fill: '#dcf0f4', text: '#112227', muted: '#32454a', border: '#d1e1e5', borderStrong: '#adc2c7', info: '#1f5b69', accent: '#7e4625',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #e4f1f4 90%, transparent), color-mix(in srgb, #e4f1f4 90%, transparent)), var(--t-backdrop-mountain-light)', size: 'auto, cover' } },
    },
    dark: {
      canvas: '#151618', sheet: '#1c1e20', surface: '#232527', fill: '#252b31', text: '#e1e9ed', muted: '#bfcdd6', border: '#303942', borderStrong: '#4a545f', info: '#87cfe0', accent: '#e0a686',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #151618 54%, transparent), color-mix(in srgb, #151618 54%, transparent)), var(--t-backdrop-mountain-dark)', size: 'auto, cover' } },
    },
    main: [
      { light: ['#ffffff'], dark: ['#1c1e20'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#e4f1f4'], dark: ['#151618'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#dcf0f4', '#d1e1e5'], dark: ['#252b31', '#303942'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#112227', '#32454a'], dark: ['#e1e9ed', '#bfcdd6'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#1f5b69'], dark: ['#87cfe0'], tokens: 'info*, hover', share: '5%' },
      { light: ['#7e4625'], dark: ['#e0a686'], tokens: 'accent*', share: '4%' },
      { light: ['#923144', '#1d6032', '#64531e'], dark: ['#e598a1', '#87e19b', '#e1cb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'mountain-sky',
    rating: 9,
    haze: false,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'mountain', rating: 9.5 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#e1eef3', sheet: '#ffffff', surface: '#ffffff', fill: '#ddeef5', text: '#0e222a', muted: '#4e626b', border: '#cfe0e6', borderStrong: '#abc0c9', info: '#20666e', accent: '#a33357',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #0b181d 49%, transparent), color-mix(in srgb, #0b181d 49%, transparent)), var(--t-backdrop-mountain-light)', size: 'auto, cover' } },
    },
    dark: {
      canvas: '#141517', sheet: '#1b1d1f', surface: '#212426', fill: '#252a30', text: '#e1ecee', muted: '#91a0a9', border: '#2e3842', borderStrong: '#46515d', info: '#87d7e1', accent: '#e598a9',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #0b0c11 14%, transparent), color-mix(in srgb, #0b0c11 14%, transparent)), var(--t-backdrop-mountain-dark)', size: 'auto, cover' } },
    },
    main: [
      { light: ['#ffffff'], dark: ['#1b1d1f'], tokens: 'app-bg, surface', share: '56%' },
      { light: ['#e1eef3'], dark: ['#141517'], tokens: 'canvas, sidebar-bg, bg', share: '26%' },
      { light: ['#ddeef5', '#cfe0e6'], dark: ['#252a30', '#2e3842'], tokens: 'surface-2, border', share: '4%' },
      { light: ['#0e222a', '#4e626b'], dark: ['#e1ecee', '#91a0a9'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#20666e'], dark: ['#87d7e1'], tokens: 'info*, hover', share: '4%' },
      { light: ['#a33357'], dark: ['#e598a9'], tokens: 'accent*', share: '4%' },
      { light: ['#97452c', '#206b37', '#715b21'], dark: ['#e19e89', '#87e19b', '#e1c787'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'mountain-glass',
    rating: 7.5,
    haze: false,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'mountain', rating: 8 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#e3eff3', sheet: '#f6fbfd', surface: '#ffffff', fill: '#dceff4', text: '#0d2027', muted: '#31444a', border: '#d0e0e4', borderStrong: '#acc0c6', info: '#804326', accent: '#5244a5',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #e3eff3 90%, transparent), color-mix(in srgb, #e3eff3 90%, transparent)), var(--t-backdrop-mountain-light)', size: 'auto, cover' } },
    },
    dark: {
      canvas: '#121415', sheet: '#1a1c1e', surface: '#202325', fill: '#232a2e', text: '#e4edef', muted: '#b7c7ce', border: '#2d3940', borderStrong: '#44525a', info: '#e0a286', accent: '#aba9e9',
      veil: { image: null, landscape: null, ridges: null },
      art: { mountain: { background: 'linear-gradient(color-mix(in srgb, #121415 80%, transparent), color-mix(in srgb, #121415 80%, transparent)), var(--t-backdrop-mountain-dark)', size: 'auto, cover' } },
    },
    main: [
      { light: ['#f6fbfd'], dark: ['#1a1c1e'], tokens: 'app-bg, surface', share: '54%' },
      { light: ['#e3eff3'], dark: ['#121415'], tokens: 'canvas, sidebar-bg, bg', share: '28%' },
      { light: ['#dceff4', '#d0e0e4'], dark: ['#232a2e', '#2d3940'], tokens: 'surface-2, border', share: '4%' },
      { light: ['#0d2027', '#31444a'], dark: ['#e4edef', '#b7c7ce'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#804326'], dark: ['#e0a286'], tokens: 'info*, hover', share: '4%' },
      { light: ['#5244a5'], dark: ['#aba9e9'], tokens: 'accent*', share: '4%' },
      { light: ['#923240', '#1c5f31', '#62521d'], dark: ['#e5999e', '#87e19b', '#e1cb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'lilac',
    rating: 8.5,
    haze: false,
    backdrops: [{ id: 'plain', rating: 7 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 7 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8.5 }, { id: 'blue-dawn', rating: 8.5 }, { id: 'slate-mist', rating: 8.5 }, { id: 'peach-amber', rating: 8.5 }, { id: 'mint-morning', rating: 8.5 }, { id: 'lavender-cream', rating: 8.5 }, { id: 'violet-dusk', rating: 9.5 }],
    light: {
      canvas: '#eef0fb', sheet: '#fcfcff', surface: '#ffffff', fill: '#eceef9', text: '#14132b', muted: '#21214a', border: '#dcdff0', borderStrong: '#bcc0da', info: '#07283f', accent: '#1c1272',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {},
    },
    dark: {
      canvas: '#12131f', sheet: '#191b2b', surface: '#212438', fill: '#282b42', text: '#e8eaf8', muted: '#a7abc7', border: '#353954', borderStrong: '#4f5475', info: '#9fd5e8', accent: '#aeb6fc',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#fcfcff'], dark: ['#191b2b'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#eef0fb'], dark: ['#12131f'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#eceef9', '#dcdff0'], dark: ['#282b42', '#353954'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#14132b', '#21214a'], dark: ['#e8eaf8', '#a7abc7'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#07283f'], dark: ['#9fd5e8'], tokens: 'info*, hover', share: '5%' },
      { light: ['#1c1272'], dark: ['#aeb6fc'], tokens: 'accent*', share: '4%' },
      { light: ['#a4303f', '#1a664d', '#78531c'], dark: ['#ee9ea9', '#95dcbf', '#e2c38c'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'ember',
    rating: 8.5,
    haze: false,
    backdrops: [{ id: 'plain', rating: 7 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 7 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8.5 }, { id: 'blue-dawn', rating: 8.5 }, { id: 'slate-mist', rating: 8.5 }, { id: 'peach-amber', rating: 8.5 }, { id: 'mint-morning', rating: 8.5 }, { id: 'lavender-cream', rating: 8.5 }, { id: 'violet-dusk', rating: 9.5 }],
    light: {
      canvas: '#f9eef0', sheet: '#fffbfa', surface: '#ffffff', fill: '#f7ebee', text: '#27121e', muted: '#3a1b2f', border: '#eddbe0', borderStrong: '#d6bcc6', info: '#39144f', accent: '#50061f',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {},
    },
    dark: {
      canvas: '#1b1119', sheet: '#241722', surface: '#2e1e2b', fill: '#362433', text: '#f7e9ed', muted: '#c2a7b4', border: '#463143', borderStrong: '#65495f', info: '#f3a2db', accent: '#ffb89a',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#fffbfa'], dark: ['#241722'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#f9eef0'], dark: ['#1b1119'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#f7ebee', '#eddbe0'], dark: ['#362433', '#463143'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#27121e', '#3a1b2f'], dark: ['#f7e9ed', '#c2a7b4'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#39144f'], dark: ['#f3a2db'], tokens: 'info*, hover', share: '5%' },
      { light: ['#50061f'], dark: ['#ffb89a'], tokens: 'accent*', share: '4%' },
      { light: ['#a63027', '#1e6742', '#7f501a'], dark: ['#f6969c', '#9dddb2', '#edd997'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'nocturne',
    rating: 8.5,
    haze: false,
    backdrops: [{ id: 'plain', rating: 7 }, { id: 'wash', rating: 7 }, { id: 'grid', rating: 5 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 7 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8.5 }, { id: 'blue-dawn', rating: 8.5 }, { id: 'slate-mist', rating: 8.5 }, { id: 'peach-amber', rating: 8.5 }, { id: 'mint-morning', rating: 8.5 }, { id: 'lavender-cream', rating: 8.5 }, { id: 'violet-dusk', rating: 9.5 }],
    light: {
      canvas: '#f8f6fe', sheet: '#ffffff', surface: '#ffffff', fill: '#efebf9', text: '#0c0618', muted: '#291848', border: '#cfc6e4', borderStrong: '#8f80b5', info: '#02292f', accent: '#34036b',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {},
    },
    dark: {
      canvas: '#0a0712', sheet: '#100c1a', surface: '#1a1429', fill: '#221a35', text: '#fbf9ff', muted: '#d1c8e1', border: '#3d325a', borderStrong: '#75679c', info: '#43dfea', accent: '#e1beff',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#100c1a'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#f8f6fe'], dark: ['#0a0712'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#efebf9', '#cfc6e4'], dark: ['#221a35', '#3d325a'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#0c0618', '#291848'], dark: ['#fbf9ff', '#d1c8e1'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#02292f'], dark: ['#43dfea'], tokens: 'info*, hover', share: '5%' },
      { light: ['#34036b'], dark: ['#e1beff'], tokens: 'accent*', share: '4%' },
      { light: ['#850f17', '#084c2a', '#643608'], dark: ['#ffb2b7', '#a0f1c4', '#fcde8a'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'gallery',
    rating: 8,
    haze: false,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'wash', rating: 6 }, { id: 'grid', rating: 7 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 7 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f6f6f6', sheet: '#ffffff', surface: '#ffffff', fill: '#f6f6f6', text: '#111111', muted: '#666666', border: '#e3e3e3', borderStrong: '#c8c8c8', info: '#c8643c', accent: '#111111',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {},
    },
    dark: {
      canvas: '#0e0e0e', sheet: '#171717', surface: '#171717', fill: '#1f1f1f', text: '#f1f1f1', muted: '#9a9a9a', border: '#262626', borderStrong: '#3a3a3a', info: '#e8a98a', accent: '#f1f1f1',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#171717'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#f6f6f6'], dark: ['#0e0e0e'], tokens: 'canvas, sidebar-bg, bg', share: '22%' },
      { light: ['#f6f6f6', '#e3e3e3'], dark: ['#1f1f1f', '#262626'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#111111', '#666666'], dark: ['#f1f1f1', '#9a9a9a'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#c8643c'], dark: ['#e8a98a'], tokens: 'info*, hover', share: '5%' },
      { light: ['#111111'], dark: ['#f1f1f1'], tokens: 'accent*', share: '4%' },
      { light: ['#a03f3c', '#0a7a3d', '#7b5824'], dark: ['#e49b95', '#4fd18b', '#e0bb87'], tokens: '', share: '< 1%' },
    ],
  },
  {
    id: 'classic',
    rating: 8,
    haze: false,
    backdrops: [{ id: 'plain', rating: 8 }, { id: 'wash', rating: 6 }, { id: 'grid', rating: 7 }, { id: 'image', rating: 7 }, { id: 'landscape', rating: 6 }, { id: 'ridges', rating: 7 }, { id: 'mountain', rating: 7 }, { id: 'mirror-lake', rating: 8 }, { id: 'sand-dunes', rating: 8 }, { id: 'winter-valley', rating: 8 }, { id: 'mountain-dawn', rating: 8 }, { id: 'blue-dawn', rating: 8 }, { id: 'slate-mist', rating: 8 }, { id: 'peach-amber', rating: 8 }, { id: 'mint-morning', rating: 8 }, { id: 'lavender-cream', rating: 8 }, { id: 'violet-dusk', rating: 8.5 }],
    light: {
      canvas: '#f4f4f4', sheet: '#ffffff', surface: '#ffffff', fill: '#f2f0ec', text: '#1c1b19', muted: '#6b6963', border: '#e6e3dc', borderStrong: '#cfcbc2', info: '#6b6963', accent: '#3c8558',
      veil: { image: '92%', landscape: '85%', ridges: '86%' },
      art: {},
    },
    dark: {
      canvas: '#0b0b0a', sheet: '#0f0f0e', surface: '#262522', fill: '#282724', text: '#ecebe7', muted: '#a09d95', border: '#3a3834', borderStrong: '#4f4d48', info: '#a09d95', accent: '#6bb088',
      veil: { image: '88%', landscape: '61%', ridges: '65%' },
      art: {},
    },
    main: [
      { light: ['#ffffff'], dark: ['#0f0f0e', '#262522'], tokens: 'app-bg, surface', share: '58%' },
      { light: ['#f4f4f4', '#faf9f6'], dark: ['#0b0b0a', '#1c1b19'], tokens: 'canvas, bg', share: '22%' },
      { light: ['#f2f0ec', '#e6e3dc'], dark: ['#282724', '#3a3834'], tokens: 'surface-2, border', share: '5%' },
      { light: ['#1c1b19', '#6b6963'], dark: ['#ecebe7', '#a09d95'], tokens: 'text, text-muted', share: '6%' },
      { light: ['#6b6963'], dark: ['#a09d95'], tokens: 'info*, hover', share: '5%' },
      { light: ['#3c8558'], dark: ['#6bb088'], tokens: 'accent*', share: '4%' },
      { light: ['#c4453c', '#3f8f5f', '#c08a2a'], dark: ['#dd6a62', '#5fae7e', '#d9a64a'], tokens: '', share: '< 1%' },
    ],
  },
]
