import type { AIAction, AIProvider, AIRequestPayload } from '@/types/editor'

interface AIConfig {
  provider: AIProvider
  apiKey?: string
  baseUrl?: string
  model?: string
}

const defaultConfig: AIConfig = {
  provider: 'openai',
}

let config: AIConfig = { ...defaultConfig }

export function configureAI(newConfig: Partial<AIConfig>) {
  config = { ...config, ...newConfig }
}

export function getAIConfig(): AIConfig {
  return { ...config }
}

const actionPrompts: Record<AIAction, string> = {
  rewrite: 'متن زیر را بازنویسی کن و نسخه بهتری از آن ارائه بده. فقط متن بازنویسی شده را برگردان:',
  summarize: 'متن زیر را خلاصه کن. فقط خلاصه را برگردان:',
  translate: 'متن زیر را به انگلیسی ترجمه کن. فقط ترجمه را برگردان:',
  expand: 'متن زیر را بسط بده و جزئیات بیشتری اضافه کن. فقط متن بسط یافته را برگردان:',
  shorten: 'متن زیر را کوتاه‌تر کن بدون اینکه مفهوم اصلی از بین برود. فقط متن کوتاه شده را برگردان:',
  'improve-tone': 'لحن متن زیر را حرفه‌ای‌تر و مناسب‌تر کن. فقط متن اصلاح شده را برگردان:',
}

export function buildAIPrompt(payload: AIRequestPayload): string {
  const systemPrompt = actionPrompts[payload.action]
  return `${systemPrompt}\n\n${payload.text}`
}

export async function* streamAIResponse(
  payload: AIRequestPayload,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const prompt = buildAIPrompt(payload)

  const response = await fetch('/api/ai?XTransformPort=3000', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      action: payload.action,
      provider: payload.provider || config.provider,
    }),
    signal,
  })

  if (!response.ok) {
    throw new Error(`AI request failed: ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n')

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6)
        if (data === '[DONE]') return
        try {
          const parsed = JSON.parse(data)
          if (parsed.content) {
            yield parsed.content
          }
        } catch {
          // Skip unparseable chunks
        }
      }
    }
  }
}
