import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AnswerOptions } from './AnswerOptions'

const opts = ['C', 'Db', 'D', 'Eb']

describe('AnswerOptions', () => {
  it('renders all options', () => {
    render(<AnswerOptions options={opts} onSelect={vi.fn()} selected={null} correctIndex={0} showResult={false} />)
    opts.forEach(o => expect(screen.getAllByText(o).length).toBeGreaterThan(0))
  })

  it('calls onSelect with index on click', () => {
    const onSelect = vi.fn()
    render(<AnswerOptions options={opts} onSelect={onSelect} selected={null} correctIndex={0} showResult={false} />)
    fireEvent.click(screen.getByText('Db'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('shows correct answer green and wrong answer red when showResult=true', () => {
    const { container } = render(
      <AnswerOptions options={opts} onSelect={vi.fn()} selected={1} correctIndex={0} showResult={true} />
    )
    const buttons = container.querySelectorAll('button')
    expect(buttons[0].className).toMatch(/green/)
    expect(buttons[1].className).toMatch(/red/)
  })

  it('buttons are disabled when showResult=true', () => {
    const { container } = render(
      <AnswerOptions options={opts} onSelect={vi.fn()} selected={null} correctIndex={0} showResult={true} />
    )
    container.querySelectorAll('button').forEach(b => expect(b).toBeDisabled())
  })
})
