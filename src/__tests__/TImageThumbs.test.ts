import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import TImageThumbs from '../components/TImageThumbs.vue'

const images = [{ src: '/a.png', alt: 'A', href: '/a' }, { src: '/b.png' }]

describe('TImageThumbs', () => {
  it('an image with href is a link in a new tab, without href it is not', () => {
    const { getAllByRole, container } = render(TImageThumbs, { props: { images } })
    const [link, ...rest] = getAllByRole('link')
    expect(rest).toHaveLength(0)
    expect(link!.getAttribute('href')).toBe('/a')
    expect(link!.getAttribute('target')).toBe('_blank')
    expect(link!.getAttribute('rel')).toContain('noopener')
    expect([...container.querySelectorAll('img')].map((i) => i.alt)).toEqual(['A', ''])
    expect(container.querySelector('button')).toBeNull()
  })

  it('removes with the label given', async () => {
    const { getAllByRole, emitted, container } = render(TImageThumbs, { props: { images, size: 'small', removable: true, removeLabel: 'Прибрати' } })
    await fireEvent.click(getAllByRole('button', { name: 'Прибрати' })[1]!)
    expect(emitted().remove).toEqual([[images[1], 1]])
    expect(container.firstElementChild!.classList).toContain('size-small')
  })
})
