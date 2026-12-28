# Changelog

Всі значущі зміни в цьому проєкті документуються тут.

Формат базується на [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), версіонування відповідає [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.20.0] - 2026-12-28

### Added
- `TLogView`: проп `searchTimeoutText` — текст, коли пошук зупинено, бо він триває понад дві секунди.
- Іконки `ticon:chevron-up`, `ticon:chevron-down`, `ticon:close-thin`, `ticon:plus`, `ticon:search`, `ticon:scale-contract`, `ticon:scale-extend`.

### Changed
- `TLogView`: пошук працює у Web Worker, тож сторінка не завмирає на складному виразі чи великому лозі. Якщо політика сторінки (CSP) обмежує worker-и, додайте `worker-src blob:`; без цього пошук працює на сторінці, як раніше.
- З джерел прибрано зображення, яке ніде не використовувалося; пакет і тло `ridges` не змінилися.

### Fixed
- Бібліотека завантажується, коли `localStorage` недоступний (дані сайту заблоковано, сторінка в ізольованому фреймі); тема й рух, вибрані користувачем, діють і тоді, коли їх не вдалося зберегти.
- `useTheme`: невідоме значення під ключем `theme` означає `auto`, а не світлу тему. Inline-скрипт у README перевіряє його так само.
- `TMarkdown`: довгі рядки з незакритими позначками чи довгими пробілами показуються без затримки. U+2028 і U+2029 тепер завершують рядок.
- `TMarkdown`: адреса посилання лишається такою, як написана, коли в ній є `__`, `*`, `~~` або зворотні лапки; цитати, глибші за 50 рівнів, показуються текстом; символ NUL у тексті ігнорується.
- `TLogView`: пошук іде по кожному рядку окремо, тож лічильник, кроки між збігами, підсвітка і «лише рядки зі збігами» показують одне й те саме: `^` і `$` означають початок і кінець рядка. Вираз більше не збігається через перенос рядка.
- `TLogView`: «ціле слово» знаходить слова будь-якою абеткою, зокрема кирилицею, і терміни, що починаються чи закінчуються символом (`[12]`, `error:`).
- `TLogView`: рядок на кілька тисяч символів більше не вимикає кольори всього логу.
- `TInput`, `TSelect`, `TTree`, `TFilterPill`, `TEntityPicker`, `TModalBox`: власні кнопки та стрілки малюються вбудованим набором `ticon:*`, тож без `@vitaliysimkin/t-components/icons` більше немає гліфа «Missing icon». Вигляд не змінився.

## [1.19.0] - 2026-12-22

### Added
- `TDataTable`: діапазон у пейджері («1–50 of 2410») — кнопка, що відкриває вибір рядків на сторінці: 25, 50, 100, 200; вибір зберігається під `storageKey` (`<key>.pageSize`). У `TTable` це `pageSizes` і `v-model:page-size`, у `TPager` — `limits` і `v-model:limit`.
- `TDataTable` і `TTable` на всю висоту (`fill`): м'яка тінь біля верхнього чи нижнього краю, за яким є ще рядки.

### Changed
- `TPager`, `TTable`, `TDataTable`: коли відома загальна кількість, замість «Page 1» — номери сторінок `‹ 1 2 3 … 49 ›`.

## [1.18.0] - 2026-12-20

### Added
- `TTable`, `TDataTable`: `resizable: false` у колонці — користувач не змінює її ширину, вона завжди має свою `width` (px).

### Fixed
- `TTable`: закріплені колонки мають той самий фон, що й решта рядка, на будь-якій підкладці (на скляному аркуші вони були іншого кольору); вміст, що проходить під ними, розмивається.

## [1.17.0] - 2026-12-20

### Added
- `TTable`, `TDataTable`: закріплені колонки. `pin: 'left' | 'right'` у колонці тримає її біля свого краю, коли решта гортається вбік; закріплені стоять скраю незалежно від місця в масиві, а слот `row-actions` липне разом із закріпленими праворуч. Поки під закріпленими є схований вміст, їхній край має тінь (`--t-table-pin-shadow`, `--t-table-pin-shadow-size`).
- `TTable`, `TDataTable`: проп `pinnable` дає користувачу закріплювати колонки самому: шпилька в заголовку під курсором (контурна — не закріплено, залита — закріплено; підписи `pinLabel`, `unpinLabel`), вибір — у `v-model:pinned` (`TTablePinned`), `TDataTable` зберігає його під `<storageKey>.pinned`. Колонка з `pinnable: false` лишається такою, як задано в `pin`.
- `TTable`, `TDataTable`: проп `pinFrom` — ширина таблиці в px, нижче якої нічого не закріплено.
- `TTable`, `TDataTable`: проп `rest="before-last"` ставить вільне місце перед останньою колонкою, тож вона стоїть скраю без закріплення.
- Іконки `ticon:pin` і `ticon:pin-filled`.

### Changed
- Ліміт розміру всього пакета 61 → 62 KB (закріплені колонки `TTable`).

## [1.16.1] - 2026-12-16

### Fixed
- `TTable` на всю висоту (`fill`) більше не зсуває прокрутку, коли рядки оновлюються.

## [1.16.0] - 2026-12-15

### Added
- `TPeriodPill`: проп `time` додає час у «Свій період» (`from` і `to` як `YYYY-MM-DDTHH:mm`, обидві хвилини включно); підписи `fromLabel`, `toLabel`, `applyLabel`.

### Changed
- Ліміт розміру всього пакета 60 → 61 KB (час у `TPeriodPill`).

### Removed
- `colors.css`: 61 відтінок сирої палітри, яких ніхто не використовує: `--t-terra-0,1,8,9`; усі `--t-oc-gray-*`; `--t-oc-blue-0,1,3,6,8,9`; `--t-oc-red-*`, крім `5`; `--t-oc-teal-0,1,3,6,8,9`; `--t-oc-green-*`, крім `4`; `--t-oc-yellow-*`, крім `5`; `--t-oc-orange-*`, крім `5` і `8`. Відтінки акцентів лишаються.

### Fixed
- `TTable`, `TDataTable` — після кнопок слота `row-actions` більше не з'являється зайве «…».
- `TMenu` — іконки пунктів не стискаються поруч із довгим підписом чи підказкою (`hint`).
- `TTable` на всю висоту (`fill`, у `TDataTable` типово) з прапорцями рядків — у вікні, що відкривається з анімацією масштабу, кнопки слота `row-actions` більше не виходять за край: ширини колонок не залежать від анімації.

## [1.15.0] - 2026-12-15

### Added
- Експорт `copyText` (копіювання в буфер, `true` — вдалося), `TConfirmDialog` і `TPromptDialog`; обидва діалоги реєструє і плагін.
- Типи `TStatusTone` (`info`, `success`, `warning`, `danger`) і `TTone` (ще `neutral` і `accent`) — єдині назви тонів. Типи, оголошені у файлах компонентів, експортуються всі.
- `TDateInput`: проп `format` (`(date: Date) => string`) — вигляд дати в полі; з `editable` дату вводять як `DD.MM.YYYY`.
- `TDatePicker`: пропи `prevLabel` і `nextLabel` (`aria-label` стрілок); `TDateInput` і `TDateTimeInput` передають їх, `weekdayNames` і `monthNames` у календар.
- Колірний набір `classic` («Класичний», зелений акцент) у `T_THEMES` і `data-t-theme="classic"`. Зі старою платформою (t-platform 3.x до оновлення) збережений теракотовий `classic` стає зеленим, а у списку стилів адміністратора ця назва стоїть двічі; з новою платформою повтору немає.
- Токени `--t-font-size-micro` (11px), `--t-font-size-display` (24px), `--t-line-height-reading` (1.6), `--t-field-edge`, `--t-field-edge-hover`.
- Атрибут `data-t-dirty` на полі або довкола нього: смужка незбереженого значення.
- Скляні заливки полів, перемикача, segmented-доріжки й випадних списків під `data-t-glass`.
- `TMenu` — рядки меню для панелі `TDropdown`: `items` (`TMenuItem`: `id`, `label`, `icon`, `dot`, `hint`, `selected`, `disabled`, `danger`, `separator`, `children`), подія `select`, `selectable` (вибір одного пункту, з `multiple` — кількох), підменю на місці меню з рядком «назад» (`backLabel`), слот `item`, `ariaLabel`; стрілки, Home і End.
- `TDropdown` — проп `block` (на всю ширину контейнера); стрілки на кнопці переводять фокус у відкрите `TMenu`.
- `TActionBar` — проп `moreLabel` (`aria-label` кнопки «⋯», за замовчуванням `More`).
- `TDialogBody` — вміст діалогу з одним рядком кнопок: `size` (`small` 460, `medium` 560, `large` 880 px), `submitText`, `cancelText`, `busy`, `submitDisabled`, `error` (банер `TBanner` внизу, одразу над кнопками), `danger`, `compact`; слоти `default`, `footer`, `start`, `more`. Enter у полі надсилає форму.
- `TDrawer` — вікно по центру поверх сторінки: `title`, `subtitle`, `width`, `closeLabel`, `closeHint`; слоти `head`, `subtitle`, `default`, `footer`; подія `close`.
- `TModalBox` — слоти `title-extra` і `header-actions` (у `modalManager.openModal` — компоненти `titleExtra`, `headerActions`); назви кнопок вікна `closeLabel`, `minimizeLabel`, `restoreLabel` (також у `TModalBoxHost`).
- `TConfirmDialog` — `subject`, `details`, `requireText`, `requireLabel`, `requireHint`, `danger`, `busy`, `error`, слоти `default` і `start`; перші пʼять приймає і `useDialog().confirm`.
- `openInputModal` — `submitLabel`, `cancelLabel`; тип поля `switch` (старе `swtich` працює далі).
- `TToggleButton`: одна кнопка на два стани; показує іконку й слово поточного стану, підказка каже, що зробить клік.
- `TLink`: акцентне посилання (`to` або `href`, `external`, `icon`).
- `TButtonGroup`: `tone` в опції (колір, коли її вибрано); стрілки, Home і End переходять між опціями, в одиночному виборі разом зі значенням.
- `TRadioGroup` — вибір одного або (`multiple`) кількох значень: `options` (`TRadioOption`: `value`, `label`, `description`, `mark`, `disabled`), `variant` (`list`, `tile`), `ariaLabel`, `disabled`, слот `option`. Вибір одного: стрілки, Home і End змінюють значення, з `manual` лише переводять фокус (вибирають Space, Enter і клік); у `TFormField` без `ariaLabel` бере його підпис і помилку; клік по вибраному надсилає те саме значення ще раз.
- `TInput` — слоти `prefix` і `suffix` (текст і кнопки всередині рамки), проп `iconTone` (колір іконок).
- `TTextarea` — проп `frameless` (без рамки й тла).
- `TSwitch` — проп `block` (на всю ширину, підпис і перемикач по краях).
- `TDot` — крапка стану: `tone`, `pulse`, `size`, `label`.
- `TAvatarGroup` — стопка аватарів: `items`, `max` (решта — «+N»), `size`.
- `TSkeleton` — заглушка на час завантаження: `shape` (`blocks`, `grid`, `list`, `table`, `form`), `count`, `label`.
- `TBanner` — смуга попередження: `tone`, `dismissible`, `dismissLabel`, слоти `default` і `action`, подія `dismiss`.
- `TDescriptionList` — список «назва: значення»: `items`, `layout` (`columns`, `ends`), `striped`, `size`, слоти `label`, `value`, `default`.
- `TStat` — число з підписом (`size`, слот `trend`); `TMeter` — смужка з `value`, `max`, `tone` або кількома `parts`.
- `TSteps` — кроки: стани `pending`, `active`, `done`, `failed`, `skipped`, `variant` (`pills`, `list`, `dots`), `stateLabels`.
- `TSectionTitle` — заголовок розділу: `level` (`block`, `part`, `label`), `tag`, слот `actions`.
- `TSaveBar` — смуга збереження: `dirty`, `busy`, `saveDisabled`, `error`, `count`, `saveLabel`, `discardLabel`, `statusText`, події `save` і `discard`.
- `TAvatar` — `size` числом, `mini`, `xlarge`; `color`, `tone="unknown"`, `icon`, `lazy`, слот замість ініціалів.
- `TTag` — `tone`, `outline="dashed"`, `dot`, `pulse`, `overlay`, `size="mini"`, `removeLabel`.
- `TEmpty` — `title`, `tone`, `retry` (подія `retry`), `retryLabel`, `inline`, `compact`.
- `TCard` — `variant` (`outline`, `island`, `plain`), `padding` (`none`, `small`, `default`), слоти `title` і `actions`; тінь `island` задає `--t-island-shadow`.
- `TMetaStrip` — `formatTime`.
- `TNotifications` — `dismissLabel`; `useNotifications().danger()` і вид `danger` (`error` — його синонім).
- `TNavList`: бічний список переходів із рядком, як у `TSidebar`: `items`, `active` (без нього вирішує поточний маршрут), `groups`, слот `item`, подія `select`.
- `isNavItemActive` і тип `TNavItem`: одна перевірка активного пункту для `TSidebar`, `TBottomNav` і `TNavList`.
- `TSplitPane`: `unit="ratio"` (частка 0..1 замість px), `scroll="page"` (панелі прокручуються разом зі сторінкою, ручка лишається у вікні), `variant="hidden"` (межу видно лише під курсором, у фокусі й під час перетягування).
- `TPager` — нижній рядок списку (`offset`, `limit`, `total`, `hasMore`, `count`, `loading`, тексти, слот `range`, подія `update:offset`); його ж малює `TTable`.
- `TSubList` — список у картці на `TTable`: `rows`, `rowKey`, `columns`, `to`, `limit`, `emptyText`, `moreLabel`, слоти `lead` і `cell-<key>`.
- `TTable` і `TDataTable` — пропи `cards` (картки на телефоні, слот `card`), `wrap` (рядки переносяться у вузькому місці), `clickable`, `frameless`, `rowActions` зі слотом `row-actions`, `truncate` у колонці; тексти `loadingText`, `emptyText`, `selectAllLabel`, `deselectAllLabel`, `selectRowLabel`, `pagesLabel`, `ofText`.
- `compareValues(a, b, direction?)` — порівняння, яким сортують таблиці.
- `formatValue`: один формат чисел, грошей, розміру й тривалості (`number`, `money`, `bytes`, `duration`; `locale`, `digits`); без значення «—».
- `TCopyButton`: кнопка копіювання (іконка або напис; `value` або `getValue`, зокрема з promise); 1,5 с показує позначку «Copied» і повідомляє її читачам екрана.
- `THighlight`: підсвічує знайдені слова в тексті одним кольором.
- `useScrollFade`, `attachScrollFade`, `vScrollFade`: згасання краю прокрутки, за яким є ще вміст.
- `TImageThumbs`: мініатюри зображень двох розмірів, з посиланням і кнопкою «прибрати».
- `TMessageThread`: розмова бульбашками з автором, часом і стороною; вміст у слотах `body`, `footer`, `author`.
- `TTree`: прапорці (`selectable="checkbox"`, `v-model:checkedKeys`, `isDisabled`; стан батька з дітей), слот `row` у кінці рядка, клавіатура (стрілки, Home, End, пробіл, Enter), `expandLabel` і `collapseLabel`.
- `TFilterPill` — пігулка фільтра: `label`, `icon` або `dot`, `value`, `active`, `options`, `multiple`, `searchable`, `load` (пошук на сервері; `options` разом із ним — сталі рядки вгорі), `allLabel`, `summary`, `removable`, слот із власним вмістом.
- `TPeriodPill` — фільтр періоду: готові періоди (`presets`, `default`) і «свій період» із календарем; значення `{ preset }` або `{ from, to }` (обидва дні включно), `formatDate`.
- `TEntityPicker` — вибір пов'язаного запису: `mode` (`single`, `filter`, `multi`, `readonly`), `items` або `load`, `storageKey` (найчастіші вгорі), `create` (подія `create`), `avatarColor`.
- `TSelect` — `multiple` (модель — масив), `summary`, `tags`, `removeLabel`; слоти `panel` (власний вміст панелі) і `value`; події `open` і `close`.
- Пункти `TSelect` і `TFilterPill` — ключі `icon`, `dot`, `disabled`, `avatar` (фото, `''` — ініціали), `avatarColor`.

### Changed
- `TDateInput`, `TTimeInput`, `TDateTimeInput`: типові тексти англійською (`DD.MM.YYYY`, `HH:mm`, `DD.MM.YYYY HH:mm`, `Done`). Застосунки без платформи мають передати свої `placeholder` і `doneLabel`.
- `TDatePicker`: назви днів і місяців типово англійською, а не мовою браузера; свої передають `weekdayNames` і `monthNames`.
- `TDatePicker`: цифри однакової ширини.
- Стани полів однакові в `TInput`, `TTextarea` і `TCodeEditor`: рамка з контрастом від 3:1, фокус кільцем 2px зовні поля, вимкнене поле пунктирне й сіре замість прозорого. Поле «лише для читання» без рамки й тла, крім `TSelect`, полів дати й часу та `TCopyField`.
- `TActionBar` — меню «⋯» малює `TMenu`; клас рядка «назад» `.t-action-bar__back` замінено на `.t-menu__back`.
- `TConfirmDialog`, `TPromptDialog`, `TInputModalBox` побудовані на `TDialogBody`: головна кнопка акцентна (також для `success`), червона лише для `danger`. Поля `TInputModalBox` — на `TFormField`.
- `TTabs variant="segmented"` і `TButtonGroup mode="segmented"` мають один вигляд: висота й заокруглення за розміром, вибраний сегмент з акцентним текстом і легким акцентним тлом.
- `TLogView`: перемикачі пошуку на `TToggleButton`.
- `TInput`, `TTextarea`: текст помилки того самого розміру, що в `TFormField`.
- `TCodeEditor`: підпис малює `TFormField`.
- `TScheduleSentence`: вибір повтору на `TRadioGroup`; кружечки — одна зупинка Tab, стрілки, Home і End переводять фокус, вибирають Space, Enter і клік.
- `TScheduleSentence`: календарі беруть дні, місяці й назви стрілок із `locale` і `messages` (`monthNames`, `previous`, `next`).
- `TSidebar`: типові тексти `toggleLabel` англійською (`Expand`, `Collapse`, `Pin`); застосунки без платформи мають передати свої.
- `TSidebar`: шпилька на `TToggleButton`.
- Вкладений `TSplitPane` не має відступу й тла, а панель, яку він заповнює, — рамки.
- `TTable` — прапорці малює `TCheckbox`, цифри однакової ширини, завантаження — скелет `TSkeleton` (`loadingText` — його назва для читача екрана; слот `loading` працює як раніше).
- `TDataTable` — помилка з кнопкою повтору на `TEmpty`.
- `TTable`, `TDataTable` — сортування на клієнті ставить порожні значення в кінець в обох напрямках.
- `TCopyField` і `TCopyChip` показують ту саму позначку «скопійовано», що й `TCopyButton`.
- `TFileTree` малює рядки через `TTree`: у порядку Tab один рядок, між рядками ведуть стрілки; кнопка смуги на `TToggleButton`.
- Пакет з кількох компонентів не тягне діалогів і списків вибору, яких не бере: `TButton` і `TInput` разом 3,6 KB замість 6,4. Ліміти розміру: весь пакет 44 → 60 KB, розклад 24 → 25 KB, стилі 60 → 64 KB (нові компоненти).

### Fixed
- `TDropdown` — Escape закриває лише останню відкриту панель і не доходить до діалогу під нею; фокус із панелі повертається на кнопку.
- `TModalBox`: дотик до кнопок у шапці вікна спрацьовує на сенсорному екрані.
- `TLogPane` відкривається на останньому рядку.
- `TSplitPane`: вкладений роздільник більше не бере розмір, напрям і підсвічування зовнішнього.
- `TTable` — під закріпленою шапкою не просвічують рядки в наборах із прозорою поверхнею.
- `TInput`: `id` стоїть лише на полі, а не ще й на обгортці, тому клік по підпису `TFormField` ставить фокус у поле.
- `TSelect` — вибраний пункт не втрачає акцентного тла, коли він активний; у режимі `valueMode="value"` з `loadOptions` вибране зберігає підпис, коли наступна відповідь сервера його не містить.

## [1.14.0] - 2026-12-11

### Added
- `TActionBar` — підменю: пункт `TActionBarItem` з `children` у меню «⋯» відкриває свої пункти на місці меню, з рядком «назад» (назва групи, `aria-label` — проп `backLabel`, за замовчуванням `Back`); меню знову відкривається з верхнього рівня. `action` тепер необовʼязковий (пункт із `children` його не має); пункт меню закриває меню перед своєю дією.

## [1.13.0] - 2026-12-07

### Added
- `TScheduleSentence` (`@vitaliysimkin/t-components/schedule`) — розклад одним реченням із правкою кожної частини в поповері; `v-model` `TScheduleValue | null`, функції `toCrons`, `fromCrons`, `nextRuns`, `describeSchedule`.
- `TTable` у фіксованій розкладці (після першої зміни ширини або з `fill`): порожня остання колонка забирає решту ширини, тож зміна ширини колонки змінює лише її; ширша за область таблиця прокручується вбік, заголовок рухається разом із рядками. `fill`: колонки без ширини від користувача отримують ширину в px, яку браузер дає їм разом із заголовком (не менше за заголовок і найширшу клітинку), тож заголовок і рядки не накладаються навіть із шириною `1%`.
- `TTable` — подія `row-dblclick` (`row`, `index`) на подвійний клік по рядку; `TDataTable` передає її далі.
- Тла — пʼять варіантів `mountain-dawn` (власна робота, CC0, світла й темна SVG у `dist/backdrops/<id>/`, як інші власні картинки: розмиття, вуаль `--t-backdrop-veil-picture`, `cover`, у кожному наборі): `blue-dawn` (Блакитний світанок), `slate-mist` (Сизий туман), `peach-amber` (Персиково-бурштиновий), `mint-morning` (Мʼятний ранок), `lavender-cream` (Лаванда й крем).
- Смуги прокрутки для всіх областей (світла й темна теми): пігулка 4px кольору чорнила набору без доріжки; токени `--t-scrollbar-size`, `--t-scrollbar-inset`, `--t-scrollbar-radius`, `--t-scrollbar-thumb`, `--t-scrollbar-thumb-hover`.
- `TDataTable` — таблиця, привʼязана до джерела даних: `source` (масив, `ref` масиву або `async (q: TDataQuery) => TDataPage` — `{ offset, limit, sort }` → `{ items, total?, hasMore? }`), `columns`, `rowKey`, `pageSize` (50), `storageKey` (сортування й ширини колонок у `localStorage` під `<storageKey>.sort` і `<storageKey>.widths`), `fill` (за замовчуванням увімкнено), `resizable` (увімкнено), стани завантаження, порожній (`emptyText`, слот `empty`) і помилки (`errorText`, кнопка `retryLabel`), `refresh()` через `ref`; нове `source` (інші фільтри) знову завантажує сторінку 1; масив сортується й ділиться на сторінки на клієнті, функція — на сервері; слоти `cell-<key>`, `header-<key>`, `expanded`, `range`, `loading`; решта пропів і подій `TTable` передається далі. Типи `TDataQuery`, `TDataPage`, `TDataSource`.
- `TTable` — проп `fill`: таблиця заповнює висоту батька, рядки прокручуються всередині, рядок заголовка й пейджер на місці, вертикальна смуга прокрутки лише вздовж рядків; токен `--t-table-radius` (радіус кутів, за замовчуванням `--t-radius-large`).
- Вкладений радіус: `--t-radius-nested` = max(0, `--t-nest-radius` − `--t-nest-gap`), перераховується на елементі з `data-t-nest` (заокруглений контейнер задає свій радіус і відступ до вмісту).
- Зручні таблиці: `data-t-table-size="comfortable"` на `<html>` — рядки й заголовок 36px, шрифт за замовчуванням, відступ клітинок 12px, пейджер 40px із кнопками 28px, трохи більші теги (без атрибута — проп `size` кожної таблиці); токени `TTable` `--t-table-row-height`, `--t-table-font`, `--t-table-cell-pad`, `--t-table-pager-h`, `--t-table-pager-font`, `--t-table-pager-btn`, `--t-table-tag-font`, `--t-table-tag-pad`.
- `TSidebar` — CSS-змінна `--t-sidebar-item-gap` (2px): проміжок між рядками меню.
- Токен `--t-duration-theme` (500ms, × `--t-motion-scale` і `--t-motion-move`) — тривалість перемикання світлої й темної теми.
- `TTable` зі `stickyHeader`, що прокручує рядки у своїй області: вертикальна смуга прокрутки лише вздовж рядків, під рядком заголовка (`--t-table-head-h`, за замовчуванням висота рядка).
- Колірний набір `gallery` (Gallery): кольори застосунку перегляду тл — нейтральні сірі, акцент кольору чорнила (`#111111` / `#f1f1f1`), другий колір теракотовий (`#c8643c` / `#e8a98a`), без серпанку; тла — як у `lilac`, `ember`, `nocturne`.
- Колірні набори під тло `violet-dusk`: `lilac` (Lilac mist), `ember` (Ember glow), `nocturne` (Nocturne), без серпанку; тла — як у `studio` без його власних `haze` і `dunes`, плюс п’ять картинок.
- Тла `mirror-lake` (Дзеркальне озеро), `sand-dunes` (Дюни), `winter-valley` (Зимова долина), `mountain-dawn` (Світанок у горах), `violet-dusk` (Фіолетові сутінки) для всіх наборів: власні картинки (CC0), світлий і темний SVG у `dist/backdrops/<id>/` (`--t-backdrop-<id>-light`, `--t-backdrop-<id>-dark`), розмиті під легкою вуаллю тла `--t-backdrop-veil-picture` (35% світла, 50% темна; `T_PICTURE_VEIL`), щоб картинку було видно.
- Тло `mountain` для всіх наборів: шпалери KDE «Mountain» (Andy Betts, CC BY-SA 4.0), світла й темна картинка (WebP 2560 і 1280 px через `image-set()`), окремими файлами в `dist/backdrops/mountain/` з `LICENSE` і `ATTRIBUTION.md`; ліцензія стосується лише цих картинок (`THIRD_PARTY_NOTICES.md`, у пакеті); під вуаллю зображення набору. Новий `T_BACKDROP_CREDITS` (тип `TBackdropCredit`): подяки стороннім картинкам для екрана «Про застосунок».
- Три шари оболонки: 1) тло на все вікно (`--t-app-backdrop` з вуаллю набору) і його розмиття `--t-backdrop-blur` (24px для картинок і абстракцій, 0 для візерунків і `plain`); 2) шапка й бічна панель прозорі, без ліній і заливок (`frosted` без ліній); 3) аркуш — один колір або скло (`--t-sheet-bg` поверх `--t-panel-filter`; `data-t-glass` дає скляний аркуш `--t-glass-mix` 80% поверх `--t-glass-filter` `blur(40px) saturate(1.2)`). Токени `--t-panel-veil`, `--t-shell-filter`, `--t-app-backdrop-filter` прибрано.
- Колірні набори навколо тла `mountain`: `mountain-snow` (Snowfield), `mountain-sky` (Skyline), `mountain-glass` (Glacier) з тлами `plain` і `mountain` і власною вуаллю або темним серпанком і розмиттям (24px, без розмиття, 80px); світле чорнило шапки й бічної панелі в Skyline (`[data-t-on-backdrop]`), скляний аркуш у Glacier.
- Тла `data-t-backdrop`: `plain`, `wash`, `grid`, `landscape` (мальовані пагорби день / ніч), `ridges` (фото, пара день / ніч, вбудоване в CSS), власні варіанти наборів `ribbons`, `ruled`, `blueprint`, `tide`, `afterglow` і власні картинки «день / ніч», намальовані в CSS (`dunes`, `lights`, `fields`, `sea`, `meadow`, `ridgeline`); вуаль картинок — `--t-color-canvas` на `--t-backdrop-veil*` набору (`image` раніше брав `app-bg`). `T_BACKDROPS`, `T_LANDSCAPE`; у `T_THEMES` — `rating` набору, `backdrops` з оцінкою кожного варіанта, у `TThemeSwatch` — `borderStrong`, `veil`, `art`.
- Колірні набори: атрибут `data-t-theme` на `<html>` — `studio` (за замовчуванням, без атрибута), `aurora`, `mono`, `paper`, `graphite`, `dim`, `harbor`, `sage`, `dusk`, `contrast`, `cards`. Кожен задає шість головних кольорів світлої й темної теми — аркуш, тло оболонки, заливки й лінії (`surface-2`, `border`), текст, другий колір (`info`, `hover`) і акцент — та статуси та власний серпанок `data-t-backdrop="haze"` (у `mono`, `graphite`, `contrast`, `cards` немає). `T_THEMES`, `T_DEFAULT_THEME`, типи `TThemeId`, `TThemeSet`, `TThemeSwatch`, `TThemeBackdrop`, `TThemeColour` — список наборів із підтримуваними варіантами тла (`backdrops`), кольорами для мініпревʼю сторінки (тло, лист `app-bg`, картки, заливка, текст, приглушений текст, лінія, другий колір `info`, акцент, серпанок) і головними кольорами (`main`: значення світлої й темної, токени, частка екрана).
- Токен `--t-shell-header-height` (52px): точна висота рядка заголовка оболонки — рядка бренду бічної панелі та рядка сторінки.
- `TSidebar` — проп `collapseControl` (`handle` | `footer` | `none`, за замовчуванням `handle`): `footer` — кнопка згортання останнім рядком панелі (з підписом у розгорнутому стані, лише іконка в згорнутому), `none` — без елемента керування. Тип `TSidebarCollapseControl`.
- `TSidebar` — CSS-змінна `--t-sidebar-header-h`: висота рядка бренду (за замовчуванням `auto`); коли задана, вертикальний відступ рядка 0, лого й ручка `handle` по центру рядка.
- `TSidebar` — CSS-змінна `--t-sidebar-header-border`: нижня лінія рядка бренду (за замовчуванням `none`), щоб продовжити одну лінію через усе вікно.
- `TAvatar` — аватар користувача: пропи `src`, `name`, `size` (`small` | `default` | `large`, висоти з токенів `--t-control-h-*`), `alt`. Без зображення або коли воно не завантажилось показує ініціали з `name` (два слова → перші літери, одне → перші дві, порожньо → `?`); новий `src` пробує знову. За замовчуванням `aria-hidden`; з `alt` — `role="img"` і `aria-label`.
- `TBreadcrumbs` — хлібні крихти: `items` (`{ title, to? }[]`), `label` (`aria-label` для `<nav>`). Розмітка `nav > ol`; пункт із `to` — `RouterLink`, якщо встановлено роутер (vue-router — опційний peer), без роутера рядковий `to` — `<a href>`, інакше `<span>`; останній пункт має `aria-current="page"`. В один рядок: спершу обрізаються з `…` попередні пункти, останній — лише коли інші вже мінімальні; роздільник `/` задано в CSS. Типи `TBreadcrumbsItem`, `TBreadcrumbsProps`.
- `TMetaStrip` — рядок метаданих: проп `items` з елементами `tag` (`label`, `tone` — варіант `TTag`), `text`, `mono`, `link` (`label`, `to`, `RouterLink`) і `time` (`value`, `<time datetime>`); роздільник `·`, переноситься (`flex-wrap`).
- `TActionBar` — панель дій: `items` (`id`, `label`, `icon?`, `action()`, `primary?`, `disabled?`, `danger?`), `compact` (лише іконки, підпис у `title`/`aria-label`; дія без `icon` лишає підпис), слот за замовчуванням для власного вмісту; основні дії — кнопки, решта — у меню `⋯` (`TDropdown`), без вимірювань.
- `TAppBar` — рядок заголовка сторінки: слоти `start`, за замовчуванням і `end`; висота точно `var(--t-shell-header-height)` (`box-sizing: border-box`), нижня лінія, в один рядок; основна зона займає вільне місце й обрізається. Проп `compact` (без нього — компактний, коли ширина ≤720px; клас `t-app-bar--compact`).
- Ролі вигляду оболонки: `--t-color-canvas`, `--t-color-shell-bar`, `--t-color-shell-line`, `--t-sidebar-edge-color`, `--t-app-backdrop`, `--t-app-backdrop-size`, `--t-backdrop-image`, `--t-glass-filter`, `--t-glass-mix`. Значення за замовчуванням не змінюють поточний вигляд.
- Варіанти вигляду на `<html>`: `data-t-look` (`canvas-sheet`, `brand-tinted`, `frosted`), `data-t-backdrop` (`haze`, `image`), `data-t-glass`. Поверхні `frosted` і значення скла — попередні.
- Модальні вікна (`ModalBoxConfig`): пресети позиції `upper` (по центру горизонтально, верхній край на 30% вільної висоти) і `top` (по центру горизонтально, верхній край на 12vh, 48…120px). Нова `position` або `size` у конфігурації переміщує / змінює розмір відкритого вікна. Типи `ModalPosition`, `PositionPreset`.
- `TAppBar` — нижня лінія з `--t-color-shell-line`; `TSidebar` — права лінія з `--t-sidebar-edge-color`.

### Changed
- `TTable` з `fill`: рядок заголовка у власній таблиці над областю прокрутки (той самий `colgroup`, фіксований layout, слідує за горизонтальною прокруткою), без власної заливки — рядки ніколи не проходять під ним. Стрілки сортування видно лише коли вказівник над таблицею (або фокус у ній); відсортована колонка лишає свою стрілку. Риска зміни ширини колонки — 1px.
- Набір `graphite` (Flat Graphite): акцент кобальтовий, як у `mono` (`#345eb0` / `#96b2e4` з hover, active і contrast).
- Набір `studio` (за замовчуванням) підібрано під тла `violet-dusk`, `mountain-dawn`, `mirror-lake`, `sand-dunes`, `winter-valley`: холодні бузкові нейтральні замість теплих піщаних, фіолетовий акцент (світла `#6b45c2`, темна `#c3a6f5`), бірюзовий другий колір.
- **Breaking:** тло, текст, акцент і статуси за замовчуванням — набір `studio` (теплі сірі, індиго), а не теракота; колишнього теракотового набору немає. `data-t-backdrop="haze"` малює плями набору замість плям в тон акценту. `brand-tinted` більше не тонує лінії акцентом.
- Темна тема: `--t-color-surface` — `var(--t-warm-9)` (було `var(--t-warm-8)`): картки, інпути, попапи й таблиці на один крок темніші.
- **Модальні вікна: стандартне положення й розмір** (зміна поведінки). `DEFAULT_MODAL_BOX_CONFIG`: `position` — `top` (було `center`), `size` — `{ width: "min-content", height: "min-content" }` (було ширина 400px), `minSize.width` — `min(400px, 90vw)` (було 200): вікно щонайменше 400px і ширшає, коли вміст задає свою ширину, до `maxSize` 90vw. `modalManager.openModal` без `position` більше не розставляє вікна каскадом від лівого верхнього кута, а бере стандартну; `openInputModal` і `useDialog()` (`confirm`, `alert`, `prompt`) більше не задають `center`. Вікно з пресетом позиції тримає її, коли вміст змінює розмір (лінивий вміст, форма виросла), доки користувач не перетягне чи не змінить розмір вікна. Щоб лишити старе, передайте `position: "center"` і `size`.

### Removed
- **Breaking:** атрибут `data-t-accent` і готові акценти (`blue`, `green`, `violet`, `amber`, `rose`): замість них — колірні набори `data-t-theme`.

### Fixed
- `modalManager.closeModal`: закриття активної модалки робить активною найвищу з решти (не згорнуту), тож модалка, відкрита поверх іншої, повертає до неї: та знову зверху й, якщо блокуюча, зі своїм затемненням (раніше лишалася неактивною, без затемнення).
- `TSidebar`: рядки меню, рядок згортання й активна картка мають висоту `--t-sidebar-item-size` (ширина «чипа» в згорнутій панелі), тож чип квадратний за будь-якого масштабу й розміру вікна; картка ставиться за дробовими координатами рядка (`getBoundingClientRect`), а не округленими `offsetTop` / `offsetHeight`.

## [1.11.0] - 2026-11-20

### Added
- `TFileTree` — проп `nodes` (`TPathNode[]`): готове дерево вузлів замість `paths` (показується як є). Вузол може мати `item` (дані файлу), `title` (підказка рядка файлу) і `class` (клас рядка файлу); компонент generic за типом `item`.
- `TFileTree` — подія `select` (`node`) разом з `update:modelValue`: вибір файлу віддає весь вузол з `item`.
- `TFileTree` — керовані згорнуті теки: проп `closed` (`v-model:closed`, подія `update:closed`); без пропа дерево тримає їх саме, як раніше.
- `TFileTree` — слоти `title` (заголовок шапки, за замовчуванням `label`), `actions` (кнопки шапки праворуч), `before` (вміст над деревом), `rail-before` (вміст над кнопками рейки), `meta` (`{ node }`, права частина рядка файлу в дереві й у списку рейки).
- `TFileTree` — проп `railLabel`: текст у рейці, коли обраний ключ не є файлом дерева (напр. «Зміна загалом»); проп `hideRailToggle` ховає кнопку згортання в рейку.
- Експорт хелперів дерева шляхів: `buildPathTree`, `mergeChains` (склеює ланцюжки тек, роздільник — параметр), `findPath`, `folderKeys`, `countFiles`.
- Playground — приклад `TCopyField` «In a Flex Row».
- Playground — приклад `TFileTree` «Nodes, Slots and Controlled Folders».

### Fixed
- `TCopyField` — заповнює ширину контейнера (`width: 100%`), також у flex-рядку форми, де раніше був вужчим за доступне місце.

## [1.10.1] - 2026-11-13

### Changed
- `TTable` — ручка зміни ширини останньої колонки (на правому краї таблиці, поруч зі смугою прокрутки сторінки) видима лише при наведенні, фокусі й перетягуванні, щоб не виглядати як друга смуга прокрутки.

## [1.10.0] - 2026-11-13

### Added
- `TTable` — проп `stickyHeader`: шапка таблиці (і нижня панель пейджера) лишається видимою, коли рядки прокручуються разом зі сторінкою (наприклад, у тілі макета сторінки); таблиця тоді розширюється до ширини колонок і прокручується разом із предком.
- `TTable` — розгорнуті рядки: проп `expanded` (ключі рядків) і слот `expanded` (`{ row, index }`) показують деталі рядка в рядку на всю ширину під ним; рядок має `aria-expanded` і клас `is-expanded`.
- `TTable` — зміна ширини колонок (проп `resizable`): у кінці кожного заголовка тонка ручка; перетягування змінює ширину колонки (під час перетягування акцентна межа йде через усю колонку), подвійний клік підганяє ширину під вміст, стрілки на ручці змінюють її з клавіатури (Shift — більший крок). Ширини в px за ключем колонки — `widths` (`v-model:widths`, подія `update:widths`), щоб сторінка могла їх зберігати; мінімум — ширина заголовка або `minWidth` колонки. Підпис ручки — `resizeLabel` (за замовчуванням `Resize column`).
- `TSidebar` — слот `nav-start` (`{ collapsed }`): вміст одразу перед першим пунктом меню, прокручується разом з меню.
- Playground — приклад `TTable` «Sticky header, expandable rows».
- Playground — приклад `TTable` «Resizable columns».

## [1.9.0] - 2026-11-12

### Added
- `TTable` — пейджер у нижній панелі таблиці (у рамці таблиці): зліва діапазон `from–to` (з `of total`, якщо задано `total`), справа іконки ‹ › і «Page N». Пропи `pageSize` (показує пейджер), `offset` (`v-model:offset`, подія `update:offset` зсуває на `pageSize`), `total` (Next вимкнено на останній сторінці) або `hasMore` (без `total`: чи є наступна сторінка), підписи `previousLabel` / `nextLabel` / `pageLabel` (за замовчуванням `Previous` / `Next` / `Page`). Слот `range` (`{ from, to, total, page }`) замінює текст діапазону. Поки `loading`, кнопки вимкнено.
- Іконки `ticon:chevron-left`, `ticon:chevron-right`.
- Playground — приклад `TTable` «Pager in the footer (offset + hasMore)».

### Fixed
- `TInput` (і `TCopyField`, `TSelect`, `TDateInput`, `TTimeInput`, `TDateTimeInput` на його основі) — при дробовому масштабі сторінки (напр. 110%) більше не обрізаються нижні виносні елементи тексту (символ `_` зникав): поле вводу має висоту свого рядка і вирівняне по центру обгортки замість `height: 100%`; натискання на вільне місце обгортки фокусує поле.

## [1.8.0] - 2026-11-12

### Added
- `TSidebar` — слот `nav-end` (`{ collapsed }`): вміст одразу після останнього пункту меню, прокручується разом з меню.

## [1.7.4] - 2026-11-10

### Fixed
- `TInput` — кільце фокусу з'являється одразу, без анімації (`t-ring-settle` прибрано).

## [1.7.3] - 2026-11-10

### Fixed
- `TSidebar` — при першому завантаженні активна картка не їде до поточного пункту: вона ковзає лише після того, як роутер визначив перший маршрут і кадри намальовано.

## [1.7.2] - 2026-11-10

### Fixed
- `TInput`, `TTextarea` — поле на всю ширину сторінки більше не показує на мить прокрутку при фокусі: анімації кільця (`t-ring-settle`, `t-ring-pulse`) не збільшують його понад межі поля (масштаб від `0.97` до `1` замість від `1.03`).

## [1.7.1] - 2026-11-09

### Fixed
- `TSidebar` — у згорнутому стані видно праву межу активної картки (раніше її обрізав `clip-path`).

## [1.7.0] - 2026-11-09

### Added
- `TButtonGroup` — проп `mode`: `'segmented'` (за замовчуванням; трек `surface-2` з піднятим бігунком, що їздить між опціями) або `'plain'` (хейрлайн-рамка, обраний — м'який тінт `variant`). Діє і в режимі перемикача (`options` + `v-model`), і для набору кнопок у слоті.
- `TButtonGroup` — мультивибір: масив у `v-model` (`modelValue: value | value[]`) дозволяє обрати кілька опцій; `mandatory` не дає зняти останню. Типи `TButtonGroupMode`, `TButtonGroupValue`, `TButtonGroupModel`.
- `TSidebar` — проп `expandMode`: `'handle'` (за замовчуванням; кругла кнопка на краю панелі, що з'являється при наведенні на сайдбар або фокусі клавіатурою, їде разом із краєм і повертається › / ‹) або `'peek'` (наведення на згорнутий сайдбар із затримкою 300 мс або фокус клавіатурою показує всю панель поверх контенту, не зсуваючи його; кнопка-шпилька в шапці закріплює панель — `update:collapsed` `false`, контент зсувається один раз; повторне натискання згортає). Поки фокус клавіатури всередині, панель не закривається; `Esc` закриває peek; клік по фону показаної панелі її не закріплює. Кнопка-шпилька має сталу назву `toggleLabel.pin` (нове поле, за замовчуванням «Закріпити»), стан — в `aria-pressed`; кнопка на краю має `aria-expanded` і `aria-controls`. Тип `TSidebarExpandMode`.
- Playground — приклад сайдбара «Hover Peek + Pin»; оновлені приклади `TButtonGroup` (режими, мультивибір, набори кнопок) і сторінка «Animations» (анімації `TSidebar`, виміри в `motion-measurements.json`, сценарії у `scripts/measure-motion.mjs`).
- Токени `--t-color-app-bg` (фон основної області застосунку: світла `#ffffff`, темна `#0f0f0e`) і `--t-color-sidebar-bg` (фон `TSidebar`: світла `#faf9f6`, темна `#252422`).

### Changed
- `TButtonGroup` — новий вигляд: замість суцільної заливки `variant` під обраним сегментом — бігунок (`segmented`) або тінт (`plain`); `variant` лишається кольором обраної опції (іконка / тінт). Рамка й роздільники спільні, радіуси залежать від `size` (зокрема `small` / `mini`), фокус — внутрішнє кільце, disabled приглушує лише вміст, кнопки лише з іконкою — квадратні. Корінь має `role="group"`.
- **Важливо для споживачів:** `TButtonGroup` — `variant` більше не заливає обрану опцію суцільним кольором (тепер це колір іконки в `segmented` або тінт у `plain`).
- **Важливо для споживачів:** `TButtonGroup` у режимі слоту — дочірні `TButton`, що є прямими DOM-нащадками групи, ігнорують свій `mode` (атрибут `mode` не рендериться) і малюються групою: без власної заливки й рамки, `variant` дає колір тексту/іконки та плівки hover/press, без стискання й ripple при натисканні; висоту й радіуси задає `size` групи. Стилі групи застосовуються лише до прямих DOM-нащадків: `TButton`, обгорнутий у проміжний елемент (`<span>` тощо), лишається звичайною кнопкою.
- `TSidebar` — нова анімація на токенах руху (`data-t-motion` / `prefers-reduced-motion` тепер діють і тут; прибрано блок `@media (prefers-reduced-motion)` з `!important`): панель лишається повної ширини й розкривається / ховається через `clip-path`, межа їде через `transform`, місце в розкладці змінюється один раз (на початку розгортання, в кінці згортання); підписи й заголовки груп з'являються по черзі зі зсувом, у згорнутому стані заголовок групи — роздільник, що виростає (`scaleX`); активний пункт — одна спільна картка, що пружно переїжджає між пунктами; при наведенні фон пункту плавно з'являється.
- **Важливо для споживачів:** `TSidebar` — кнопку згортання «‹‹» у шапці прибрано, а логотип у згорнутому стані більше не є кнопкою «Розгорнути» (без підміни іконки при наведенні): перемикання — кнопка на краю (`expandMode="handle"`) або шпилька (`expandMode="peek"`). `expandIcon` / `collapseIcon` тепер задають іконку кнопки на краю; `expandIcon` більше не має значення за замовчуванням (раніше `system-uicons:window-collapse-right`) — без них показується шеврон, що повертається.
- **Важливо для споживачів:** `TSidebar` — розмітка й класи змінилися: панель лежить у новій обгортці `.t-sidebar__frame`, межа — окремий елемент `.t-sidebar__edge` (а не `border-right` панелі), активний фон — `.t-sidebar__card` (а не фон і рамка самого пункту); заголовки груп у згорнутому стані зберігають висоту (раніше стискалися до лінії 1px, перший — ховався). Слоти `header` / `footer` отримують `collapsed: false`, поки панель показана через peek. Області слотів `header` / `footer` мають видиму ширину панелі (55px у згорнутому стані), тож центрований вміст слоту лишається в рейці.
- **Важливо для споживачів:** `TSidebar` — панель тепер має `z-index`: `50` у звичайному режимі (`position: fixed`), `1` у `nested` (на `aside`), щоб показ поверх контенту (peek) і кнопка на краю були над вмістом сторінки.
- **Важливо для споживачів:** фон `body` у `base.css` тепер `--t-color-app-bg` (світла тема — білий `#ffffff` замість `#faf9f6`, темна — `#0f0f0e` замість `#1c1b19`), а фон `TSidebar` — `--t-color-sidebar-bg` (темна тема — `#252422` замість `#1c1b19`). `--t-color-bg` не змінився, інші компоненти на ньому виглядають як раніше.
- `TButton` — прямий DOM-нащадок `TButtonGroup` не показує ripple і стискання при натисканні та не рендерить `mode` (див. вище); кнопки лише з іконкою отримують клас `t-button--icon`.
- Ліміт розміру стилів (`size-limit`, `dist/index.css`) піднято з 15 KB до 20 KB.
- Документація `DESIGN.md` / `MOTION.md` та сторінка «Design» у playground описують нові токени фону.

## [1.6.0] - 2026-11-09

### Added
- Архітектура анімацій (див. `MOTION.md`): токени `--t-motion-scale`, `--t-motion-move`, `--t-duration`, `--t-duration-slow`, `--t-ease`, `--t-ease-spring`; рівні `full` / `reduced` / `off` / `auto` через атрибут `data-t-motion` (на `<html>` або на контейнері).
- Глобальний перемикач руху з головного входу: `setMotion`, `currentMotion`, `motionLevel`, `getMotionLevel` (налаштування зберігається в `localStorage` під ключем `t-motion`), типи `MotionLevel`, `MotionSetting`.
- Точка входу `@vitaliysimkin/t-components/motion` для опційних JS-ефектів (поки порожня).
- Анімації компонентів: `TButton`, `TButtonGroup`, `TBadge`, `TTag`, `TCheckbox`, `TSwitch`, `TInput`, `TTextarea`, `TSelect`, `TDatePicker`, `TDropdown`, `TTabs`, `TTable`, `TNotifications`, `TModalBox`, `TSidebar`, `TEmpty`, `TFormField`, `TCopyChip`, `TLogPane`, `TPathCrumbs`, `TLogView`. Усі працюють на токенах і підкоряються рівню руху (`reduced` — лише короткий fade, `off` — без анімацій).
- `TSidebar` — кнопка згортання з іконкою-подвійним шевроном, що з'являється при наведенні на сайдбар або фокусі.

### Changed
- `TSidebar` — проп `collapseIcon` більше не має значення за замовчуванням (раніше `system-uicons:window-collapse-left`): без нього показується вбудований подвійний шеврон. Хто явно передає `collapseIcon`, не змінюється; хто покладався на дефолт — побачить новий значок.
- `TSidebar` — кнопка згортання прихована, поки сайдбар не під курсором і не у фокусі (раніше завжди мала `opacity: 0.5`).
- `TModalBox` — прибрано розмиття фону (`backdrop-filter`) за модалкою: воно спричиняло гальмування анімації відкриття. Фон лишається затемненим без розмиття.
- Анімація спалаху (flash) виконується через `opacity` оверлея — на композиторі, без перемальовування.
- Playground — вкладка «Animations» з реальними компонентами, описами, графіками easing і виміряною продуктивністю (`npm run measure:motion`).
- `TTextarea` — тепер обгортає `textarea` у `div.t-textarea-field`, а клас `size-*` перенесено на цю обгортку.
- При `prefers-reduced-motion` тривалості більше не дорівнюють 0 — рух обнуляється, лишається короткий fade.

## [1.5.1]

### Fixed
- Головний вхід більше не імпортує `vue-router` під час завантаження: `TSidebar` / `TBottomNav` читають `$route`, тож пакет імпортується без `vue-router`.
- Типи резолвляться під `moduleResolution: NodeNext` (явні розширення `.js` у `.d.ts`) для головного входу, `./markdown`, `./code-editor`, `./icons`.

## [1.5.0] - 2026-11-04

### Added
- Компоненти `TCopyField`, `TCopyChip`, `TInfoTip`, `TLogPane`, `TPathCrumbs`, `TFileTree`; іконки `ticon:copy`, `check`, `folder`, `file`, `side-panel`.
- Точки входу `./markdown` (`TMarkdown`, `renderMarkdown`) і `./code-editor` (`TLogView` — лог з підсвіткою log4net / NLog і пошуком).
- `TDropdown` — проп `card`.
- `TSelect` — ключі-функції `valueKey` / `labelKey`, `filterLoaded`, подія `load-error`.
- `TCodeEditor` — мова `xml`, `height="fill"`, `scrollToEnd()`. `TDiffEditor` — `language`, `orientation`, `readonlyOriginal`, `originalLabel` / `modifiedLabel`.
- `codemirror` і `@codemirror/*` — optional `peerDependencies`.

### Fixed
- `TTextarea` — атрибути (`id`, `aria-*`…) йдуть на `<textarea>`, `class` / `style` — на корінь.
- `TModalBox` — фокус на перше поле при відкритті й повернення фокусу після закриття.

## [1.4.0] - 2026-10-05

### Added
- `TSplitPane` — горизонтальний режим `orientation="horizontal"`: панелі згори й знизу, `v-model` — висота верхньої панелі, клавіші ↑/↓ замість ←/→, курсор `row-resize`, `aria-orientation="horizontal"`. Усі три вигляди (`gutter`, `flat`, `line`) працюють в обох орієнтаціях. За замовчуванням `orientation="vertical"` — як і раніше. У playground — приклад «Horizontal».

## [1.3.0] - 2026-10-05

### Added
- `TSplitPane` — дві панелі з роздільником ширини: `v-model` (ширина лівої панелі в px), `min` / `max` / `minEnd` (мінімум правої панелі з урахуванням контейнера), `defaultSize` (скидання подвійним кліком або Enter), перетягування мишею й дотиком (pointer capture, iframe у панелях не перехоплює мишу), клавіатура ←/→ (Shift — більший крок), Home/End, `role="separator"` з `aria-valuenow/min/max`, подія `resize-end` для збереження ширини. Три вигляди `variant`: `gutter` — жолобок 6px між панелями-картками, `flat` — щілина 5px без карток, `line` (за замовчуванням) — лінія 1px з ручкою-крапками по центру, лінія не проходить крізь ручку. У playground — сторінка «TSplitPane».

## [1.2.1] - 2026-10-05

### Fixed
- `TButtonGroup` у режимі `options` — обраний сегмент тепер залитий кольором `variant` (`mode="filled"`), решта — нейтральні `plain`; раніше обраний відрізнявся лише легким тінтом і в темній темі був погано помітний. Стан обраного — `aria-pressed`.
- `TButtonGroup` у режимі `options` — сегменти без видимого підпису (`label-display="selected"` / `"never"`) отримують `title` і `aria-label` з `label`, тож мають підказку й доступне ім'я.
- `TButtonGroup` у режимі `options` — сегменти мають `type="button"`, тож усередині `<form>` не відправляють форму.

## [1.2.0] - 2026-10-05

### Added
- `TDatePicker`, `TDateInput`, `TDateTimeInput` — проп `isDateDisabled?: (date: Date) => boolean`: дні, для яких функція повертає `true`, не можна обрати, вони відображаються приглушено. У playground — приклад «Disabled dates».

## [1.1.0] - 2026-09-25

### Added
- Вибір кольору акценту атрибутом `data-t-accent` на `<html>`: `terracotta` (за замовчуванням), `blue`, `green`, `violet`, `amber`, `rose`. Працює в обох темах. У playground — перемикач у футері сайдбару.

### Fixed
- `TBottomNav` — на тач-пристроях щойно обраний пункт не підсвічувався до перезавантаження: «липкий» `:hover` після тапу перебивав колір активного пункту. Hover тепер лише для `(hover: hover)`, і активний стан завжди має пріоритет.

## [1.0.0] - 2026-09-25

### Changed
- **Новий візуальний стиль** — тепла нейтральна палітра (`--t-warm-*`), теракотовий акцент замість синього, приглушені статусні кольори, радіуси 8/10/12 замість 4/6/8, тіні лише для «плаваючих» елементів. Імена ролей `--t-color-*` не змінились; сира палітра Open Color лишилась для тегів. Правила зафіксовано в [DESIGN.md](DESIGN.md), живі токени — на сторінці `/design` у playground.
- Нові токени: `--t-color-hover`, `--t-color-backdrop`, `--t-shadow-color`, `--t-radius-pill`, `--t-font-mono`, `--t-font-size-h1..h3`, `--t-font-weight-*`, `--t-duration`, `--t-duration-slow`, `--t-ease`, `--t-line-height-tight`.
- `TSidebar` — «flat» вигляд: панель на `--t-color-bg`, активний пункт — `surface` з хейрлайном та акцентною іконкою, пункти з радіусом. Додано опційне поле `group` у `menuItems`: сусідні пункти з однаковою групою рендеряться під секційним заголовком, який у згорнутому стані стає роздільником. Тип пункту експортовано як `TSidebarMenuItem`.
- `TCard`, `TTable` — радіус `large`; заголовок таблиці прозорий, muted, вага 500.
- `TTag`, `TBadge` — pill-радіус; `TTag variant="teal"` тепер справді бірюзовий (раніше помилково використовував gray-токени).
- `TNotifications` — тост на `surface` із м'якою тінню `--t-shadow-2` і тонованою рамкою для статусних варіантів.
- `TInput`, `TTextarea` — 3px кільце фокуса `--t-color-focus-ring`; вага тексту 400.
- `TSelect`, `TTabs`, `TModalBox`, `TBottomNav`, `TFormField` — захардкоджені `rgba()`/`px`/hex замінено на токени.
- `base.css` — `-webkit-font-smoothing: antialiased`, `code/kbd/pre` на `--t-font-mono`, focus outline з радіусом.

## [0.10.1] - 2026-06-15

### Fixed
- `TSelect` у режимі `valueMode: 'value'` показував сирий код замість підпису: коли `modelValue` — примітив (значення з `valueKey`), компонент рендерив сам примітив замість того, щоб знайти відповідну опцію і показати її `labelKey`. Тепер `modelValue` резолвиться у конкретну опцію зі списку (для async-опцій із fallback на примітив, поки список не завантажено).
- `TDropdown` — панель телепортувалась у `<body>` з жорстким `z-index: 1000`, через що випадала ПІД модальними діалогами (`TModalBox` blocking-шар = 4010). Додано проп `zIndex` із дефолтом `5000` (вище модалок, нижче нотифікацій/overlay), тож випадайки в діалогах більше не ховаються за вікном.

## [0.10.0] - 2026-06-03

### Added
- `TIcon` — обгортка над `@iconify/vue` `<Icon>` з офлайн-fallback: невідоме/незареєстроване ім'я іконки рендерить помітний червоний гліф `ticon:missing` (з тултіпом `Missing icon: <name>`) замість порожнечі. Експортується для застосунків.
- Кураторський офлайн-набір іконок під префіксом `ticon:*` (12 гліфів Material Symbols + `ticon:missing`), вбудований у core — використовується як дефолти компонентів і працює з коробки без мережі.
- Опційний підшлях `@vitaliysimkin/t-components/icons` — реєструє увесь набір `system-uicons` офлайн (`addCollection`). Підключається одним імпортом на старті застосунку (`import '@vitaliysimkin/t-components/icons'`), щоб імена `system-uicons:*` рендерились без запитів до api.iconify.design.

### Changed
- Усі внутрішні компоненти рендерять іконки через `TIcon` замість прямого `@iconify/vue` `Icon`, тож fallback покриває й `TButton icon=`, `TSelect`, `TSidebar` тощо.
- Внутрішні дефолтні іконки переведено з `material-symbols*` на власний `ticon:*` набір (вигляд збережено, але тепер працюють повністю офлайн).
- Набір `system-uicons` більше НЕ інлайниться в основний бандл — імпорт будь-якого компонента не тягне сотні іконок; важкий набір винесено в opt-in підшлях `/icons` (core полегшав ~на 17 kB brotli).

## [0.9.0] - 2026-05-22

### Added
- `useDialog` — composable з Promise-based API для confirm/alert/prompt-діалогів, побудований на `modalManager`; внутрішні компоненти `TConfirmDialog` і `TPromptDialog`.
- `useLoading` — singleton-composable для показу/приховування fullscreen та element-scoped індикаторів завантаження; компонент `TLoadingOverlay` із SVG-спінером і scroll-locking.
- `TTree` — рекурсивний деревовидний компонент з підтримкою controlled/uncontrolled expandedKeys, слотом `#node` і ARIA-атрибутами.
- `TEmpty` — компонент порожнього стану з іконкою, описом і слотами для кастомізації.
- `TBadge` — badge-компонент з варіантами (`neutral`, `accent`, `danger`, `success`, `warning`, `info`), dot-режимом і обмеженням `max`.
- `TCollapseTransition` — компонент-обгортка `<Transition>` з JS-хуками для плавної анімації height 0 ↔ auto та opacity.
- `TCard` — картка з опційними header/footer слотами та prop `header`.
- `TCheckbox` — checkbox-компонент з підтримкою розмірів, indeterminate-стану, error-стану та інтеграцією з `TFormField`.
- `useFormValidation` — composable для валідації форм із синхронними та асинхронними правилами, тригерами `blur`/`change`/`submit`.
- `TDiffEditor` — diff-редактор на основі CodeMirror MergeView з підтримкою кастомних мовних розширень, тем і readonly-режиму.
- `NotificationOptions` тип до `useNotifications` — опції `timeoutMs` та `onClick` для сповіщень із підтримкою клікабельності.
- `CustomOptionSelectExample` — приклад кастомних опцій у `TSelect` через слот `#option`.

## [0.7.0] - 2025

### Added
- `TCodeEditor` (перейменовано з `CodeEditor` для узгодженості з `T*`-префіксом), з динамічним імпортом CodeMirror, інтеграцією `useTheme` і runtime-перемиканням `readonly`.
- Поле `repository` в `package.json` для npm provenance.

### Changed
- Розбито приклади datetime в playground на окремі секції `TDateInput`, `TTimeInput`, `TDateTimeInput`.

## [0.6.0] - 2025

### Added
- Власний `TDatePicker` (single + range), hover-preview для range-вибору, візуальне розрізнення committed vs pending краю діапазону.
- Приклади `TDatePicker` в playground.

### Changed
- `DatePicker` перейменовано на `TDatePicker` для узгодженості з `T*`-префіксом.
- Вирівняно висоти day/month/year видів у date-picker; cell-size через дизайн-токени.

### Removed
- Залежність від `vuestic-ui` — повністю прибрано з `package.json`, `vite.config`, playground.

## [0.5.0] - 2025

### Added
- `TSidebar`: `nested` prop для вбудованого використання; фіксоване позиціонування у viewport.
- CI: публікація playground на GitHub Pages при пуші в `main`.
- Приклади `CodeEditor` в playground; inline SVG favicon.

## [0.4.1] - 2025

### Added
- `TTabs`: компонент із варіантами, іконками, a11y-розмінкою.

## [0.4.0] - 2025

### Added
- `TSidebar`: ChatGPT-style хедер, theme-aware кольори, footer slot.

## [0.3.1] - 2025

### Fixed
- Експортовано `Props`/`Emits` типи з SFC для розв'язання `TS4082` у споживача.

### Changed
- CI: Node 24 для npm publish; перехід на `npm install` замість `npm ci`; прибрано `--provenance`-флаг.

## [0.3.0] - 2025

### Added
- `GlobalComponents` augmentation для Volar template-типізації.
- Автоматична публікація в npm через GitHub Actions (OIDC trusted publishing).

## [0.2.0] - 2025

### Added
- `TNotifications`: компонент сповіщень і приклади в playground.
- Інструкції з публікації в npm у README.

### Fixed
- Перемикання dropdown по кліку для readonly date/time inputs.

## [0.1.3] - 2024

### Fixed
- Стабілізація layout і відзивчивості `TDateTimeInput` і `TDropdown`.
- Обробка дат на focus/blur у `TDateTimeInput`.
- `min-width: 0` для wrapper і input у `TInput` (щоб ужимались у flex-контейнерах).

## [0.1.2] - 2024

### Added
- `editable` prop для date/time inputs, за замовчанням — readonly.
- Приклади editable date/time input у playground.

## [0.1.1] - 2024

### Fixed
- Клік по suffix/prefix-іконці фокусує input.
- Правки package-lock / bump версії.

## [0.1.0] - 2024

### Added
- Перший публічний реліз: екстракція переюзабельних UI-компонентів у standalone-бібліотеку з префіксом `T*` (TButton, TInput, TSelect, TSwitch, TTag, TDropdown, TTooltip, TDateInput, TTimeInput, TDateTimeInput, TTimePicker).
- Дизайн-токени в CSS-бандлі.
- Пакет опубліковано як `@vitaliysimkin/t-components`.
