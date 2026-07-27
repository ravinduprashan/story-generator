import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

import { draftEpisodeFromBrief } from '@/services/episode/draftFromBrief'
import { getPayloadCMS } from '@/services/cms/payload'

/** AI draft generation can exceed the default serverless timeout. */
export const maxDuration = 300

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const payload = await getPayloadCMS()
  const hdrs = await headers()
  const { user } = await payload.auth({ headers: hdrs })

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: {
    storyId?: unknown
    episodeNumber?: unknown
    brief?: unknown
  }

  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const storyId = typeof body.storyId === 'string' ? body.storyId.trim() : ''
  const brief = typeof body.brief === 'string' ? body.brief.trim() : ''
  const episodeNumber =
    typeof body.episodeNumber === 'number' && Number.isInteger(body.episodeNumber)
      ? body.episodeNumber
      : undefined

  if (!storyId) {
    return NextResponse.json({ error: 'storyId is required' }, { status: 400 })
  }

  if (!brief) {
    return NextResponse.json({ error: 'brief is required' }, { status: 400 })
  }

  try {
    const draft = await draftEpisodeFromBrief({ storyId, brief, episodeNumber })
    return NextResponse.json({ ok: true, draft })
  } catch (e) {
    console.error('Draft generation error:', e)
  
    const message = e instanceof Error ? e.message : String(e)
  
    return NextResponse.json(
      {
        ok: false,
        error: message,
        stack: process.env.NODE_ENV === 'development'
          ? e instanceof Error
            ? e.stack
            : undefined
          : undefined,
      },
      { status: 500 }
    )
  }
}
