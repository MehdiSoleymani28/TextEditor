import { Extension } from '@tiptap/core'
import type { TextDirection } from '@/types/editor'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    direction: {
      setTextDirection: (direction: TextDirection) => ReturnType
      unsetTextDirection: () => ReturnType
    }
  }
}

export const DirectionNode = Extension.create({
  name: 'direction',

  addOptions() {
    return {
      types: ['heading', 'paragraph', 'blockquote', 'callout', 'aiBlock'],
      defaultDirection: 'rtl' as TextDirection,
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          dir: {
            default: this.options.defaultDirection,
            parseHTML: (element) => element.dir || this.options.defaultDirection,
            renderHTML: (attributes) => {
              if (!attributes.dir) return {}
              return { dir: attributes.dir }
            },
          },
        },
      },
    ]
  },

  addCommands() {
    return {
      setTextDirection:
        (direction: TextDirection) =>
        ({ commands }) => {
          return commands.updateAttributes('heading', { dir: direction })
        },
      unsetTextDirection:
        () =>
        ({ commands }) => {
          return commands.resetAttributes('heading', 'dir')
        },
    }
  },
})
