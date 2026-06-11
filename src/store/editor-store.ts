import { create } from 'zustand'
import type { TextDirection, UserRole, DocumentStatus, AIAction } from '@/types/editor'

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

export const useEditorStore = create<EditorState>((set) => ({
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
}))
