import type { EpisodeDraft, GenerationInput } from './types'

import { GoogleGenerativeAI } from '@google/generative-ai'
function buildPrompt(input: GenerationInput): string {
  const cast = input.characters
    .map((c) => `- ${c.name}: ${c.description}`)
    .join('\n')

  return `You are writing episode ${input.nextEpisodeNumber} of an ongoing serialized story.

STORY TITLE: ${input.storyTitle}
GENRE: ${input.genre}

WORLD RULES (must always be respected):
${input.worldRules}

MAIN CHARACTERS:
${cast}

PREVIOUS EPISODE SUMMARY (preserve continuity from these events):
${input.previousEpisodeSummary}
${
  input.episodeBrief?.trim()
    ? `
EDITOR'S EPISODE BRIEF (follow this direction closely):
${input.episodeBrief.trim()}
`
    : ''
}
TASK:
Write the next episode as engaging prose. Maintain continuity with the summary and character voices.
Resolve or deepen at least one plot thread while introducing meaningful tension.
Include a compelling hook for what comes next.

OUTPUT FORMAT REQUIREMENTS:

- Return ONLY valid JSON.
- Do not use markdown.
- Do not use code fences.
- Do not add explanations before or after the JSON.
- Ensure all JSON strings are escaped correctly.
- The response must be parseable with JSON.parse().

Schema:
{
  "title": "short episode title",
  "summary": "3-6 sentences recap suitable as memory for the next generation step",
  "content": "full episode text with paragraphs separated by \\n\\n",
  "nextEpisodeTeaser": "one or two sentences teaser for readers"
}`
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim()
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence?.[1]) return fence[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

function parseEpisodeDraft(raw: string): EpisodeDraft {
  const jsonText = extractJsonObject(raw)
  const parsed = JSON.parse(jsonText) as Partial<EpisodeDraft>
  if (
    typeof parsed.title !== 'string' ||
    typeof parsed.summary !== 'string' ||
    typeof parsed.content !== 'string' ||
    typeof parsed.nextEpisodeTeaser !== 'string'
  ) {
    throw new Error('AI response JSON missing required string fields')
  }
  return {
    title: parsed.title.trim(),
    summary: parsed.summary.trim(),
    content: parsed.content.trim(),
    nextEpisodeTeaser: parsed.nextEpisodeTeaser.trim(),
  }
}


async function generateWithGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set')
  }

  const genAI = new GoogleGenerativeAI(apiKey)

  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  })

  const result = await model.generateContent({
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  })

  const text = result.response.text()

  if (!text) {
    throw new Error('Gemini returned empty content')
  }

  return text
}

async function generateWithOllama(prompt: string): Promise<string> {
  const host = (process.env.OLLAMA_HOST || 'http://127.0.0.1:11434').replace(/\/$/, '')
  const model = process.env.OLLAMA_MODEL || 'llama3.2'
  const res = await fetch(`${host}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
    }),
  })
  if (!res.ok) {
    const t = await res.text()
    throw new Error(`Ollama error ${res.status}: ${t}`)
  }
  const data = (await res.json()) as { message?: { content?: string } }
  const text = data.message?.content
  if (!text) throw new Error('Ollama returned empty content')
  return text
}

async function generateWithHuggingFace(prompt: string): Promise<string> {
  const token = process.env.HUGGINGFACE_API_TOKEN
  if (!token) throw new Error('HUGGINGFACE_API_TOKEN is not set')

  const model =
    process.env.HUGGINGFACE_MODEL ||
    'mistralai/Mistral-7B-Instruct-v0.2'

  const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 4096,
        return_full_text: false,
      },
    }),
  })

  if (!res.ok) {
    const t = await res.text()
    throw new Error(`Hugging Face error ${res.status}: ${t}`)
  }

  const data = (await res.json()) as unknown
  if (Array.isArray(data) && data[0] && typeof data[0] === 'object' && 'generated_text' in data[0]) {
    return String((data[0] as { generated_text: string }).generated_text)
  }
  if (typeof data === 'object' && data !== null && 'generated_text' in data) {
    return String((data as { generated_text: string }).generated_text)
  }
  throw new Error('Unexpected Hugging Face response shape')
}

export async function generateEpisodeDraft(
  input: GenerationInput,
): Promise<EpisodeDraft> {
  const prompt = buildPrompt(input)

  const provider = (
    process.env.AI_PROVIDER || 'gemini'
  ).toLowerCase()

  let raw: string

  switch (provider) {
    case 'gemini':
      raw = await generateWithGemini(prompt)
      break

    case 'huggingface':
      raw = await generateWithHuggingFace(prompt)
      break

    case 'ollama':
      raw = await generateWithOllama(prompt)
      break

    default:
      throw new Error(
        `Unsupported AI_PROVIDER "${provider}"`,
      )
  }

  try {
    return parseEpisodeDraft(raw)
  } catch (error) {
    console.error('Raw AI Response:', raw)

    throw new Error(
      `Could not parse structured episode JSON from model output.\n\n${raw.slice(
        0,
        1000,
      )}`,
    )
  }
}
