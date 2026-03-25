import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ThemeToggle from './theme-toggle'

describe('ThemeToggle', () => {
  it('cycles through auto, light, dark, and back to auto', () => {
    render(<ThemeToggle />)

    const button = screen.getByRole('button', { name: /theme mode/i })

    expect(button.textContent).toBe('Auto')

    fireEvent.click(button)
    expect(button.textContent).toBe('Light')
    expect(window.localStorage.getItem('theme')).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')

    fireEvent.click(button)
    expect(button.textContent).toBe('Dark')
    expect(window.localStorage.getItem('theme')).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')

    fireEvent.click(button)
    expect(button.textContent).toBe('Auto')
    expect(window.localStorage.getItem('theme')).toBe('auto')
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
  })

  it('restores the saved mode on mount', () => {
    window.localStorage.setItem('theme', 'dark')

    render(<ThemeToggle />)

    const button = screen.getByRole('button', { name: /theme mode/i })

    expect(button.textContent).toBe('Dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
