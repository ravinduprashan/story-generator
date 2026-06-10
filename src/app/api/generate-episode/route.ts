import { NextResponse } from 'next/server'

import { assertSchedulerRequest } from '@/lib/schedulerAuth'
import { generateNextEpisodeForStory, pickDefaultStoryId } from '@/services/episode/generation'

export async function POST(request: Request) {
  const unauthorized = assertSchedulerRequest(request)
  if (unauthorized) return unauthorized

  let storyId: string | undefined
  try {
    const body = (await request.json()) as { storyId?: unknown }
    storyId = typeof body.storyId === 'string' ? body.storyId : undefined
  } catch {
    storyId = undefined
  }

  if (!storyId) {
    const fallback = await pickDefaultStoryId()
    if (!fallback) {
      return NextResponse.json(
        {
          error:
            'No eligible story found. Create a story in the admin or pass { "storyId": "<id>" } for an active (non-paused) story.',
        },
        { status: 400 },
      )
    }
    storyId = fallback
  }

  try {
    const episode = await generateNextEpisodeForStory(storyId)
    return NextResponse.json({
      ok: true,
      episodeId: episode.id,
      storyId,
      episodeNumber: (episode as { episodeNumber?: number }).episodeNumber,
    })
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    const paused = message.includes('paused')
    return NextResponse.json({ ok: false, error: message }, { status: paused ? 409 : 500 })
  }
}
