import { describe, expect, it } from 'vitest'
import { createHealthPayload } from './health'

describe('createHealthPayload', () => {
  it('creates a stable health payload', () => {
    const now = new Date('2026-03-25T14:00:05.000Z')

    expect(createHealthPayload(now, now.getTime() - 6_800)).toEqual({
      status: 'ok',
      service: 'tomato-clock',
      timestamp: '2026-03-25T14:00:05.000Z',
      uptimeSeconds: 6,
    })
  })

  it('never returns a negative uptime', () => {
    const now = new Date('2026-03-25T14:00:05.000Z')

    expect(createHealthPayload(now, now.getTime() + 5_000).uptimeSeconds).toBe(
      0,
    )
  })
})
