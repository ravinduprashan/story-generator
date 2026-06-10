import { NextResponse } from 'next/server'

import { assertSchedulerRequest } from '@/lib/schedulerAuth'
import { runScheduledGenerationForAllStories } from '@/services/episode/generation'

export async function POST(request: Request) {
  const unauthorized = assertSchedulerRequest(request)
  if (unauthorized) return unauthorized

  try {
    const results = await runScheduledGenerationForAllStories()
    return NextResponse.json({ ok: true, results })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    )
  }
}
