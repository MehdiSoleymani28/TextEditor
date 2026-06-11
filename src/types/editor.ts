// Editor Types

export type TextDirection = 'rtl' | 'ltr'

export type CalloutType = 'info' | 'warning' | 'success' | 'error'

export type AIAction =
  | 'rewrite'
  | 'summarize'
  | 'translate'
  | 'expand'
  | 'shorten'
  | 'improve-tone'
  | 'fix-grammar'
  | 'make-formal'
  | 'make-casual'
  | 'explain'
  | 'continue-writing'
  | 'generate-headline'

export type AIProvider = 'zai' | 'openai' | 'gemini' | 'claude' | 'custom'

export type AIModel = string

export interface AIModelOption {
  id: string
  name: string
  provider: AIProvider
  description?: string
}

export const AI_MODELS: AIModelOption[] = [
  {
    id: 'default',
    name: 'پیش‌فرض (ZAI)',
    provider: 'zai',
    description: 'مدل پیش‌فرض سیستم — بدون نیاز به API Key',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'مدل قدرتمند OpenAI با عملکرد بالا',
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'مدل سریع و اقتصادی OpenAI',
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    description: 'مدل GPT-4 با سرعت بالاتر',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'gemini',
    description: 'مدل سریع Google با عملکرد خوب',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'gemini',
    description: 'مدل حرفه‌ای Google',
  },
  {
    id: 'claude-sonnet-4-20250514',
    name: 'Claude Sonnet 4',
    provider: 'claude',
    description: 'مدل متعادل Anthropic',
  },
  {
    id: 'claude-opus-4-20250514',
    name: 'Claude Opus 4',
    provider: 'claude',
    description: 'قدرتمندترین مدل Anthropic',
  },
  {
    id: 'custom',
    name: 'مدل سفارشی',
    provider: 'custom',
    description: 'اتصال به هر API سازگار با OpenAI',
  },
]

export const AI_PROVIDER_CONFIG: Record<AIProvider, { name: string; baseUrl: string; needsApiKey: boolean }> = {
  zai: { name: 'ZAI (سیستم)', baseUrl: '', needsApiKey: false },
  openai: { name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', needsApiKey: true },
  gemini: { name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', needsApiKey: true },
  claude: { name: 'Anthropic Claude', baseUrl: 'https://api.anthropic.com/v1', needsApiKey: true },
  custom: { name: 'سفارشی', baseUrl: '', needsApiKey: true },
}

export const AI_ACTION_LABELS: Record<AIAction, { label: string; icon: string; description: string }> = {
  rewrite: { label: 'بازنویسی', icon: 'RefreshCw', description: 'بازنویسی متن با حفظ مفهوم' },
  summarize: { label: 'خلاصه‌سازی', icon: 'FileText', description: 'خلاصه کردن متن بلند' },
  translate: { label: 'ترجمه', icon: 'Languages', description: 'ترجمه به زبان دیگر' },
  expand: { label: 'بسط دادن', icon: 'Maximize2', description: 'افزودن جزئیات بیشتر' },
  shorten: { label: 'خلاصه‌تر', icon: 'Minimize2', description: 'کوتاه‌تر کردن متن' },
  'improve-tone': { label: 'بهبود لحن', icon: 'MessageCircle', description: 'حرفه‌ای‌تر کردن لحن' },
  'fix-grammar': { label: 'اصلاح نگارش', icon: 'CheckCircle', description: 'اصلاح غلط‌های املایی و نگارشی' },
  'make-formal': { label: 'رسمی کردن', icon: 'Briefcase', description: 'تبدیل لحن به رسمی' },
  'make-casual': { label: 'غیررسمی کردن', icon: 'Smile', description: 'تبدیل لحن به دوستانه' },
  explain: { label: 'توضیح دادن', icon: 'HelpCircle', description: 'توضیح ساده متن پیچیده' },
  'continue-writing': { label: 'ادامه نوشتن', icon: 'PenLine', description: 'ادامه دادن متن' },
  'generate-headline': { label: 'تولید عنوان', icon: 'Heading', description: 'پیشنهاد عنوان مناسب' },
}

export type UserRole = 'admin' | 'editor' | 'author' | 'viewer'

export type DocumentStatus = 'draft' | 'published' | 'archived'

export interface ColumnAttrs {
  count: number
}

export interface CalloutAttrs {
  type: CalloutType
  title: string
}

export interface AIBlockAttrs {
  action: AIAction
  provider: AIProvider
  status: 'idle' | 'loading' | 'done' | 'error'
  originalContent: string
  resultContent: string
  errorMessage: string
}

export interface SlashCommandItem {
  title: string
  description: string
  icon: string
  command: (props: { editor: Editor; range: Range }) => void
}

export interface EditorState {
  title: string
  direction: TextDirection
  role: UserRole
  documentStatus: DocumentStatus
  isFullscreen: boolean
  isSaving: boolean
  lastSaved: Date | null
  wordCount: number
  charCount: number
  activeAIAction: AIAction | null
  setTitle: (title: string) => void
  setDirection: (direction: TextDirection) => void
  setRole: (role: UserRole) => void
  setDocumentStatus: (status: DocumentStatus) => void
  setFullscreen: (fullscreen: boolean) => void
  setSaving: (saving: boolean) => void
  setLastSaved: (date: Date) => void
  setWordCount: (count: number) => void
  setCharCount: (count: number) => void
  setActiveAIAction: (action: AIAction | null) => void
}

export interface AIRequestPayload {
  action: AIAction
  text: string
  provider?: AIProvider
  model?: string
  apiKey?: string
  baseUrl?: string
  language?: string
  customPrompt?: string
}

export interface AIResponseChunk {
  content: string
  done: boolean
}

export interface DocumentRevision {
  id: string
  documentId: string
  content: string
  htmlContent: string
  version: number
  status: DocumentStatus
  createdAt: Date
}

export interface UploadResponse {
  url: string
  width?: number
  height?: number
  alt?: string
}

// Re-export from tiptap
import type { Editor, Range } from '@tiptap/react'
