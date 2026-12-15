import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/vue'
import TMessageThread from '../components/TMessageThread.vue'

const messages = [
  { id: 1, author: 'olena', time: '10:02', side: 'end' as const, text: 'Question' },
  { id: 2, author: 'Agent', text: 'Answer' },
]

describe('TMessageThread', () => {
  it('shows the author, the time and the side', () => {
    const { getAllByRole } = render(TMessageThread, { props: { messages } })
    const [mine, other] = getAllByRole('listitem')
    expect(mine!.classList).toContain('is-end')
    expect(mine!.textContent).toContain('olena')
    expect(mine!.textContent).toContain('10:02')
    expect(other!.classList).not.toContain('is-end')
    expect(other!.textContent).not.toContain('·')
    expect(other!.querySelector('.t-message-thread__footer')).toBeNull()
  })

  it('gives the message to the slots', () => {
    const { getAllByRole } = render(TMessageThread, {
      props: { messages },
      slots: {
        body: '<template #body="{ message }"><p>{{ message.text }}</p></template>',
        footer: '<template #footer="{ message }">id {{ message.id }}</template>',
        author: '<template #author="{ message }"><b>{{ message.author }}!</b></template>',
      },
    })
    const li = getAllByRole('listitem')[1]!
    expect(li.querySelector('.t-message-thread__bubble p')!.textContent).toBe('Answer')
    expect(li.querySelector('.t-message-thread__footer')!.textContent).toBe('id 2')
    expect(li.querySelector('b')!.textContent).toBe('Agent!')
  })
})
