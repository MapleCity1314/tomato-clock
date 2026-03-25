import { createFileRoute } from '@tanstack/react-router'
import { createHealthPayload } from '../lib/health'

export const Route = createFileRoute('/health')({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(createHealthPayload(), {
          headers: {
            'Cache-Control': 'no-store, max-age=0',
          },
        })
      },
    },
  },
})
