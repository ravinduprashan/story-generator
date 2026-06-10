import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { SiteHeader } from '@/components/site/SiteHeader'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string; episodeNumber: string }>
}

export default async function EpisodePage(props: Props) {
  const { slug, episodeNumber: epParam } = await props.params
  const episodeNumber = Number.parseInt(epParam, 10)
  if (!Number.isFinite(episodeNumber) || episodeNumber < 1) notFound()

  const payload = await getPayload({ config })

  const storyRes = await payload.find({
    collection: 'stories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })

  const story = storyRes.docs[0]
  if (!story) notFound()

  const epRes = await payload.find({
    collection: 'episodes',
    where: {
      and: [{ story: { equals: story.id } }, { episodeNumber: { equals: episodeNumber } }],
    },
    limit: 1,
    depth: 0,
  })

  const episode = epRes.docs[0]
  if (!episode) notFound()

  const neighbors = await payload.find({
    collection: 'episodes',
    where: { story: { equals: story.id } },
    sort: 'episodeNumber',
    limit: 500,
    depth: 0,
  })

  const nums = neighbors.docs.map((d) => d.episodeNumber as number).sort((a, b) => a - b)
  const idx = nums.indexOf(episodeNumber)
  const prevNum = idx > 0 ? nums[idx - 1] : null
  const nextNum = idx >= 0 && idx < nums.length - 1 ? nums[idx + 1] : null

  const paragraphs = String(episode.content)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <>
      <SiteHeader />
      <article className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-14">
        <nav className="flex flex-wrap justify-between gap-4 text-sm text-stone-600 dark:text-stone-400">
          <Link href="/" className="hover:text-amber-800 dark:hover:text-amber-300">
            ← All episodes
          </Link>
          <Link href={`/story/${slug}`} className="hover:text-amber-800 dark:hover:text-amber-300">
            Series overview
          </Link>
        </nav>

        <header className="space-y-4 border-b border-stone-200 pb-10 dark:border-stone-800">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400">
            {story.title} · Episode {episode.episodeNumber}
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-stone-900 dark:text-stone-50">
            {String(episode.title)}
          </h1>
          <p className="text-lg leading-relaxed text-stone-700 dark:text-stone-300">{String(episode.summary)}</p>
          <p className="text-xs text-stone-500">
            Published{' '}
            {typeof episode.createdDate === 'string'
              ? new Date(episode.createdDate).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : ''}
          </p>
        </header>

        <div className="prose-story space-y-6">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-lg leading-[1.75] text-stone-800 dark:text-stone-200">
              {p}
            </p>
          ))}
        </div>

        {episode.nextEpisodeTeaser ? (
          <aside className="rounded-2xl border border-amber-200/80 bg-amber-50/90 px-6 py-5 dark:border-amber-900/60 dark:bg-amber-950/40">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Next time
            </p>
            <p className="mt-2 font-serif text-lg italic text-stone-900 dark:text-stone-100">
              {String(episode.nextEpisodeTeaser)}
            </p>
          </aside>
        ) : null}

        <footer className="flex flex-wrap justify-between gap-6 border-t border-stone-200 pt-10 dark:border-stone-800">
          <div>
            {prevNum != null ? (
              <Link
                href={`/story/${slug}/episode/${prevNum}`}
                className="text-sm font-medium text-stone-700 hover:text-amber-900 dark:text-stone-300 dark:hover:text-amber-300"
              >
                ← Episode {prevNum}
              </Link>
            ) : (
              <span className="text-sm text-stone-400">First episode</span>
            )}
          </div>
          <div className="text-right">
            {nextNum != null ? (
              <Link
                href={`/story/${slug}/episode/${nextNum}`}
                className="text-sm font-medium text-stone-700 hover:text-amber-900 dark:text-stone-300 dark:hover:text-amber-300"
              >
                Episode {nextNum} →
              </Link>
            ) : (
              <span className="text-sm text-stone-400">Latest episode</span>
            )}
          </div>
        </footer>
      </article>
    </>
  )
}
