import { NextResponse } from 'next/server'

export function assertSchedulerRequest(request: Request): NextResponse | null {
  const secret = process.env.SCHEDULER_SECRET
  if (!secret) return null

  const header = request.headers.get('x-scheduler-secret')
  if (header !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return null
}
