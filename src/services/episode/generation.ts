import { generateEpisodeDraft } from '@/services/ai/generateEpisodeText'
import type { StoryCharacter } from '@/services/ai/types'
import { getPayloadCMS } from '@/services/cms/payload'

type StoryDoc = {
  id: string | number
  title: string
  genre: string
  worldRules: string
  characters?: StoryCharacter[] | null
  autoGenerationPaused?: boolean | null
}

export async function generateNextEpisodeForStory(storyId: string) {
  const payload = await getPayloadCMS()

  const story = (await payload.findByID({
    collection: 'stories',
    id: storyId,
    depth: 0,
  })) as StoryDoc | null

  if (!story) {
    throw new Error('Story not found')
  }

  if (story.autoGenerationPaused) {
    throw new Error('Auto-generation is paused for this story')
  }

  const lastEpResult = await payload.find({
    collection: 'episodes',
    where: { story: { equals: storyId } },
    sort: '-episodeNumber',
    limit: 1,
    depth: 0,
  })

  const last = lastEpResult.docs[0] as
    | { episodeNumber?: number; summary?: string | null }
    | undefined

  const nextNum = last?.episodeNumber != null ? last.episodeNumber + 1 : 1

  const prevSummary =
    last?.summary?.trim() ||
    'There is no prior episode yet. This is the opening installment—establish setting, characters, and conflict while honoring world rules.'

  const characters = Array.isArray(story.characters) ? story.characters : []

  const draft = await generateEpisodeDraft({
    storyTitle: story.title,
    genre: story.genre,
    worldRules: story.worldRules,
    characters,
    previousEpisodeSummary: prevSummary,
    nextEpisodeNumber: nextNum,
  })

  const clash = await payload.find({
    collection: 'episodes',
    where: {
      and: [{ story: { equals: storyId } }, { episodeNumber: { equals: nextNum } }],
    },
    limit: 1,
    depth: 0,
  })

  if (clash.docs.length) {
    throw new Error(`Episode ${nextNum} already exists for this story`)
  }

  const created = await payload.create({
    collection: 'episodes',
    data: {
      story: storyId,
      episodeNumber: nextNum,
      title: draft.title,
      summary: draft.summary,
      content: draft.content,
      nextEpisodeTeaser: draft.nextEpisodeTeaser,
      createdDate: new Date().toISOString(),
    },
  })

  return created
}

export async function pickDefaultStoryId(): Promise<string | null> {
  const payload = await getPayloadCMS()
  const res = await payload.find({
    collection: 'stories',
    where: { autoGenerationPaused: { equals: false } },
    sort: 'title',
    limit: 1,
    depth: 0,
  })
  const doc = res.docs[0]
  return doc ? String(doc.id) : null
}

export async function runScheduledGenerationForAllStories() {
  const payload = await getPayloadCMS()
  const stories = await payload.find({
    collection: 'stories',
    where: { autoGenerationPaused: { equals: false } },
    limit: 500,
    depth: 0,
  })

  const results: {
    storyId: string
    ok: boolean
    episodeId?: string | number
    error?: string
  }[] = []

  for (const s of stories.docs) {
    const id = String(s.id)
    try {
      const ep = await generateNextEpisodeForStory(id)
      results.push({ storyId: id, ok: true, episodeId: ep.id })
    } catch (e) {
      results.push({
        storyId: id,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
      })
    }
  }

  return results
}
