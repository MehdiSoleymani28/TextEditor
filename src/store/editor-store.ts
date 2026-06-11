import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TextDirection, UserRole, DocumentStatus, AIAction, AIProvider } from '@/types/editor'

interface AISettings {
  provider: AIProvider
  model: string
  apiKey: string
  baseUrl: string
  temperature: number
  maxTokens: number
  translateTargetLang: string
}

interface EditorState {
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
  aiSettings: AISettings
  aiSettingsOpen: boolean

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
  setAISettings: (settings: Partial<AISettings>) => void
  setAISettingsOpen: (open: boolean) => void
  resetAISettings: () => void
}

const defaultAISettings: AISettings = {
  provider: 'zai',
  model: 'default',
  apiKey: '',
  baseUrl: '',
  temperature: 0.7,
  maxTokens: 2000,
  translateTargetLang: 'en',
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      title: '',
      direction: 'rtl',
      role: 'admin',
      documentStatus: 'draft',
      isFullscreen: false,
      isSaving: false,
      lastSaved: null,
      wordCount: 0,
      charCount: 0,
      activeAIAction: null,
      aiSettings: { ...defaultAISettings },
      aiSettingsOpen: false,

      setTitle: (title) => set({ title }),
      setDirection: (direction) => set({ direction }),
      setRole: (role) => set({ role }),
      setDocumentStatus: (documentStatus) => set({ documentStatus }),
      setFullscreen: (isFullscreen) => set({ isFullscreen }),
      setSaving: (isSaving) => set({ isSaving }),
      setLastSaved: (lastSaved) => set({ lastSaved }),
      setWordCount: (wordCount) => set({ wordCount }),
      setCharCount: (charCount) => set({ charCount }),
      setActiveAIAction: (activeAIAction) => set({ activeAIAction }),
      setAISettings: (settings) =>
        set((state) => ({
          aiSettings: { ...state.aiSettings, ...settings },
        })),
      setAISettingsOpen: (aiSettingsOpen) => set({ aiSettingsOpen }),
      resetAISettings: () => set({ aiSettings: { ...defaultAISettings } }),
    }),
    {
      name: 'editor-store',
      partialize: (state) => ({
        aiSettings: state.aiSettings,
        role: state.role,
        direction: state.direction,
      }),
    }
  )
)
