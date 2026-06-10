export default function SiteLoading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent dark:border-amber-400" />
      <p className="text-sm font-medium text-stone-600 dark:text-stone-400">Loading story…</p>
    </div>
  )
}
