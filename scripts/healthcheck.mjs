import { spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'

const host = process.env.HEALTHCHECK_HOST ?? '127.0.0.1'
const port = Number.parseInt(process.env.PORT ?? '4173', 10)
const url = `http://${host}:${port}/health.json`
const timeoutMs = 30_000
const viteBinary = path.join(
  process.cwd(),
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'vite.cmd' : 'vite',
)

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function waitForHealthyEndpoint() {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, {
        headers: {
          accept: 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Health endpoint returned ${response.status}`)
      }

      const payload = await response.json()
      if (payload.status !== 'ok') {
        throw new Error(`Unexpected health payload: ${JSON.stringify(payload)}`)
      }

      return payload
    } catch {
      await sleep(1_000)
    }
  }

  throw new Error(`Timed out waiting for ${url}`)
}

async function main() {
  const preview = spawn(
    viteBinary,
    ['preview', '--host', host, '--port', String(port)],
    {
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )

  const previewExit = once(preview, 'exit').then(([code, signal]) => {
    throw new Error(
      `Preview server exited before healthcheck completed (code=${code}, signal=${signal})`,
    )
  })

  preview.stdout.on('data', (chunk) => {
    process.stdout.write(chunk)
  })

  preview.stderr.on('data', (chunk) => {
    process.stderr.write(chunk)
  })

  try {
    const payload = await Promise.race([waitForHealthyEndpoint(), previewExit])
    process.stdout.write(
      `Healthcheck passed for ${payload.service} at ${url}\n`,
    )
  } finally {
    preview.kill('SIGTERM')
    await Promise.race([once(preview, 'exit'), sleep(2_000)])
  }
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  )
  process.exitCode = 1
})
