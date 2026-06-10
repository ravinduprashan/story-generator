export type StoryCharacter = {
  name: string
  description: string
}

export type EpisodeDraft = {
  title: string
  summary: string
  content: string
  nextEpisodeTeaser: string
}

export type GenerationInput = {
  storyTitle: string
  genre: string
  worldRules: string
  characters: StoryCharacter[]
  previousEpisodeSummary: string
  nextEpisodeNumber: number
  /** Optional admin-provided outline; steers manual episode drafting. */
  episodeBrief?: string
}
