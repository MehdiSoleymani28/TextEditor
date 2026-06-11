'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import Highlight from '@tiptap/extension-highlight'
import Color from '@tiptap/extension-color'
import { TextStyle } from '@tiptap/extension-text-style'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Youtube from '@tiptap/extension-youtube'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import CharacterCount from '@tiptap/extension-character-count'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import { common, createLowlight } from 'lowlight'
import { useCallback, useEffect } from 'react'
import { ColumnsNode, ColumnNode } from './extensions/ColumnsNode'
import { CalloutNode } from './extensions/CalloutNode'
import { AIBlock } from './extensions/AIBlock'
import { DirectionNode } from './extensions/DirectionNode'
import { SlashCommand } from './SlashCommand'
import MainToolbar from './MainToolbar'
import BubbleMenu from './BubbleMenu'
import { useEditorStore } from '@/store/editor-store'
import { sanitizeHtml } from '@/services/sanitizer'
import AISettingsPanel from './AISettingsPanel'

const lowlight = createLowlight(common)

const initialContent = `
<h2 dir="rtl">به ادیتور متن پیشرفته خوش آمدید</h2>
<p dir="rtl">این یک ویرایشگر متن غنی است با قابلیت‌های زیر:</p>
<ul dir="rtl">
  <li>ویرایش متن با فرمت‌بندی کامل (درشت، کج، زیرخط و ...)</li>
  <li>پشتیبانی از فارسی و عربی (راست‌چین) و انگلیسی (چپ‌چین)</li>
  <li>بلوک‌های کال‌اوت با انواع مختلف</li>
  <li>چندستونه‌سازی محتوا</li>
  <li>بلوک‌های هوش مصنوعی</li>
  <li>Slash Commands - با تایپ / منوی سریع نمایش داده می‌شود</li>
  <li>مدیریت رسانه (تصویر و ویدئو)</li>
</ul>
<p dir="rtl">برای شروع، محتوای بالا را ویرایش کنید یا از ابزارهای نوار بالا استفاده کنید.</p>
`

interface EditorWrapperProps {
  content?: string
}

export default function EditorWrapper({ content }: EditorWrapperProps) {
  const { setWordCount, setCharCount, direction, isFullscreen } = useEditorStore()

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder: 'شروع به نوشتن کنید... یا / بزنید',
      }),
      Highlight.configure({
        multicolor: true,
      }),
      Color,
      TextStyle,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      Youtube.configure({
        HTMLAttributes: {
          class: 'rounded-lg overflow-hidden my-4',
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class: 'rounded-lg my-4',
        },
      }),
      CharacterCount,
      Subscript,
      Superscript,
      ColumnsNode,
      ColumnNode,
      CalloutNode,
      AIBlock,
      DirectionNode,
      SlashCommand,
    ],
    content: content || initialContent,
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[500px] px-8 py-6',
        dir: direction,
      },
    },
    onUpdate: ({ editor }) => {
      const words = editor.storage.characterCount.words()
      const chars = editor.storage.characterCount.characters()
      setWordCount(words)
      setCharCount(chars)
    },
  })

  // Update editor direction when store changes
  useEffect(() => {
    if (editor) {
      editor.setOptions({
        editorProps: {
          attributes: {
            class:
              'prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[500px] px-8 py-6',
            dir: direction,
          },
        },
      })
    }
  }, [editor, direction])

  const handleExportHTML = useCallback(() => {
    if (!editor) return
    const html = editor.getHTML()
    const cleanHtml = sanitizeHtml(html)
    const blob = new Blob([cleanHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.html'
    a.click()
    URL.revokeObjectURL(url)
  }, [editor])

  const handleExportJSON = useCallback(() => {
    if (!editor) return
    const json = editor.getJSON()
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [editor])

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-64" dir="rtl">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-muted-foreground text-sm">در حال بارگذاری ادیتور...</span>
        </div>
      </div>
    )
  }

  return (
    <>
    <div
      className={`flex flex-col bg-background border rounded-lg shadow-sm overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-[100] rounded-none' : ''
      }`}
      dir={direction}
    >
      {/* Toolbar */}
      <MainToolbar editor={editor} />

      {/* Bubble Menu */}
      <div className="relative">
        <BubbleMenu editor={editor} />
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl">
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-2 flex items-center justify-between bg-muted/30 text-xs text-muted-foreground" dir="rtl">
        <div className="flex items-center gap-3">
          <span>ادیتور متن پیشرفته</span>
          <span>|</span>
          <span>جهت: {direction === 'rtl' ? 'راست‌چین' : 'چپ‌چین'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportHTML}
            className="hover:text-foreground transition-colors"
          >
            خروجی HTML
          </button>
          <span>|</span>
          <button
            onClick={handleExportJSON}
            className="hover:text-foreground transition-colors"
          >
            خروجی JSON
          </button>
        </div>
      </div>
    </div>

    {/* AI Settings Dialog */}
    <AISettingsPanel />
    </>
  )
}
