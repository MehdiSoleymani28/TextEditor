'use client'

import { Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  Highlighter,
  Palette,
  Sparkles,
  RefreshCw,
  FileText,
  Languages,
  Maximize2,
  Minimize2,
  MessageCircle,
  Settings2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { useCallback, useRef, useState, useEffect } from 'react'
import ColorPicker from './ColorPicker'
import { useEditorStore } from '@/store/editor-store'
import type { AIAction } from '@/types/editor'

interface BubbleMenuProps {
  editor: Editor
}

export default function BubbleMenu({ editor }: BubbleMenuProps) {
  const linkUrlRef = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const { aiSettings, setAISettingsOpen } = useEditorStore()

  useEffect(() => {
    const updatePosition = () => {
      const { from, to } = editor.state.selection
      const text = editor.state.doc.textBetween(from, to, '')
      
      if (from === to || text.length === 0 || editor.isActive('codeBlock')) {
        setPosition(null)
        return
      }

      const coords = editor.view.coordsAtPos(from)
      const dom = editor.view.dom.parentElement
      if (!dom) return

      const rect = dom.getBoundingClientRect()
      setPosition({
        top: coords.top - rect.top - 50,
        left: coords.left - rect.left,
      })
    }

    editor.on('selectionUpdate', updatePosition)
    editor.on('blur', () => setPosition(null))

    return () => {
      editor.off('selectionUpdate', updatePosition)
    }
  }, [editor])

  const handleSetLink = useCallback(() => {
    const url = linkUrlRef.current?.value
    if (!url) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: '_blank' }).run()
    }
    setLinkOpen(false)
  }, [editor])

  const handleAIAction = useCallback(
    (action: string) => {
      const { from, to } = editor.state.selection
      const text = editor.state.doc.textBetween(from, to)
      if (text) {
        editor
          .chain()
          .focus()
          .setAIBlock({ action: action as AIAction, originalContent: text, provider: aiSettings.provider })
          .run()
      }
    },
    [editor, aiSettings.provider]
  )

  if (!position) return null

  return (
    <div
      className="absolute z-50 flex items-center gap-0.5 rounded-lg border bg-background/95 backdrop-blur p-1 shadow-lg"
      style={{ top: position.top, left: position.left }}
      dir="rtl"
    >
      <Button
        variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
        size="icon"
        className="h-7 w-7"
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
        size="icon"
        className="h-7 w-7"
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={editor.isActive('underline') ? 'secondary' : 'ghost'}
        size="icon"
        className="h-7 w-7"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant={editor.isActive('strike') ? 'secondary' : 'ghost'}
        size="icon"
        className="h-7 w-7"
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="h-3.5 w-3.5" />
      </Button>

      {/* Color */}
      <ColorPicker
        type="text"
        currentColor={editor.getAttributes('textStyle').color || undefined}
        onColorSelect={(color) => editor.chain().focus().setColor(color).run()}
        onRemoveColor={() => editor.chain().focus().unsetColor().run()}
        trigger={
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <div className="relative">
              <Palette className="h-3.5 w-3.5" />
              <div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-2.5 rounded-full"
                style={{ backgroundColor: editor.getAttributes('textStyle').color || '#000000' }}
              />
            </div>
          </Button>
        }
      />

      {/* Highlight */}
      <ColorPicker
        type="highlight"
        currentColor={editor.getAttributes('highlight').color || undefined}
        onColorSelect={(color) => editor.chain().focus().toggleHighlight({ color }).run()}
        onRemoveColor={() => editor.chain().focus().unsetHighlight().run()}
        trigger={
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <div className="relative">
              <Highlighter className="h-3.5 w-3.5" />
              <div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-2.5 rounded-full"
                style={{ backgroundColor: editor.getAttributes('highlight').color || '#fef08a' }}
              />
            </div>
          </Button>
        }
      />

      {/* Link */}
      <Popover open={linkOpen} onOpenChange={setLinkOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={editor.isActive('link') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
          >
            <Link className="h-3.5 w-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72" dir="rtl" align="start">
          <div className="flex flex-col gap-2">
            <Input
              ref={linkUrlRef}
              placeholder="https://example.com"
              defaultValue={editor.getAttributes('link').href || ''}
              onKeyDown={(e) => e.key === 'Enter' && handleSetLink()}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSetLink}>ثبت</Button>
              <Button size="sm" variant="outline" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkOpen(false) }}>
                حذف
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* AI Quick Actions */}
      <div className="border-r border-muted mx-0.5 pr-0.5 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-purple-600"
          onClick={() => handleAIAction('rewrite')}
          title="بازنویسی"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-purple-600"
          onClick={() => handleAIAction('summarize')}
          title="خلاصه‌سازی"
        >
          <FileText className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-purple-600"
          onClick={() => handleAIAction('translate')}
          title="ترجمه"
        >
          <Languages className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-purple-600"
          onClick={() => handleAIAction('improve-tone')}
          title="بهبود لحن"
        >
          <MessageCircle className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}
