import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { KeyboardVisual } from './KeyboardVisual'

describe('KeyboardVisual', () => {
  it('renders 7 white keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-white-key]')).toHaveLength(7)
  })

  it('renders 5 black keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-black-key]')).toHaveLength(5)
  })

  it('highlights correct keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={['B', 'F']} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-highlighted="true"]')).toHaveLength(2)
  })

  it('calls onKeyClick when a key is clicked', () => {
    const onKeyClick = vi.fn()
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={onKeyClick} />)
    const whiteKey = container.querySelector('[data-white-key]') as HTMLElement
    whiteKey.click()
    expect(onKeyClick).toHaveBeenCalled()
  })
})
