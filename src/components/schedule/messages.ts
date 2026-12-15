// Texts of TScheduleSentence in English and Ukrainian: the words of the sentence (functions, since they decline) and
// the labels of the popovers. An app passes `messages` to override any of them, or a whole new locale.
import type { TScheduleMonthDay, TWeekday } from './schedule'

export type TScheduleLocale = 'en' | 'uk'

export interface TScheduleMessages {
  /** BCP 47 tag for Intl (dates, plurals, sorting). */
  intl: string
  // ---- sentence ----
  everyDay: string
  onWeekdays: string
  everyWeek: string
  everyNWeeks: (n: number) => string
  everyMonth: string
  everyNMinutes: (n: number) => string
  everyNHours: (n: number) => string
  byCron: string
  /** The days token of an interval or of every N weeks: `on Monday`, `on Mon and Wed–Fri`, `on weekdays`, `every day`. */
  onDays: (days: TWeekday[]) => string
  /**
   * The days of an every-week clause, which stand for the repeat: `on Mondays` (`first`), `Wed–Fri` (a later clause,
   * after `ruleSeparator`).
   */
  weekly: (days: TWeekday[], first: boolean) => string
  /** Between the clauses of the rules: ` and `. */
  ruleSeparator: string
  /** The day token of a month rule: `on the 15th`, `on the first Monday`. */
  monthDay: (on: TScheduleMonthDay) => string
  /** Before the times. */
  at: string
  /** Before the times when it depends on the first time (uk: `об 11:00`); default `at`. */
  atTime?: (time: string) => string
  /** Last separator of a list: `a, b and c`. */
  and: string
  /** The window token of an interval: `from 09:00 to 18:00`. */
  window: (from: string, to: string) => string
  startOn: (date: string) => string
  until: (date: string) => string
  times: (n: number) => string
  except: (dates: string[]) => string
  source: (name: string) => string
  noSchedule: string
  // ---- labels ----
  label: string
  part: {
    repeat: string
    days: string
    monthDay: string
    time: string
    window: string
    timeZone: string
    start: string
    end: string
    skip: string
    cron: string
  }
  repeatOption: {
    daily: string
    weekdays: string
    weekly: string
    everyNWeeks: string
    monthly: string
    everyNHours: string
    everyNMinutes: string
    cron: string
  }
  dayShort: string[]
  dayLong: string[]
  /** The calendars: the months from January and the names of the two arrows. */
  monthNames?: string[]
  previous?: string
  next?: string
  nth: { 1: string; 2: string; 3: string; 4: string; [-1]: string }
  addSchedule: string
  removeSchedule: string
  add: string
  addTime: string
  addRule: string
  addStart: string
  addEnd: string
  addSkip: string
  addWindow: string
  addDays: string
  remove: string
  removeRule: string
  every: string
  weeksUnit: string
  hoursUnit: string
  minutesUnit: string
  endOnDate: string
  endAfter: string
  timesUnit: string
  allDay: string
  from: string
  to: string
  searchZone: string
  noMatch: string
  cronHint: string
  cronInvalid: string
  timeInvalid: string
  monthOnDate: string
  monthLastDay: string
  monthOnWeekday: string
  dayOfMonth: string
  skipHint: string
  /** Under the days of a weekly clause when there are several. */
  moveDayHint: string
  /** The title of the tooltip with the next runs (and of their screen-reader text). */
  nextRuns: string
  /** The hint at the right edge: `Next: Mon 8 Dec, 15:00`. */
  nextRun: (when: string) => string
}

const listEn = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
const listUk = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} і ${items[items.length - 1]}`

const MONDAY_FIRST: TWeekday[] = [1, 2, 3, 4, 5, 6, 0]
const ordered = (days: TWeekday[]) => MONDAY_FIRST.filter((d) => days.includes(d))
const isAll = (days: TWeekday[]) => new Set(days).size === 7
const isWork = (days: TWeekday[]) => ordered(days).join() === '1,2,3,4,5'
const isWeekend = (days: TWeekday[]) => ordered(days).join() === '6,0'

/** Short names, Monday first, three or more days in a row as a range, the last joined with `and`: `Mon and Wed–Fri`. */
function dayRanges(days: TWeekday[], names: string[], list: (items: string[]) => string): string {
  const idx = ordered(days).map((d) => MONDAY_FIRST.indexOf(d))
  const parts: string[] = []
  for (let i = 0; i < idx.length; ) {
    let j = i
    while (j + 1 < idx.length && idx[j + 1] === idx[j]! + 1) j++
    const name = (k: number) => names[MONDAY_FIRST[idx[k]!]!]!
    if (j - i >= 2) parts.push(`${name(i)}–${name(j)}`)
    else for (let k = i; k <= j; k++) parts.push(name(k))
    i = j + 1
  }
  return list(parts)
}

function ordinalEn(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${s}`
}

const DAY_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_LONG_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const NTH_EN = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', [-1]: 'last' } as const

export const messagesEn: TScheduleMessages = {
  intl: 'en-GB',
  everyDay: 'every day',
  onWeekdays: 'on weekdays',
  everyWeek: 'every week',
  everyNWeeks: (n) => (n === 1 ? 'every week' : `every ${n} weeks`),
  everyMonth: 'every month',
  everyNMinutes: (n) => (n === 1 ? 'every minute' : `every ${n} minutes`),
  everyNHours: (n) => (n === 1 ? 'every hour' : `every ${n} hours`),
  byCron: 'by cron',
  onDays: (days) =>
    isAll(days)
      ? 'every day'
      : isWork(days)
        ? 'on weekdays'
        : isWeekend(days)
          ? 'at weekends'
          : days.length === 1
            ? `on ${DAY_LONG_EN[days[0]!]}`
            : `on ${dayRanges(days, DAY_SHORT_EN, listEn)}`,
  weekly: (days, first) => {
    if (isAll(days)) return 'every day'
    if (isWork(days)) return 'on weekdays'
    if (isWeekend(days)) return 'at weekends'
    const names = days.length === 1 ? `${DAY_LONG_EN[days[0]!]}s` : dayRanges(days, DAY_SHORT_EN, listEn)
    return first ? `on ${names}` : names
  },
  ruleSeparator: ' and ',
  monthDay: (on) =>
    'nth' in on
      ? `on the ${NTH_EN[on.nth]} ${DAY_LONG_EN[on.weekday]}`
      : on.date === 'last'
        ? 'on the last day'
        : `on the ${ordinalEn(on.date)}`,
  at: 'at',
  and: 'and',
  window: (from, to) => `from ${from} to ${to}`,
  startOn: (date) => `from ${date}`,
  until: (date) => `until ${date}`,
  times: (n) => (n === 1 ? 'once' : `${n} times`),
  except: (dates) => (dates.length > 3 ? `except ${dates.length} dates` : `except ${listEn(dates)}`),
  source: (name) => `from ${name}`,
  noSchedule: 'No schedule',
  label: 'Schedule',
  part: {
    repeat: 'Repeat',
    days: 'Days',
    monthDay: 'Day of the month',
    time: 'Time',
    window: 'Hours',
    timeZone: 'Time zone',
    start: 'Start',
    end: 'End',
    skip: 'Skipped dates',
    cron: 'Cron expression',
  },
  repeatOption: {
    daily: 'Every day',
    weekdays: 'On weekdays',
    weekly: 'Every week',
    everyNWeeks: 'Every N weeks',
    monthly: 'Every month',
    everyNHours: 'Every N hours',
    everyNMinutes: 'Every N minutes',
    cron: 'Cron expression',
  },
  dayShort: DAY_SHORT_EN,
  dayLong: DAY_LONG_EN,
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  previous: 'Previous',
  next: 'Next',
  nth: NTH_EN,
  addSchedule: 'Add schedule',
  removeSchedule: 'Remove schedule',
  add: 'Add to schedule',
  addTime: 'Another time',
  addRule: 'Other days with their own time',
  addStart: 'Start date',
  addEnd: 'End',
  addSkip: 'Skip dates',
  addWindow: 'Only between hours',
  addDays: 'Only on some days',
  remove: 'Remove',
  removeRule: 'Remove this part',
  every: 'Every',
  weeksUnit: 'weeks',
  hoursUnit: 'hours',
  minutesUnit: 'minutes',
  endOnDate: 'On a date',
  endAfter: 'After',
  timesUnit: 'times',
  allDay: 'All day',
  from: 'From',
  to: 'To',
  searchZone: 'Search city or zone',
  noMatch: 'Nothing found',
  cronHint: 'minute hour day month weekday',
  cronInvalid: 'Not a 5-field cron expression',
  timeInvalid: 'Use HH:mm, 00:00–23:59',
  monthOnDate: 'Date',
  monthLastDay: 'Last day',
  monthOnWeekday: 'Weekday',
  dayOfMonth: 'Day',
  skipHint: 'Pick a date to skip it; pick it again to bring it back.',
  moveDayHint: 'A day picked here moves from its other group.',
  nextRuns: 'Next runs',
  nextRun: (when) => `Next: ${when}`,
}

const DAY_SHORT_UK = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
const DAY_LONG_UK = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота']
/** After «в»: знахідний відмінок. */
const DAY_ACC_UK = ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', 'пʼятницю', 'суботу']
const FEMININE_UK = new Set([0, 3, 5, 6])
const NTH_UK_M = { 1: 'перший', 2: 'другий', 3: 'третій', 4: 'четвертий', [-1]: 'останній' } as const
const NTH_UK_F = { 1: 'першу', 2: 'другу', 3: 'третю', 4: 'четверту', [-1]: 'останню' } as const

/** `понеділок`, `пн і ср–пт`. */
const daysUk = (days: TWeekday[]) => (days.length === 1 ? DAY_ACC_UK[days[0]!]! : dayRanges(days, DAY_SHORT_UK, listUk))

const pluralUk = new Intl.PluralRules('uk')
const formUk = (n: number, one: string, few: string, many: string) => {
  const r = pluralUk.select(n)
  return r === 'one' ? one : r === 'few' ? few : many
}

export const messagesUk: TScheduleMessages = {
  intl: 'uk-UA',
  everyDay: 'щодня',
  onWeekdays: 'по буднях',
  everyWeek: 'щотижня',
  everyNWeeks: (n) => (n === 1 ? 'щотижня' : `кожні ${n} ${formUk(n, 'тиждень', 'тижні', 'тижнів')}`),
  everyMonth: 'щомісяця',
  everyNMinutes: (n) => (n === 1 ? 'щохвилини' : `кожні ${n} хв`),
  everyNHours: (n) => (n === 1 ? 'щогодини' : `кожні ${n} год`),
  byCron: 'за cron',
  onDays: (days) =>
    isAll(days)
      ? 'щодня'
      : isWork(days)
        ? 'по буднях'
        : isWeekend(days)
          ? 'по вихідних'
          : `${days.length === 1 && days[0] === 2 ? 'у' : 'в'} ${daysUk(days)}`,
  // A weekly clause starts the sentence or follows a comma: «у».
  weekly: (days) => (isAll(days) || isWork(days) || isWeekend(days) ? messagesUk.onDays(days) : `у ${daysUk(days)}`),
  ruleSeparator: ', ',
  monthDay: (on) =>
    'nth' in on
      ? `в ${(FEMININE_UK.has(on.weekday) ? NTH_UK_F : NTH_UK_M)[on.nth]} ${DAY_ACC_UK[on.weekday]}`
      : on.date === 'last'
        ? 'в останній день'
        : `${on.date}-го`,
  at: 'о',
  // «об одинадцятій», «об першій»
  atTime: (time) => (/^0?1:|^11:/.test(time) ? 'об' : 'о'),
  and: 'і',
  window: (from, to) => `з ${from} до ${to}`,
  startOn: (date) => `з ${date}`,
  until: (date) => `до ${date}`,
  times: (n) => `${n} ${formUk(n, 'раз', 'рази', 'разів')}`,
  except: (dates) => (dates.length > 3 ? `крім ${dates.length} дат` : `крім ${listUk(dates)}`),
  source: (name) => `з ${name}`,
  noSchedule: 'Без розкладу',
  label: 'Розклад',
  part: {
    repeat: 'Повтор',
    days: 'Дні',
    monthDay: 'День місяця',
    time: 'Час',
    window: 'Години',
    timeZone: 'Часовий пояс',
    start: 'Початок',
    end: 'Кінець',
    skip: 'Пропущені дати',
    cron: 'Cron-вираз',
  },
  repeatOption: {
    daily: 'Щодня',
    weekdays: 'По буднях',
    weekly: 'Щотижня',
    everyNWeeks: 'Кожні N тижнів',
    monthly: 'Щомісяця',
    everyNHours: 'Кожні N год',
    everyNMinutes: 'Кожні N хв',
    cron: 'Cron-вираз',
  },
  dayShort: DAY_SHORT_UK,
  dayLong: DAY_LONG_UK,
  monthNames: ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'],
  previous: 'Назад',
  next: 'Далі',
  nth: { 1: 'перший', 2: 'другий', 3: 'третій', 4: 'четвертий', [-1]: 'останній' },
  addSchedule: 'Додати розклад',
  removeSchedule: 'Прибрати розклад',
  add: 'Додати до розкладу',
  addTime: 'Ще один час',
  addRule: 'Інші дні зі своїм часом',
  addStart: 'Дата початку',
  addEnd: 'Кінець',
  addSkip: 'Пропустити дати',
  addWindow: 'Лише в певні години',
  addDays: 'Лише в деякі дні',
  remove: 'Прибрати',
  removeRule: 'Прибрати цю частину',
  every: 'Кожні',
  weeksUnit: 'тижн.',
  hoursUnit: 'год',
  minutesUnit: 'хв',
  endOnDate: 'Дата',
  endAfter: 'Після',
  timesUnit: 'разів',
  allDay: 'Увесь день',
  from: 'З',
  to: 'До',
  searchZone: 'Пошук міста чи поясу',
  noMatch: 'Нічого не знайдено',
  cronHint: 'хвилина година день місяць день-тижня',
  cronInvalid: 'Це не 5-польовий cron-вираз',
  timeInvalid: 'Формат ГГ:хх, 00:00–23:59',
  monthOnDate: 'Число',
  monthLastDay: 'Останній день',
  monthOnWeekday: 'День тижня',
  dayOfMonth: 'Число',
  skipHint: 'Оберіть дату, щоб її пропустити; ще раз — щоб повернути.',
  moveDayHint: 'Обраний тут день переходить сюди з іншої групи.',
  nextRuns: 'Наступні запуски',
  nextRun: (when) => `Далі: ${when}`,
}

export const SCHEDULE_MESSAGES: Record<TScheduleLocale, TScheduleMessages> = { en: messagesEn, uk: messagesUk }

/** City names of common zones; others fall back to the last part of the id. */
export const ZONE_NAMES: Record<TScheduleLocale, Record<string, string>> = {
  en: {},
  uk: {
    'Europe/Kyiv': 'Київ',
    'Europe/Warsaw': 'Варшава',
    'Europe/Berlin': 'Берлін',
    'Europe/London': 'Лондон',
    'Europe/Paris': 'Париж',
    'Europe/Lisbon': 'Лісабон',
    'Europe/Vilnius': 'Вільнюс',
    'Europe/Chisinau': 'Кишинів',
    'Europe/Istanbul': 'Стамбул',
    'America/New_York': 'Нью-Йорк',
    'America/Chicago': 'Чикаго',
    'America/Los_Angeles': 'Лос-Анджелес',
    'America/Toronto': 'Торонто',
    'Asia/Tbilisi': 'Тбілісі',
    'Asia/Dubai': 'Дубай',
    'Asia/Almaty': 'Алмати',
    'Asia/Kolkata': 'Колката',
    'Asia/Tokyo': 'Токіо',
    'Australia/Sydney': 'Сідней',
  },
}
