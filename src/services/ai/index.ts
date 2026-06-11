import type { AIAction, AIProvider, AIRequestPayload } from '@/types/editor'
import { AI_PROVIDER_CONFIG } from '@/types/editor'

interface AIConfig {
  provider: AIProvider
  apiKey?: string
  baseUrl?: string
  model?: string
  temperature?: number
  maxTokens?: number
}

const defaultConfig: AIConfig = {
  provider: 'zai',
}

let config: AIConfig = { ...defaultConfig }

export function configureAI(newConfig: Partial<AIConfig>) {
  config = { ...config, ...newConfig }
}

export function getAIConfig(): AIConfig {
  return { ...config }
}

const actionPrompts: Record<AIAction, { system: string; user: string }> = {
  rewrite: {
    system: 'تو یک ویرایشگر متن حرفه‌ای هستی. متن را بازنویسی کن و نسخه بهتری ارائه بده. فقط متن بازنویسی شده را برگردان، بدون توضیح اضافی.',
    user: 'متن زیر را بازنویسی کن:\n\n{text}',
  },
  summarize: {
    system: 'تو یک متخصص خلاصه‌سازی هستی. متن را به صورت خلاصه و مفید ارائه بده. فقط خلاصه را برگردان.',
    user: 'متن زیر را خلاصه کن:\n\n{text}',
  },
  translate: {
    system: 'تو یک مترجم حرفه‌ای هستی. متن را به زبان هدف ترجمه کن. فقط ترجمه را برگردان.',
    user: 'متن زیر را به {lang} ترجمه کن:\n\n{text}',
  },
  expand: {
    system: 'تو یک نویسنده خلاق هستی. متن را بسط بده و جزئیات بیشتری اضافه کن. فقط متن بسط‌یافته را برگردان.',
    user: 'متن زیر را بسط بده و جزئیات بیشتر اضافه کن:\n\n{text}',
  },
  shorten: {
    system: 'تو یک ویرایشگر متن هستی. متن را کوتاه‌تر کن بدون اینکه مفهوم اصلی از بین برود. فقط متن کوتاه‌شده را برگردان.',
    user: 'متن زیر را کوتاه‌تر کن:\n\n{text}',
  },
  'improve-tone': {
    system: 'تو یک متخصص لحن نوشتاری هستی. لحن متن را حرفه‌ای‌تر و مناسب‌تر کن. فقط متن اصلاح‌شده را برگردان.',
    user: 'لحن متن زیر را بهبود بده:\n\n{text}',
  },
  'fix-grammar': {
    system: 'تو یک ویراستار حرفه‌ای هستی. غلط‌های املایی، نگارشی و دستوری را اصلاح کن. فقط متن اصلاح‌شده را برگردان.',
    user: 'غلط‌های نگارشی متن زیر را اصلاح کن:\n\n{text}',
  },
  'make-formal': {
    system: 'تو یک متخصص نوشتار رسمی هستی. متن را به لحن رسمی و اداری تبدیل کن. فقط متن رسمی را برگردان.',
    user: 'متن زیر را رسمی کن:\n\n{text}',
  },
  'make-casual': {
    system: 'تو یک متخصص نوشتار غیررسمی هستی. متن را به لحن دوستانه و صمیمی تبدیل کن. فقط متن غیررسمی را برگردان.',
    user: 'متن زیر را غیررسمی و دوستانه کن:\n\n{text}',
  },
  explain: {
    system: 'تو یک معلم صبور هستی. متن را به زبان ساده و قابل فهم توضیح بده.',
    user: 'متن زیر را به زبان ساده توضیح بده:\n\n{text}',
  },
  'continue-writing': {
    system: 'تو یک نویسنده هستی. نوشتن متن را ادامه بده. فقط ادامه متن را بنویس.',
    user: 'ادامه متن زیر را بنویس:\n\n{text}',
  },
  'generate-headline': {
    system: 'تو یک متخصص عنوان‌نویسی هستی. ۳ عنوان جذاب و مناسب برای متن پیشنهاد بده. هر عنوان در یک خط جدید.',
    user: 'برای متن زیر عنوان مناسب پیشنهاد بده:\n\n{text}',
  },
}

const languageNames: Record<string, string> = {
  en: 'انگلیسی',
  fa: 'فارسی',
  ar: 'عربی',
  fr: 'فرانسوی',
  de: 'آلمانی',
  es: 'اسپانیایی',
  tr: 'ترکی',
  ru: 'روسی',
  zh: 'چینی',
  ja: 'ژاپنی',
}

export function buildAIPrompt(payload: AIRequestPayload): { system: string; user: string } {
  const template = actionPrompts[payload.action]
  if (!template) {
    return {
      system: 'تو یک دستیار هوشمند ویرایش متن هستی. فقط متن درخواست شده را برگردان.',
      user: payload.text,
    }
  }

  let userPrompt = template.user.replace('{text}', payload.text)

  if (payload.action === 'translate' && payload.language) {
    const langName = languageNames[payload.language] || payload.language
    userPrompt = userPrompt.replace('{lang}', langName)
  }

  if (payload.customPrompt) {
    userPrompt += '\n\nتوضیح اضافی کاربر: ' + payload.customPrompt
  }

  return {
    system: template.system,
    user: userPrompt,
  }
}

export async function* streamAIResponse(
  payload: AIRequestPayload,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const { system, user } = buildAIPrompt(payload)

  const response = await fetch('/api/ai?XTransformPort=3000', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: user,
      systemPrompt: system,
      action: payload.action,
      provider: payload.provider || config.provider,
      model: payload.model || config.model,
      apiKey: payload.apiKey || config.apiKey,
      baseUrl: payload.baseUrl || config.baseUrl,
      temperature: payload.provider === 'zai' ? undefined : (config.temperature ?? 0.7),
      maxTokens: config.maxTokens ?? 2000,
    }),
    signal,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `خطای سرور: ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('پاسخی دریافت نشد')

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
          if (parsed.error) {
            throw new Error(parsed.error)
          }
          if (parsed.content) {
            yield parsed.content
          }
        } catch (e) {
          if (e instanceof Error && e.message !== 'Unexpected end of JSON input') {
            // Only throw real errors, skip unparseable chunks
            if (!e.message.includes('JSON')) throw e
          }
        }
      }
    }
  }
}

export function getProviderConfig(provider: AIProvider) {
  return AI_PROVIDER_CONFIG[provider]
}
