import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../routes/index'

describe('home route', () => {
  let playSpy: ReturnType<typeof vi.spyOn>
  let pauseSpy: ReturnType<typeof vi.spyOn>
  let loadSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.useFakeTimers()
    playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined)
    pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {})
    loadSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'load')
      .mockImplementation(() => {})
  })

  afterEach(() => {
    vi.useRealTimers()
    playSpy.mockRestore()
    pauseSpy.mockRestore()
    loadSpy.mockRestore()
  })

  it('shows the wall clock and timer setup dialog on first render', () => {
    render(<App />)

    const minutesInput = screen.getByLabelText<HTMLInputElement>('Minutes')
    const secondsInput = screen.getByLabelText<HTMLInputElement>('Seconds')

    expect(screen.getByAltText('Wall clock')).toBeTruthy()
    expect(screen.getByRole('dialog', { name: 'Set timer' })).toBeTruthy()
    expect(minutesInput.value).toBe('25')
    expect(secondsInput.value).toBe('00')
  })

  it('closes the timer setup dialog after confirming a valid duration', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText('Minutes'), {
      target: { value: '15' },
    })
    fireEvent.change(screen.getByLabelText('Seconds'), {
      target: { value: '30' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'confirm' }))

    expect(screen.getByRole('dialog', { name: 'Set timer' })).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(screen.queryByRole('dialog', { name: 'Set timer' })).toBeNull()
    expect(
      screen.getByTestId('scene-video-layer-0').getAttribute('src'),
    ).toContain('bg-activate-night')
  })

  it('toggles the voice icon and keeps the new state after click', () => {
    render(<App />)

    const voiceButton = screen.getByRole('button', { name: 'voice' })
    const voiceImage = voiceButton.querySelector('img')

    expect(voiceImage?.getAttribute('src')).toContain('voice-closed')

    fireEvent.click(voiceButton)

    expect(voiceImage?.getAttribute('src')).toContain('voice-opend')

    fireEvent.click(voiceButton)

    expect(voiceImage?.getAttribute('src')).toContain('voice-closed')
  })

  it('opens and closes the gallery dialog from the gallery button', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'gallery' }))

    expect(screen.getByRole('dialog', { name: 'Gallery' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '皇冠番茄' })).toBeTruthy()

    const galleryViewport = screen.getByLabelText('Gallery cards')
    Object.defineProperty(galleryViewport, 'clientWidth', {
      configurable: true,
      value: 240,
    })
    Object.defineProperty(galleryViewport, 'scrollLeft', {
      configurable: true,
      value: 240,
      writable: true,
    })

    fireEvent.scroll(galleryViewport)

    expect(screen.getByRole('heading', { name: '财宝番茄' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '切换开发者模式' }))

    expect(screen.getAllByText('?').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('dialog', { name: 'Gallery' }))

    expect(screen.getByRole('dialog', { name: 'Gallery' })).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(screen.queryByRole('dialog', { name: 'Gallery' })).toBeNull()
  })

  it('updates wall clock hand rotations from the selected countdown duration', () => {
    render(<App />)

    const wallClock = screen.getByTestId('wall-clock')

    expect(wallClock.style.getPropertyValue('--minute-hand-rotation')).toBe(
      '150.000deg',
    )

    fireEvent.change(screen.getByLabelText('Minutes'), {
      target: { value: '10' },
    })
    fireEvent.change(screen.getByLabelText('Seconds'), {
      target: { value: '30' },
    })

    expect(wallClock.style.getPropertyValue('--minute-hand-rotation')).toBe(
      '63.000deg',
    )
  })

  it('starts the clock movement after the setup dialog closes', () => {
    render(<App />)

    const wallClock = screen.getByTestId('wall-clock')

    fireEvent.click(screen.getByRole('button', { name: 'confirm' }))

    act(() => {
      vi.advanceTimersByTime(420)
    })

    expect(screen.queryByRole('dialog', { name: 'Set timer' })).toBeNull()
    expect(wallClock.style.getPropertyValue('--minute-hand-rotation')).toBe(
      '150.000deg',
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(
      Number.parseFloat(
        wallClock.style.getPropertyValue('--minute-hand-rotation'),
      ),
    ).toBeLessThan(150)
  })

  it('switches from the activate loops into the washing video without replacing the active layer abruptly', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'confirm' }))

    act(() => {
      vi.advanceTimersByTime(420)
    })

    const firstLayer = screen.getByTestId('scene-video-layer-0')
    const secondLayer = screen.getByTestId('scene-video-layer-1')

    expect(firstLayer.getAttribute('src')).toContain('bg-activate-night')
    expect(secondLayer.getAttribute('src')).toContain('bg-activate-night')
    expect(firstLayer.getAttribute('data-active')).toBe('true')

    fireEvent.ended(firstLayer)

    expect(secondLayer.getAttribute('data-active')).toBe('true')
    expect(firstLayer.getAttribute('src')).toContain('washing-action-night')

    fireEvent.ended(secondLayer)

    expect(firstLayer.getAttribute('data-active')).toBe('true')
    expect(firstLayer.getAttribute('src')).toContain('washing-action-night')
    expect(firstLayer.hasAttribute('loop')).toBe(true)
  })
})
