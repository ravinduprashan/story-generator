'use client'

import type { UIFieldClientComponent } from 'payload'
import { useCallback, useState } from 'react'
import { Banner, Button, toast, useAllFormFields, useFormFields } from '@payloadcms/ui'

import './GenerateEpisodeFromBrief.scss'

function resolveStoryId(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (typeof value === 'number') return String(value)
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'string' && id.trim()) return id.trim()
    if (typeof id === 'number') return String(id)
  }
  return null
}

export const GenerateEpisodeFromBrief: UIFieldClientComponent = () => {
  const [brief, setBrief] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const storyId = useFormFields(([fields]) => resolveStoryId(fields.story?.value))
  const episodeNumber = useFormFields(([fields]) => {
    const value = fields.episodeNumber?.value
    return typeof value === 'number' ? value : undefined
  })

  const [, dispatchFields] = useAllFormFields()

  const setFieldValue = useCallback(
    (path: string, value: string | number) => {
      dispatchFields({
        type: 'UPDATE',
        path,
        value,
      })
    },
    [dispatchFields],
  )

  const handleGenerate = useCallback(async () => {
    setError(null)

    if (!storyId) {
      setError('Select a story before generating.')
      return
    }

    if (!brief.trim()) {
      setError('Describe what should happen in this episode.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/admin/generate-episode-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          storyId,
          brief: brief.trim(),
          episodeNumber,
        }),
      })

      const data = (await res.json()) as {
        ok?: boolean
        error?: string
        draft?: {
          title: string
          summary: string
          content: string
          nextEpisodeTeaser: string
          episodeNumber: number
        }
      }

      if (!res.ok || !data.ok || !data.draft) {
        throw new Error(data.error || `Generation failed (${res.status})`)
      }

      const { draft } = data

      if (episodeNumber == null) {
        setFieldValue('episodeNumber', draft.episodeNumber)
      }

      setFieldValue('title', draft.title)
      setFieldValue('summary', draft.summary)
      setFieldValue('content', draft.content)
      setFieldValue('nextEpisodeTeaser', draft.nextEpisodeTeaser)

      toast.success('Episode draft generated. Review and edit before saving.')
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e)
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }, [brief, episodeNumber, setFieldValue, storyId])

  return (
    <div className="generate-episode-from-brief">
      <h3 className="generate-episode-from-brief__title">Generate with AI</h3>
      <p className="generate-episode-from-brief__description">
        Describe what should happen in this episode. The AI uses your story bible and the previous
        episode summary, then fills in the fields below for you to review.
      </p>

      <label className="generate-episode-from-brief__label" htmlFor="episode-brief">
        Episode brief
      </label>
      <textarea
        className="generate-episode-from-brief__textarea"
        id="episode-brief"
        rows={4}
        placeholder="e.g. Mara discovers the hidden archive beneath the cathedral and confronts the archivist about the missing pages."
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        disabled={loading}
      />

      {error ? (
        <Banner type="error">
          <p>{error}</p>
        </Banner>
      ) : null}

      <Button buttonStyle="primary" disabled={loading} onClick={() => void handleGenerate()}>
        {loading ? 'Generating…' : 'Generate episode from brief'}
      </Button>
    </div>
  )
}
