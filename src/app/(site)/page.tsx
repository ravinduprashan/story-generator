import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'

import { SiteHeader } from '@/components/site/SiteHeader'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })

  const stories = await payload.find({
    collection: 'stories',
    sort: 'title',
    limit: 50,
    depth: 0,
  })

  const latest = await payload.find({
    collection: 'episodes',
    sort: '-createdDate',
    limit: 12,
    depth: 2,
  })

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-14">
        <section className="space-y-4">
          <p className="font-serif text-4xl font-semibold leading-tight text-stone-900 dark:text-stone-50 md:text-5xl">
            Stories told one episode at a time—automatically continued with continuity in mind.
          </p>
          <p className="max-w-2xl text-lg leading-relaxed text-stone-600 dark:text-stone-400">
            Browse public episodes below. Authors configure characters and world rules in Payload; the generator
            drafts the next chapter using your previous episode summary as memory.
          </p>
        </section>

        <section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-3 dark:border-stone-800">
              <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
                Latest episodes
              </h2>
              <span className="text-xs uppercase tracking-wider text-stone-500">
                Newest first
              </span>
            </div>
            {latest.docs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-5 py-10 text-center text-stone-600 dark:border-stone-700 dark:bg-stone-900/40 dark:text-stone-400">
                No episodes yet. Create a story in the admin, then generate or wait for the scheduler.
              </p>
            ) : (
              <ul className="flex flex-col gap-5">
                {latest.docs
                  .map((ep) => {
                    const storyRel = ep.story as
                      | string
                      | { slug?: string; title?: string; id?: string | number }
                    const storySlug =
                      typeof storyRel === 'object' && storyRel?.slug ? storyRel.slug : null
                    const storyTitle =
                      typeof storyRel === 'object' && storyRel?.title ? storyRel.title : 'Story'

                    if (!storySlug || typeof ep.episodeNumber !== 'number') {
                      return null
                    }

                    return (
                      <li key={String(ep.id)}>
                        <Link
                          href={`/story/${storySlug}/episode/${ep.episodeNumber}`}
                          className="group block rounded-2xl border border-stone-200/90 bg-white px-6 py-5 shadow-sm transition hover:border-amber-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-950 dark:hover:border-amber-700"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                              {storyTitle}
                            </span>
                            <span className="text-xs text-stone-500">
                              Episode {ep.episodeNumber}
                            </span>
                          </div>
                          <h3 className="mt-2 font-serif text-xl font-semibold text-stone-900 group-hover:text-amber-900 dark:text-stone-100 dark:group-hover:text-amber-200">
                            {String(ep.title)}
                          </h3>
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                            {String(ep.summary)}
                          </p>
                        </Link>
                      </li>
                    )
                  })
                  .filter(Boolean)}
              </ul>
            )}
          </div>

          <aside className="space-y-4 rounded-2xl border border-stone-200 bg-gradient-to-b from-amber-50/80 to-white p-6 dark:border-stone-800 dark:from-stone-900 dark:to-stone-950">
            <h2 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              Series catalog
            </h2>
            {stories.docs.length === 0 ? (
              <p className="text-sm text-stone-600 dark:text-stone-400">
                No stories published yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {stories.docs.map((s) => (
                  <li key={String(s.id)}>
                    <Link
                      href={`/story/${s.slug}`}
                      className="flex flex-col rounded-lg px-2 py-2 text-sm transition hover:bg-white/80 dark:hover:bg-stone-900"
                    >
                      <span className="font-medium text-stone-900 dark:text-stone-100">{s.title}</span>
                      <span className="text-xs text-stone-500">{s.genre}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </section>
      </main>
    </>
  )
}
