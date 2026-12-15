import type { Element } from '../index'
import PeriodPillExample from './PeriodPillExample.vue'
import PeriodPillExampleCode from './PeriodPillExample.vue?raw'

export default {
  label: 'Period pill',
  slug: 'period-pill',
  icon: 'system-uicons:calendar',
  components: [
    { component: PeriodPillExample, code: PeriodPillExampleCode, label: 'Presets and an own period' },
  ],
} satisfies Element
