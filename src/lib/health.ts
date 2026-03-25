import { siteConfig } from '../config/site'

const appStartedAt = Date.now()

export interface HealthPayload {
  status: 'ok'
  service: string
  timestamp: string
  uptimeSeconds: number
}

export function createHealthPayload(
  now = new Date(),
  startedAt = appStartedAt,
): HealthPayload {
  return {
    status: 'ok',
    service: siteConfig.serviceName,
    timestamp: now.toISOString(),
    uptimeSeconds: Math.max(0, Math.floor((now.getTime() - startedAt) / 1_000)),
  }
}
