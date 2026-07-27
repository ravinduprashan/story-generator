import { NextResponse } from 'next/server'

function hasValidCronAuth(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) return false

  const authHeader = request.headers.get('authorization')
  return authHeader === `Bearer ${cronSecret}`
}

function hasValidSchedulerSecret(request: Request): boolean {
  const secret = process.env.SCHEDULER_SECRET
  if (!secret) return false

  return request.headers.get('x-scheduler-secret') === secret
}

export function assertSchedulerRequest(request: Request): NextResponse | null {
  const cronSecret = process.env.CRON_SECRET
  const schedulerSecret = process.env.SCHEDULER_SECRET

  if (!cronSecret && !schedulerSecret) return null

  if (hasValidCronAuth(request) || hasValidSchedulerSecret(request)) {
    return null
  }

  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
