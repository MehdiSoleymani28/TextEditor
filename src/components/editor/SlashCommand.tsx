'use client'

import { Extension } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import Suggestion from '@tiptap/suggestion'
import tippy, { Instance as TippyInstance } from 'tippy.js'
import {
  Heading1,
  Heading2,
  Heading3,
  Image,
  Video,
  Columns2,
  CodeSquare,
  MessageSquareWarning,
  Sparkles,
  Minus,
  List,
  ListOrdered,
  Quote,
} from 'lucide-react'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import type { Editor, Range } from '@tiptap/react'

interface SlashCommandItem {
  title: string
  description: string
  icon: React.ReactNode
  command: (props: { editor: Editor; range: Range }) => void
}

const slashCommands: SlashCommandItem[] = [
  {
    title: 'عنوان ۱',
    description: 'عنوان بزرگ',
    icon: <Heading1 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run()
    },
  },
  {
    title: 'عنوان ۲',
    description: 'عنوان متوسط',
    icon: <Heading2 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run()
    },
  },
  {
    title: 'عنوان ۳',
    description: 'عنوان کوچک',
    icon: <Heading3 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run()
    },
  },
  {
    title: 'تصویر',
    description: 'درج تصویر',
    icon: <Image className="h-4 w-4" alt="" />,
    command: ({ editor, range }) => {
      const url = window.prompt('آدرس تصویر:')
      if (url) {
        editor.chain().focus().deleteRange(range).setImage({ src: url }).run()
      }
    },
  },
  {
    title: 'ویدئو',
    description: 'درج ویدئو YouTube',
    icon: <Video className="h-4 w-4" />,
    command: ({ editor, range }) => {
      const url = window.prompt('آدرس ویدئو YouTube:')
      if (url) {
        editor.chain().focus().deleteRange(range).setYoutubeVideo({ src: url }).run()
      }
    },
  },
  {
    title: 'چندستونی',
    description: 'درج بلوک چندستونی',
    icon: <Columns2 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setColumns(2).run()
    },
  },
  {
    title: 'بلوک کد',
    description: 'درج بلوک کد',
    icon: <CodeSquare className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
    },
  },
  {
    title: 'کال‌اوت',
    description: 'درج بلوک کال‌اوت',
    icon: <MessageSquareWarning className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setCallout('info' as never).run()
    },
  },
  {
    title: 'بلوک AI',
    description: 'درج بلوک هوش مصنوعی',
    icon: <Sparkles className="h-4 w-4 text-purple-600" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setAIBlock().run()
    },
  },
  {
    title: 'خط جداکننده',
    description: 'درج خط افقی',
    icon: <Minus className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run()
    },
  },
  {
    title: 'لیست نقطه‌ای',
    description: 'درج لیست نقطه‌ای',
    icon: <List className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    title: 'لیست شماره‌ای',
    description: 'درج لیست شماره‌ای',
    icon: <ListOrdered className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    title: 'نقل قول',
    description: 'درج بلوک نقل قول',
    icon: <Quote className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBlockquote().run()
    },
  },
]

interface SlashCommandListProps {
  items: SlashCommandItem[]
  command: (item: SlashCommandItem) => void
}

const SlashCommandList = forwardRef<
  { onKeyDown: (props: { event: KeyboardEvent }) => boolean },
  SlashCommandListProps
>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevItemsLen, setPrevItemsLen] = useState(0)

  if (props.items.length !== prevItemsLen) {
    setPrevItemsLen(props.items.length)
    setSelectedIndex(0)
  }

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === 'ArrowUp') {
        setSelectedIndex((prev) => (prev + props.items.length - 1) % props.items.length)
        return true
      }
      if (event.key === 'ArrowDown') {
        setSelectedIndex((prev) => (prev + 1) % props.items.length)
        return true
      }
      if (event.key === 'Enter') {
        if (props.items[selectedIndex]) {
          props.command(props.items[selectedIndex])
        }
        return true
      }
      return false
    },
  }))

  if (props.items.length === 0) {
    return (
      <div className="p-3 text-sm text-muted-foreground" dir="rtl">
        نتیجه‌ای یافت نشد
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5 p-1 max-h-64 overflow-y-auto" dir="rtl">
      {props.items.map((item, index) => (
        <button
          key={item.title}
          className={`flex items-center gap-3 w-full rounded-md px-3 py-2 text-right text-sm transition-colors ${
            index === selectedIndex
              ? 'bg-accent text-accent-foreground'
              : 'hover:bg-accent/50'
          }`}
          onClick={() => props.command(item)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <span className="shrink-0 text-muted-foreground">{item.icon}</span>
          <div className="flex flex-col">
            <span className="font-medium">{item.title}</span>
            <span className="text-xs text-muted-foreground">{item.description}</span>
          </div>
        </button>
      ))}
    </div>
  )
})

SlashCommandList.displayName = 'SlashCommandList'

export const SlashCommand = Extension.create({
  name: 'slashCommand',

  addOptions() {
    return {
      suggestion: {
        char: '/',
        command: ({
          editor,
          range,
          props,
        }: {
          editor: Editor
          range: Range
          props: SlashCommandItem
        }) => {
          props.command({ editor, range })
        },
        items: ({ query }: { query: string }) => {
          return slashCommands.filter(
            (item) =>
              item.title.includes(query) ||
              item.description.includes(query)
          )
        },
        render: () => {
          let component: ReactRenderer<SlashCommandListProps> | null = null
          let popup: TippyInstance[] | null = null

          return {
            onStart: (props: {
              editor: Editor
              clientRect: (() => DOMRect | null) | null
              items: SlashCommandItem[]
            }) => {
              component = new ReactRenderer(SlashCommandList, {
                props: {
                  items: props.items,
                  command: (item: SlashCommandItem) => {
                    if (props.editor && props.editor.chain) {
                      // Get the current range from the suggestion
                      const { from } = props.editor.state.selection
                      const queryLength = (props as { query?: string }).query?.length || 0
                      const range = { from: from - queryLength - 1, to: from }
                      item.command({ editor: props.editor, range })
                    }
                  },
                },
                editor: props.editor,
              })

              if (!props.clientRect) return

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect as () => DOMRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              })
            },

            onUpdate(props: {
              items: SlashCommandItem[]
              clientRect: (() => DOMRect | null) | null
            }) {
              component?.updateProps({ items: props.items })

              if (props.clientRect && popup?.[0]) {
                popup[0].setProps({
                  getReferenceClientRect: props.clientRect as () => DOMRect,
                })
              }
            },

            onKeyDown(props: { event: KeyboardEvent }) {
              if (props.event.key === 'Escape') {
                popup?.[0]?.hide()
                return true
              }
              return component?.ref?.onKeyDown(props) || false
            },

            onExit() {
              popup?.[0]?.destroy()
              component?.destroy()
            },
          }
        },
      },
    }
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ]
  },
})
