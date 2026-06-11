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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { useCallback, useRef, useState, useEffect } from 'react'

interface BubbleMenuProps {
  editor: Editor
}

const colorOptions = [
  '#000000', '#6b7280', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899',
]

const highlightColors = [
  '#fef08a', '#bbf7d0', '#bfdbfe', '#ddd6fe', '#fbcfe8', '#fed7aa',
]

export default function BubbleMenu({ editor }: BubbleMenuProps) {
  const linkUrlRef = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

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
        editor.chain().focus().setAIBlock({ action: action as never, originalContent: text }).run()
      }
    },
    [editor]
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
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Palette className="h-3.5 w-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" dir="rtl" align="start">
          <div className="grid grid-cols-5 gap-1">
            {colorOptions.map((c) => (
              <button
                key={c}
                className="h-6 w-6 rounded-full border hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
                onClick={() => editor.chain().focus().setColor(c).run()}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Highlight */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Highlighter className="h-3.5 w-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" dir="rtl" align="start">
          <div className="grid grid-cols-5 gap-1">
            {highlightColors.map((c) => (
              <button
                key={c}
                className="h-6 w-6 rounded-full border hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
                onClick={() => editor.chain().focus().toggleHighlight({ color: c }).run()}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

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

      {/* AI */}
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-purple-600"
        onClick={() => handleAIAction('rewrite')}
      >
        <Sparkles className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}
