import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import ColumnsNodeView from './ColumnsNodeView'

export interface ColumnsOptions {
  HTMLAttributes: Record<string, unknown>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    columns: {
      setColumns: (count: number) => ReturnType
      unsetColumns: () => ReturnType
    }
  }
}

export const ColumnsNode = Node.create<ColumnsOptions>({
  name: 'columns',
  group: 'block',
  content: 'column+',
  defining: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      count: {
        default: 2,
        parseHTML: (element) => element.getAttribute('data-count') || '2',
        renderHTML: (attributes) => ({
          'data-count': attributes.count,
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="multi-column"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-type': 'multi-column',
        class: 'grid gap-4 my-4',
      }),
      0,
    ]
  },

  addCommands() {
    return {
      setColumns:
        (count: number) =>
        ({ commands, tr }) => {
          const columns = []
          for (let i = 0; i < count; i++) {
            columns.push({ type: 'column', content: [{ type: 'paragraph' }] })
          }
          return commands.insertContent({
            type: 'columns',
            attrs: { count },
            content: columns,
          })
        },
      unsetColumns:
        () =>
        ({ commands }) => {
          return commands.deleteNode('columns')
        },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(ColumnsNodeView)
  },
})

export const ColumnNode = Node.create({
  name: 'column',
  content: 'block+',
  isolating: true,

  addAttributes() {
    return {
      index: {
        default: 0,
        parseHTML: (element) => element.getAttribute('data-index') || '0',
        renderHTML: (attributes) => ({
          'data-index': attributes.index,
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="column"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'column',
        class: 'min-w-0',
      }),
      0,
    ]
  },
})
