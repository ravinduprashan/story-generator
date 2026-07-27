import cron from 'node-cron'

import { runScheduledGenerationForAllStories } from '@/services/episode/generation'

let started = false

export function startScheduler(): void {
  if (started) return
  started = true

  if (process.env.VERCEL) {
    console.info(
      '[scheduler] Running on Vercel — episode generation is handled by Vercel Cron Jobs (/api/run-scheduler).',
    )
    return
  }

  const enabled =
    process.env.ENABLE_CRON === 'true' ||
    (process.env.NODE_ENV === 'production' && process.env.ENABLE_CRON !== 'false')

  if (!enabled) {
    console.info('[scheduler] Cron disabled. Set ENABLE_CRON=true to enable daily generation.')
    return
  }

  const schedule = process.env.CRON_SCHEDULE || '0 8 * * *'

  cron.schedule(schedule, async () => {
    console.info('[scheduler] Running daily episode job…')
    try {
      const results = await runScheduledGenerationForAllStories()
      const failures = results.filter((r) => !r.ok)
      console.info(
        `[scheduler] Done. ${results.length} stories processed; ${failures.length} failures.`,
      )
      if (failures.length) {
        console.warn('[scheduler] Errors:', failures.map((f) => `${f.storyId}: ${f.error}`))
      }
    } catch (e) {
      console.error('[scheduler] Job crashed:', e)
    }
  })

  console.info(`[scheduler] Registered cron "${schedule}" (ENABLE_CRON active).`)
}
