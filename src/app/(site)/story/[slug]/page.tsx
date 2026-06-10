import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { SiteHeader } from '@/components/site/SiteHeader'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export default async function StoryPage(props: Props) {
  const { slug } = await props.params
  const payload = await getPayload({ config })

  const storyRes = await payload.find({
    collection: 'stories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })

  const story = storyRes.docs[0]
  if (!story) notFound()

  const episodes = await payload.find({
    collection: 'episodes',
    where: { story: { equals: story.id } },
    sort: '-episodeNumber',
    limit: 200,
    depth: 0,
  })

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-14">
        <header className="space-y-3 border-b border-stone-200 pb-10 dark:border-stone-800">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400">
            {story.genre}
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-stone-900 dark:text-stone-50">
            {story.title}
          </h1>
          <section className="space-y-2 pt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">World rules</h2>
            <p className="whitespace-pre-wrap text-base leading-relaxed text-stone-700 dark:text-stone-300">
              {story.worldRules}
            </p>
          </section>
          <section className="space-y-3 pt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Characters</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {Array.isArray(story.characters) &&
                story.characters.map((c, i) => (
                  <li
                    key={`${c.name}-${i}`}
                    className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm dark:border-stone-800 dark:bg-stone-950"
                  >
                    <div className="font-semibold text-stone-900 dark:text-stone-100">{c.name}</div>
                    <p className="mt-1 leading-relaxed text-stone-600 dark:text-stone-400">{c.description}</p>
                  </li>
                ))}
            </ul>
          </section>
        </header>

        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-3 dark:border-stone-800">
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
              Episodes
            </h2>
            <span className="text-xs uppercase tracking-wider text-stone-500">
              {episodes.docs.length} total
            </span>
          </div>
          {episodes.docs.length === 0 ? (
            <p className="text-stone-600 dark:text-stone-400">
              No episodes yet for this series.
            </p>
          ) : (
            <ol className="flex flex-col gap-4">
              {episodes.docs.map((ep) => (
                <li key={String(ep.id)}>
                  <Link
                    href={`/story/${slug}/episode/${ep.episodeNumber}`}
                    className="group flex flex-col rounded-xl border border-transparent px-1 py-2 transition hover:border-stone-200 hover:bg-stone-50 dark:hover:border-stone-800 dark:hover:bg-stone-900/50"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Episode {ep.episodeNumber}
                      </span>
                      <time
                        className="text-xs text-stone-500"
                        dateTime={typeof ep.createdDate === 'string' ? ep.createdDate : undefined}
                      >
                        {typeof ep.createdDate === 'string'
                          ? new Date(ep.createdDate).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : ''}
                      </time>
                    </div>
                    <span className="mt-1 font-serif text-lg font-semibold text-stone-900 group-hover:text-amber-900 dark:text-stone-100 dark:group-hover:text-amber-300">
                      {String(ep.title)}
                    </span>
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600 dark:text-stone-400">
                      {String(ep.summary)}
                    </p>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </>
  )
}
