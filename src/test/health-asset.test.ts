import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

describe('health asset', () => {
  it('matches the frontend deployment contract', async () => {
    const filePath = path.join(process.cwd(), 'public', 'health.json')
    const content = await readFile(filePath, 'utf-8')
    const payload = JSON.parse(content) as {
      runtime: string
      service: string
      status: string
      uiDecoupledFromServer: boolean
    }

    expect(payload).toEqual({
      status: 'ok',
      service: 'tomato-clock',
      runtime: 'static-frontend',
      uiDecoupledFromServer: true,
    })
  })
})
