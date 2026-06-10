import type { CollectionConfig } from 'payload'

export const Stories: CollectionConfig = {
  slug: 'stories',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'genre', 'autoGenerationPaused', 'updatedAt'],
    description:
      'Define your series bible: characters, tone, and rules the AI must respect between episodes.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Used in public URLs (e.g. “neon-rift”). Lowercase, hyphens.',
      },
    },
    {
      name: 'genre',
      type: 'text',
      required: true,
    },
    {
      name: 'characters',
      type: 'array',
      minRows: 1,
      labels: {
        singular: 'Character',
        plural: 'Characters',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
      ],
    },
    {
      name: 'worldRules',
      type: 'textarea',
      required: true,
      label: 'World rules',
      admin: {
        description: 'Hard constraints: magic systems, tech level, tone, continuity guardrails.',
      },
    },
    {
      name: 'autoGenerationPaused',
      type: 'checkbox',
      label: 'Pause automatic episode generation',
      defaultValue: false,
      admin: {
        description: 'When enabled, the daily job skips this story.',
      },
    },
  ],
}
