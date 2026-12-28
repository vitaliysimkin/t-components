# t-components

Vue 3 бібліотека UI-компонентів із префіксом `T*` (TButton, TInput, TSelect, TDatePicker, TModalBox тощо), написана на TypeScript. Тема (light/dark/auto), tree-shakeable named-exports, Volar-типізація шаблонів «з коробки».

**Live examples / playground:** [vitaliysimkin.github.io/t-components](https://vitaliysimkin.github.io/t-components/)

**Design guidelines:** [DESIGN.md](DESIGN.md) — токени, ролі кольорів, рецепти компонентів. Живі значення: [/design](https://vitaliysimkin.github.io/t-components/design) у playground.

---

## Installation

```bash
npm i @vitaliysimkin/t-components
```

Peer dependencies (їх треба мати у споживача):

```bash
npm i vue @iconify/vue @vueuse/core
# опційно — якщо використовуєш роутер-лінки в TSidebar / інших компонентах
npm i vue-router
```

Підтримувані версії: `vue ^3.5`, `@iconify/vue >=4`, `@vueuse/core >=10`, `vue-router >=4` (optional).

`TCodeEditor` / `TDiffEditor` вантажать CodeMirror динамічно — потрібні лише тим, хто їх використовує (optional peers, `^6`): `codemirror`, `@codemirror/state`, `@codemirror/view`, `@codemirror/theme-one-dark`, `@codemirror/merge` (`TDiffEditor`) і мова, яку обрано: `@codemirror/lang-json` / `lang-markdown` / `lang-xml`.

---

## Usage: global plugin

Найпростіший варіант — зареєструвати всі компоненти глобально:

```ts
// main.ts
import { createApp } from 'vue'
import TComponents from '@vitaliysimkin/t-components'
import '@vitaliysimkin/t-components/style.css'
import App from './App.vue'

createApp(App).use(TComponents).mount('#app')
```

Після цього `<TButton />`, `<TInput />` тощо доступні в шаблонах без імпортів. Volar/TS-підказки працюють одразу — див. секцію [TypeScript / Volar support](#typescript--volar-support).

---

## Usage: tree-shaking (named imports)

Якщо хочеш, щоб у bundle потрапляли лише реально використані компоненти — імпортуй їх іменовано:

```vue
<script setup lang="ts">
import { TButton, TInput, TSelect } from '@vitaliysimkin/t-components'
</script>

<template>
  <TButton>Click</TButton>
  <TInput v-model="value" />
</template>
```

**Trade-off:** треба імпортувати в кожному SFC, де використовуєш. Натомість `app.use(TComponents)` тягне весь registry в bundle, навіть якщо ти юзаєш 2 компоненти. Для невеликих додатків різниця неважлива; для великих — named imports зазвичай дають меншу `main` chunk.

CSS треба підключити один раз у точці входу в обох варіантах — див. нижче.

---

## CSS import

Стилі поставляються одним файлом. Імпортуй його у своєму entry-point:

```ts
import '@vitaliysimkin/t-components/style.css'
```

Цей файл містить base-токени (кольори, відступи, typography) і стилі компонентів. Без нього компоненти будуть виглядати зламано.

---

## Icons

Компоненти малюють іконки через `@iconify/vue`. Іконковий набір розділено на два рівні:

**Core (за замовчанням, ~kB).** Просто імпортуй компоненти — вони працюють із коробки:

```ts
import { TButton } from '@vitaliysimkin/t-components'
```

Curated-набір `ticon:*` (дефолтні іконки компонентів + fallback `ticon:missing`) реєструється автоматично. Жодного мережевого запиту, нічого додатково підключати не треба.

**Optional offline `system-uicons` (opt-in).** Якщо хочеш малювати будь-які `system-uicons:*` імена офлайн (без запиту до `api.iconify.design`), підключи важкий набір один раз на старті застосунку:

```ts
// main.ts — один раз
import '@vitaliysimkin/t-components/icons'
```

Цей імпорт реєструє весь `system-uicons` набір (і включає `ticon:*`, тож самодостатній). Core-бандл його НЕ тягне — платиш за нього лише якщо явно імпортуєш.

**Невідомі імена.** Якщо передати неіснуюче/незареєстроване ім'я іконки, `<TIcon>` (і всі компоненти на його основі) намалює помітний `ticon:missing` гліф з підказкою (`title`), а не порожнечу — щоб одруківки й незареєстровані імена одразу впадали в око. Реєструй набори іконок (`addIcon`, `addCollection`, `@vitaliysimkin/t-components/icons`) до `app.mount()`: `<TIcon>` не завантажує іконки з мережі й не перемальовується, коли ім'я зареєстровано пізніше.

## Markdown

`TMarkdown` — окрема частина пакета (у core-бандл не входить, глобально не реєструється). Без залежностей; весь текст спершу екранується, посилання — лише `http(s)://`, `/…`, `#…`. Стилі `.t-markdown` — у загальному `style.css`.

```ts
import { TMarkdown, renderMarkdown } from '@vitaliysimkin/t-components/markdown'
```

## Code editor

`TLogView` — окрема частина пакета (у core-бандл не входить, глобально не реєструється): перегляд логу лише для читання на CodeMirror з підсвіткою записів log4net / NLog і пошуком (Ctrl+F: регістр, regex, ціле слово, «лише рядки зі збігами»). Потрібні ті самі optional peers CodeMirror, що й для `TCodeEditor`. Пошук працює у Web Worker і зупиняється через дві секунди; якщо застосунок має CSP, дозвольте `worker-src blob:`, інакше пошук іде на сторінці без обмеження часу.

```ts
import { TLogView } from '@vitaliysimkin/t-components/code-editor'
```

---

## Theme (light / dark / auto)

Бібліотека керує темою через класи `html.dark` і `html.light` на `<html>` — переключення робиться через composable `useTheme()`:

```vue
<script setup lang="ts">
import { useTheme } from '@vitaliysimkin/t-components'

const { currentTheme, applyTheme } = useTheme()
// currentTheme: Ref<'light' | 'dark' | 'auto'>
</script>

<template>
  <select v-model="currentTheme">
    <option value="light">Light</option>
    <option value="dark">Dark</option>
    <option value="auto">Auto (system)</option>
  </select>
</template>
```

### Колірні набори

Незалежно від світлої/темної теми можна обрати колірний набір (тло, текст, акцент і статуси) атрибутом `data-t-theme` на `<html>`:
`studio` (за замовчуванням, коли атрибута немає), `aurora`, `mono`, `paper`, `graphite`, `dim`, `harbor`, `sage`, `dusk`, `contrast`, `cards`, `classic` (теплі нейтральні, зелений акцент). Список із кольорами для превʼю — `T_THEMES`.

```ts
document.documentElement.dataset.tTheme = 'graphite'
```

За замовчанням режим `auto` — підхоплюється `prefers-color-scheme`. Вибір зберігається в `localStorage` під ключем `theme`; невідоме значення під цим ключем означає `auto`. Якщо `localStorage` недоступний, вибір діє до перезавантаження сторінки.

### FOUC (flash of unstyled content)

Тема застосовується під час завантаження модуля бібліотеки — якщо це важливо уникнути «миготіння» на першому рендері, додай inline-скрипт у `<head>` *до* завантаження JS-бандла, щоб виставити клас наперед:

```html
<script>
  (function () {
    var t
    try { t = localStorage.getItem('theme') } catch (e) {}
    var dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.add(dark ? 'dark' : 'light')
  })()
</script>
```

---

## Компоненти (короткий перелік)

Форми: `TButton`, `TButtonGroup`, `TToggleButton`, `TInput`, `TTextarea`, `TSelect`, `TFilterPill`, `TPeriodPill`, `TEntityPicker`, `TRadioGroup`, `TSwitch`, `TTag`, `TDateInput`, `TTimeInput`, `TDateTimeInput`, `TTimePicker`, `TDatePicker`, `TCodeEditor`, `TCopyField`, `TCopyChip`, `TCopyButton`.

Навігація / лейаут: `TLink`, `TTabs`, `TSidebar`, `TNavList`, `TBreadcrumbs`, `TDropdown`, `TMenu`, `TActionBar`, `TAppBar`, `TTooltip`, `TInfoTip`, `TSplitPane`, `TAvatar`, `TAvatarGroup`, `TMetaStrip`, `TSectionTitle`, `TSaveBar`.

Стани й дані: `TDot`, `TEmpty`, `TSkeleton`, `TBanner`, `TDescriptionList`, `TStat`, `TMeter`, `TSteps`, `TImageThumbs`, `TMessageThread`, `THighlight`.

Таблиці: `TTable`, `TDataTable` (таблиця з джерелом даних: масив або асинхронна функція сторінки, колонки, пейджер, стани завантаження / порожньо / помилка, `refresh()`, збережені сортування, ширини й закріплені колонки під `storageKey`, `fill` — рядки прокручуються всередині, заголовок і пейджер на місці), `TPager` (нижній рядок списку), `TSubList` (список у картці на `TTable`). Рецепт таблиць у застосунках t-platform: [`docs/tables.md`](https://github.com/vitaliysimkin/t-platform/blob/main/ui/packages/ui/docs/tables.md) у t-platform.

Логи: `TLogPane`, `TLogView` (з `@vitaliysimkin/t-components/code-editor`).

Файли: `TPathCrumbs`, `TFileTree`.

Текст: `TMarkdown` (з `@vitaliysimkin/t-components/markdown`).

Розклад: `TScheduleSentence` (з `@vitaliysimkin/t-components/schedule`, див. нижче).

Оверлеї / сповіщення: `TModalBox`, `TModalBoxHost`, `TInputModalBox`, `TConfirmDialog`, `TPromptDialog`, `TDialogBody`, `TDrawer`, `TNotifications`.

Функції: `formatValue`, `copyText`, `useScrollFade`, `compareValues`, `isNavItemActive`.

Живі приклади кожного — в [playground](https://vitaliysimkin.github.io/t-components/).

### TScheduleSentence

Окрема частина пакета (у core-бандл не входить, глобально не реєструється). Розклад, який читають і правлять як одне речення: «On weekdays at 10:00 · Kyiv (Europe/Kyiv), UTC+02:00». Кожна частина речення — кнопка з власним поповером; «+» додає частину (ще один час, інші дні зі своїм часом, початок, кінець, пропущені дати).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TScheduleSentence, toCrons, fromCrons, type TScheduleValue } from '@vitaliysimkin/t-components/schedule'

const schedule = ref<TScheduleValue | null>(fromCrons(['0 10 * * 1-5'], 'Europe/Kyiv'))
// на бекенд: toCrons(schedule.value) → { crons, timeZone, outside, extended }
</script>

<template>
  <TScheduleSentence v-model="schedule" locale="uk" optional />
</template>
```

- `v-model`: `TScheduleValue | null` — `{ rules, timeZone, start?, end?, skip? }`; `null` = без розкладу (лише з `optional`). Правило: `week` (кожні `every` тижнів у `days` о `times`), `month` (дата, останній день, n-й / останній день тижня), `interval` (кожні N хвилин / годин у вікні `from`–`to` у `days`), `cron` (cron без форми речення, як є).
- Пропи: `variant` (`plain` — без рамки, за замовчуванням; `input` — рамка `TInput`), `locale` (`en` | `uk`), `messages` (перевизначення текстів), `readonly` (просте речення без кнопок, напр. з календаря; `source` — назва джерела після речення), `disabled`, `optional`, `nextRuns` (наступні запуски біля правого краю, підказка при наведенні — наступні 5 у поясі розкладу: `text` — приглушений текст «Next: Mon 8 Dec, 15:00», `icon` — іконка, `auto` (за замовчуванням) — текст, коли контрол не вужчий за 36rem (ResizeObserver), інакше іконка, `none` — без них; не показуються з `disabled` і без запусків; екранні читачі отримують їх через `aria-describedby`), `defaultTimeZone`, `timeZones`, `zoneName`, `error`.
- Пояс у реченні короткий (`Kyiv, UTC+2`); повна назва з IANA-id і зсувом — у підказці, `aria-label` і списку поясів. Дні тижня з власним часом — окремі частини речення: «On Mondays at 15:00 and Wed–Fri at 11:00»; день, обраний в одній частині, переходить туди з іншої.
- `toCrons(value)` дає 5-польові crons (Cronos `CronFormat.Standard`; `extended` — є `L` / `#`) і `outside` — що crons не несуть і має застосувати бекенд: `everyNWeeks` (кожні N тижнів від тижня `start`), `start`, `end` (дата або кількість запусків від `start`), `skip`. `fromCrons(crons, timeZone)` читає crons назад; cron без форми речення лишається правилом `cron`. `nextRuns(value, n)` — наступні запуски з урахуванням DST; `describeSchedule(value, SCHEDULE_MESSAGES.uk)` — речення текстом (для списків, листів, екранних читачів).
- Зміна поясу зберігає настінний час (10:00 лишається 10:00 у новому поясі). Час у прогалині DST спрацьовує в кінці прогалини, двічі повторений — у перший раз.

---

## TypeScript / Volar support

Підказки по `T*`-компонентах у `.vue`-шаблонах споживача (autocomplete тегів, типи `props`/`emits`, `Ctrl+Click` до визначення) працюють із коробки після встановлення пакета й підключення плагіна в `main.ts` — без додаткових `shims.d.ts` та без імпортів типів. Якщо у VSCode підказки не з'явились після оновлення версії — `Vue: Restart Vue Server` через Command Palette.

---

## Peer dependencies — чому саме такі

- **`vue ^3.5`** — власне фреймворк.
- **`@iconify/vue`** — обов'язковий: всі компоненти малюють іконки через `<Icon />` з iconify. Щоб не дублювати іконкові пакети в bundle і не нав'язувати конкретний набір — винесено в peer.
- **`@vueuse/core`** — обов'язковий: використовується всередині TDatePicker, TDropdown, TModalBox тощо (`useEventListener`, `onClickOutside`, `useElementBounding`, ...). Peer, щоб не роздвоювати реактивну бібліотеку в споживача.
- **`vue-router`** — **optional**. Потрібен лише якщо `TSidebar`/інші навігаційні компоненти викликаються з `<router-link>`-логікою. Якщо не потрібен — просто не встановлюй.

---

## SSR caveats

Повна SSR-підтримка **наразі не гарантується**. Конкретні місця, які читають браузерне середовище:

- `useTheme` — читає `localStorage` і `window.matchMedia` (на модулі, під `typeof window !== 'undefined'` guard'ами, але все одно модуль має module-level state).
- `useNotifications` — module-level реактивний store, створюється один на процес.
- `modalManager` / `useModalManager` — module-level singleton-state для стеку модалок.

Для пурового SSR (Nuxt з `ssr: true` без client-only wrapping) ці composables можуть поводитися неочікувано: шарений стан між запитами, `hydration mismatch` через тему тощо. Якщо потрібен SSR — використовуй компоненти в `<ClientOnly>` або еквіваленті, або чекай окремого релізу з SSR-safe рефакторингом.

---

## Публікація нової версії

Налаштовано через GitHub Actions — публікація відбувається автоматично при пуші git-тегу `v*`.

### Реліз однією командою

```bash
npm run release:patch   # 0.2.0 → 0.2.1
npm run release:minor   # 0.2.0 → 0.3.0
npm run release:major   # 0.2.0 → 1.0.0
```

Команда: піднімає версію в `package.json`, створює комміт + git-тег, пушить комміт і тег на GitHub. Далі workflow [.github/workflows/release.yml](.github/workflows/release.yml) збере пакет і опублікує його в npm.

### Одноразове налаштування (вже зроблено)

Публікація використовує **npm Trusted Publishing (OIDC)** — токен не потрібен. Довіра налаштована на npmjs.com: *Package → Settings → Publishing access → Trusted Publisher* (GitHub Actions, repo `vitaliysimkin/t-components`, workflow `release.yml`).

Після цього достатньо `npm run release:patch` — все інше зробить CI.
