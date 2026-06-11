// Editor Types

export type TextDirection = 'rtl' | 'ltr'

export type CalloutType = 'info' | 'warning' | 'success' | 'error'

export type AIAction = 'rewrite' | 'summarize' | 'translate' | 'expand' | 'shorten' | 'improve-tone'

export type AIProvider = 'openai' | 'gemini' | 'claude' | 'local'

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
  language?: string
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
