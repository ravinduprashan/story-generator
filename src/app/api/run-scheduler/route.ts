import { NextResponse } from 'next/server'

import { assertSchedulerRequest } from '@/lib/schedulerAuth'
import { runScheduledGenerationForAllStories } from '@/services/episode/generation'

/** AI generation for multiple stories can exceed the default serverless timeout. */
export const maxDuration = 300

export const dynamic = 'force-dynamic'

async function handleRunScheduler() {
  const results = await runScheduledGenerationForAllStories()
  return NextResponse.json({ ok: true, results })
}

export async function GET(request: Request) {
  const unauthorized = assertSchedulerRequest(request)
  if (unauthorized) return unauthorized

  try {
    return await handleRunScheduler()
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  const unauthorized = assertSchedulerRequest(request)
  if (unauthorized) return unauthorized

  try {
    return await handleRunScheduler()
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    )
  }
}
