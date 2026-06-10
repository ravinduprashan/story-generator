import { generateEpisodeDraft } from '@/services/ai/generateEpisodeText'
import type { EpisodeDraft, StoryCharacter } from '@/services/ai/types'
import { getPayloadCMS } from '@/services/cms/payload'

type StoryDoc = {
  id: string | number
  title: string
  genre: string
  worldRules: string
  characters?: StoryCharacter[] | null
}

export type DraftEpisodeFromBriefInput = {
  storyId: string
  brief: string
  episodeNumber?: number
}

export type DraftEpisodeFromBriefResult = EpisodeDraft & {
  episodeNumber: number
}

export async function draftEpisodeFromBrief(
  input: DraftEpisodeFromBriefInput,
): Promise<DraftEpisodeFromBriefResult> {
  const brief = input.brief.trim()
  if (!brief) {
    throw new Error('Episode brief is required')
  }

  const payload = await getPayloadCMS()

  const story = (await payload.findByID({
    collection: 'stories',
    id: input.storyId,
    depth: 0,
  })) as StoryDoc | null

  if (!story) {
    throw new Error('Story not found')
  }

  const lastEpResult = await payload.find({
    collection: 'episodes',
    where: { story: { equals: input.storyId } },
    sort: '-episodeNumber',
    limit: 1,
    depth: 0,
  })

  const last = lastEpResult.docs[0] as
    | { episodeNumber?: number; summary?: string | null }
    | undefined

  const episodeNumber =
    input.episodeNumber != null
      ? input.episodeNumber
      : last?.episodeNumber != null
        ? last.episodeNumber + 1
        : 1

  if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
    throw new Error('Episode number must be a positive integer')
  }

  const prevSummary =
    episodeNumber === 1
      ? 'There is no prior episode yet. This is the opening installment—establish setting, characters, and conflict while honoring world rules.'
      : last?.episodeNumber === episodeNumber - 1 && last?.summary?.trim()
        ? last.summary.trim()
        : (
            await payload.find({
              collection: 'episodes',
              where: {
                and: [
                  { story: { equals: input.storyId } },
                  { episodeNumber: { equals: episodeNumber - 1 } },
                ],
              },
              limit: 1,
              depth: 0,
            })
          ).docs[0]?.summary?.trim() ||
          'Continue from the established story. Honor world rules and character voices.'

  const characters = Array.isArray(story.characters) ? story.characters : []

  const draft = await generateEpisodeDraft({
    storyTitle: story.title,
    genre: story.genre,
    worldRules: story.worldRules,
    characters,
    previousEpisodeSummary: prevSummary,
    nextEpisodeNumber: episodeNumber,
    episodeBrief: brief,
  })

  return {
    ...draft,
    episodeNumber,
  }
}
