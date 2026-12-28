import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { TMarkdown, renderMarkdown } from '../markdown'

describe('renderMarkdown', () => {
  it('escapes raw HTML', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')
  })

  it('keeps unsafe links as text', () => {
    const html = renderMarkdown('[x](javascript:alert(1)) [ok](https://a.b)')
    expect(html).not.toContain('href="javascript')
    expect(html).toContain('[x](javascript:alert(1))')
    expect(html).toContain('<a href="https://a.b" target="_blank" rel="noopener noreferrer">ok</a>')
  })

  it('renders a table with alignment', () => {
    expect(renderMarkdown('| a | b |\n|---|--:|\n| 1 | 2 |')).toBe(
      '<div class="t-markdown__table"><table><thead><tr><th>a</th><th style="text-align:right">b</th></tr></thead>'
      + '<tbody><tr><td>1</td><td style="text-align:right">2</td></tr></tbody></table></div>',
    )
  })

  it('renders nested lists', () => {
    expect(renderMarkdown('- a\n  - b\n1. c')).toBe('<ul><li>a<ul><li>b</li></ul></li></ul><ol><li>c</li></ol>')
  })

  it('renders code blocks and inline code escaped', () => {
    expect(renderMarkdown('```\n<b>**x**</b>\n```')).toBe('<pre><code>&lt;b&gt;**x**&lt;/b&gt;</code></pre>')
    expect(renderMarkdown('`**x**` **y**')).toBe('<p><code>**x**</code> <strong>y</strong></p>')
  })

  it('allows only http(s), "/" and "#" links, escapes their address and text', () => {
    const html = renderMarkdown('[a](data:text/html,x) [b](JAVASCRIPT:x) [c](vbscript:x) [d](/p) [e](#h) [<i>](https://a.b/"onclick="x)')
    expect(html.match(/<a /g)).toHaveLength(3)
    expect(html).toContain('[a](data:text/html,x) [b](JAVASCRIPT:x) [c](vbscript:x)')
    expect(html).toContain('href="https://a.b/&quot;onclick=&quot;x"')
    expect(html).toContain('>&lt;i&gt;</a>')
  })

  it('escapes HTML in every block', () => {
    for (const src of ['# <b>', '- <b>', '> <b>', '| <b> |\n|---|\n| <b> |', '`<b>`', '**<b>**', '```\n<b>']) {
      expect(renderMarkdown(src), src).not.toContain('<b>')
    }
  })

  it('renders headings, quotes, rules, line breaks and inline marks', () => {
    expect(renderMarkdown('# A\n###### B')).toBe('<h3>A</h3><h6>B</h6>')
    expect(renderMarkdown('> a\n> - b\n\n---')).toBe('<blockquote><p>a</p><ul><li>b</li></ul></blockquote><hr>')
    expect(renderMarkdown('a\r\nb *c* ~~d~~ __e__ 2*3*4')).toBe('<p>a<br>b <em>c</em> <del>d</del> <strong>e</strong> 2*3*4</p>')
  })

  it('keeps "|" of a cell when it is escaped or in code', () => {
    const html = renderMarkdown('| a |\n|:-:|\n| x \\| `y|z` |')
    expect(html).toContain('<td style="text-align:center">x | <code>y|z</code></td>')
  })

  it('joins an indented line to its list item', () => {
    expect(renderMarkdown('1. a\n   b\n2. c')).toBe('<ol><li>a<br>b</li><li>c</li></ol>')
  })

  it('drops the closing marks of a heading', () => {
    expect(renderMarkdown('# a ##  ')).toBe('<h3>a</h3>')
    expect(renderMarkdown('# a # #')).toBe('<h3>a #</h3>')
    expect(renderMarkdown('# a#b')).toBe('<h3>a#b</h3>')
    expect(renderMarkdown('# #')).toBe('<h3></h3>')
    expect(renderMarkdown('#  ')).toBe('<h3></h3>')
  })

  it('finds a link and a mark after an unfinished one', () => {
    const link = '<a href="/u" target="_blank" rel="noopener noreferrer">b c</a>'
    expect(renderMarkdown('[] [a] [a]() [a](x[b c](/u)')).toBe(`<p>[] [a] [a]() [a](x${link}</p>`)
    expect(renderMarkdown('** a **b** ** ~~c')).toBe('<p>** a <strong>b</strong> ** ~~c</p>')
  })

  it('accepts spaces in every place of a table separator', () => {
    expect(renderMarkdown('a | b\n  :-:  |  --  |  ')).toContain('<th style="text-align:center">a</th><th>b</th>')
    expect(renderMarkdown('a | b\n- x')).not.toContain('<table>')
  })

  it('ends a line at U+2028 and U+2029', () => {
    expect(renderMarkdown('# a\u2028b\u2029c')).toBe('<h3>a</h3><p>b<br>c</p>')
  })

  // far above the real time (a few ms), far below the time of a pattern that starts again at every character
  it.each<[string, string]>([
    ['spaces in a heading', '# a' + ' '.repeat(3000) + 'b'],
    ['spaces in a heading after text', 'x\n# a' + ' '.repeat(3000) + 'b'],
    ['a line separator in a heading', '#' + ' '.repeat(500) + 'a\u2028b'],
    ['a line separator in a list item', '-' + ' '.repeat(50000) + 'a\u2028b'],
    ['"#" in a heading', '# a' + '#'.repeat(50000) + 'b'],
    ['"["', '['.repeat(50000)],
    ['open links', '[a](x'.repeat(20000)],
    ['open "**"', '**a '.repeat(25000)],
    ['open "__"', '__a '.repeat(25000)],
    ['open "~~"', '~~a '.repeat(25000)],
    ['spaces in a table separator', 'a|b\n-' + ' '.repeat(50000) + 'x'],
    ['spaces before a table separator', 'a|b\n' + ' '.repeat(50000) + 'x-'],
  ])('renders a long line quickly: %s', (_, source) => {
    const start = performance.now()
    renderMarkdown(source)
    expect(performance.now() - start).toBeLessThan(400)
  }, 60000)

  it('keeps marks in the address of a link', () => {
    for (const url of ['https://a.b/x__init__y', 'https://a.b/?q=*x*', 'https://a.b/~~x~~', 'https://a.b/**x**', 'https://a.b/?q=`c`']) {
      expect(renderMarkdown(`**[*t*](${url})**`)).toBe(
        `<p><strong><a href="${url}" target="_blank" rel="noopener noreferrer"><em>t</em></a></strong></p>`)
    }
    expect(renderMarkdown('[t](/`"<b>`)')).toContain('<a href="/`&quot;&lt;b&gt;`" ')
  })

  it('ignores NUL in the source', () => {
    expect(renderMarkdown('`x` a \u00000\u0000')).toBe('<p><code>x</code> a 0</p>')
  })

  it('shows quotes deeper than 50 levels as text', () => {
    const levels = (n: number) => renderMarkdown('>'.repeat(n) + 'a')
    expect(levels(50)).toBe('<blockquote>'.repeat(50) + '<p>a</p>' + '</blockquote>'.repeat(50))
    expect(levels(52)).toBe('<blockquote>'.repeat(50) + '<p>&gt;&gt;a</p>' + '</blockquote>'.repeat(50))
    expect(levels(20000).match(/<blockquote>/g)).toHaveLength(50)
  })
})

describe('TMarkdown', () => {
  it('renders source into .t-markdown', () => {
    const { container } = render(TMarkdown, { props: { source: '# Title' } })
    expect(container.querySelector('.t-markdown')!.innerHTML).toBe('<h3>Title</h3>')
  })
})
