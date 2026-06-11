import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import AIBlockNodeView from './AIBlockNodeView'
import type { AIAction, AIProvider } from '@/types/editor'

export interface AIBlockOptions {
  HTMLAttributes: Record<string, unknown>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    aiBlock: {
      setAIBlock: (attrs?: Partial<AIBlockAttrs>) => ReturnType
    }
  }
}

interface AIBlockAttrs {
  action: AIAction
  provider: AIProvider
  status: 'idle' | 'loading' | 'done' | 'error'
  originalContent: string
  resultContent: string
  errorMessage: string
}

export const AIBlock = Node.create<AIBlockOptions>({
  name: 'aiBlock',
  group: 'block',
  content: 'block+',
  defining: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      action: {
        default: 'rewrite',
        parseHTML: (element) => element.getAttribute('data-ai-action') || 'rewrite',
        renderHTML: (attributes) => ({
          'data-ai-action': attributes.action,
        }),
      },
      provider: {
        default: 'zai',
        parseHTML: (element) => element.getAttribute('data-ai-provider') || 'zai',
        renderHTML: (attributes) => ({
          'data-ai-provider': attributes.provider,
        }),
      },
      status: {
        default: 'idle',
        parseHTML: (element) => element.getAttribute('data-ai-status') || 'idle',
        renderHTML: (attributes) => ({
          'data-ai-status': attributes.status,
        }),
      },
      originalContent: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-original-content') || '',
        renderHTML: (attributes) => ({
          'data-original-content': attributes.originalContent,
        }),
      },
      resultContent: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-result-content') || '',
        renderHTML: (attributes) => ({
          'data-result-content': attributes.resultContent,
        }),
      },
      errorMessage: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-error-message') || '',
        renderHTML: (attributes) => ({
          'data-error-message': attributes.errorMessage,
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="ai-block"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-type': 'ai-block',
        class: 'ai-block',
      }),
      0,
    ]
  },

  addCommands() {
    return {
      setAIBlock:
        (attrs) =>
        ({ commands }) => {
          return commands.insertContent({
            type: 'aiBlock',
            attrs: {
              action: attrs?.action || 'rewrite',
              provider: attrs?.provider || 'zai',
              status: 'idle',
              originalContent: attrs?.originalContent || '',
              resultContent: '',
              errorMessage: '',
            },
            content: [{ type: 'paragraph' }],
          })
        },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(AIBlockNodeView)
  },
})
