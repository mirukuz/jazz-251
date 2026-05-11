import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTimer } from './useTimer'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('useTimer', () => {
  it('starts at progress 1', () => {
    const onExpire = vi.fn()
    const { result } = renderHook(() => useTimer({ durationMs: 2000, onExpire, active: true }))
    expect(result.current.progress).toBe(1)
  })

  it('calls onExpire after durationMs elapses', () => {
    const onExpire = vi.fn()
    renderHook(() => useTimer({ durationMs: 2000, onExpire, active: true }))
    act(() => { vi.advanceTimersByTime(2100) })
    expect(onExpire).toHaveBeenCalledOnce()
  })

  it('does not call onExpire when inactive', () => {
    const onExpire = vi.fn()
    renderHook(() => useTimer({ durationMs: 2000, onExpire, active: false }))
    act(() => { vi.advanceTimersByTime(3000) })
    expect(onExpire).not.toHaveBeenCalled()
  })

  it('resets to 1 when active becomes false', () => {
    const onExpire = vi.fn()
    const { result, rerender } = renderHook(
      ({ active }) => useTimer({ durationMs: 2000, onExpire, active }),
      { initialProps: { active: true } }
    )
    act(() => { vi.advanceTimersByTime(500) })
    rerender({ active: false })
    expect(result.current.progress).toBe(1)
  })
})
