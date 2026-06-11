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
        default: 'openai',
        parseHTML: (element) => element.getAttribute('data-ai-provider') || 'openai',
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
        class: 'rounded-lg border border-dashed border-purple-400 bg-purple-50 dark:bg-purple-950/20 p-4 my-4',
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
              provider: attrs?.provider || 'openai',
              status: 'idle',
              originalContent: attrs?.originalContent || '',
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
