import Link from 'next/link'

export function SiteHeader() {
  return (
    <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-5">
        <Link href="/" className="group flex flex-col gap-0.5">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400">
            Serialized fiction
          </span>
          <span className="font-serif text-xl font-semibold text-stone-900 transition group-hover:text-amber-800 dark:text-stone-100 dark:group-hover:text-amber-300">
            AI Story Episode Generator
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium text-stone-600 dark:text-stone-400">
          <Link href="/" className="transition hover:text-stone-900 dark:hover:text-stone-100">
            Episodes
          </Link>
          <a
            href="/admin"
            className="rounded-full border border-stone-300 px-3 py-1.5 transition hover:border-amber-600 hover:text-amber-800 dark:border-stone-700 dark:hover:border-amber-500 dark:hover:text-amber-300"
          >
            Admin
          </a>
        </nav>
      </div>
    </header>
  )
}
