'use client'

import { Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Link,
  Image,
  Video,
  Columns2,
  Columns3,
  Columns4,
  AlignRight,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Highlighter,
  Palette,
  Type,
  Minus,
  CodeSquare,
  MessageSquareWarning,
  Sparkles,
  Fullscreen,
  Minimize,
  Pilcrow,
  Subscript,
  Superscript,
  HardDrive,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { useEditorStore } from '@/store/editor-store'
import type { TextDirection, CalloutType } from '@/types/editor'
import { uploadImage, validateImageFile } from '@/services/upload'
import { toast } from 'sonner'
import { useCallback, useRef, useState } from 'react'
import ColorPicker from './ColorPicker'
import { AI_ACTION_LABELS } from '@/types/editor'
import type { AIAction } from '@/types/editor'
import {
  RefreshCw,
  FileText,
  Languages,
  Maximize2,
  Minimize2,
  MessageCircle,
  CheckCircle,
  Briefcase,
  Smile,
  HelpCircle,
  PenLine,
  Heading,
  Settings2,
} from 'lucide-react'

interface MainToolbarProps {
  editor: Editor
}

export default function MainToolbar({ editor }: MainToolbarProps) {
  const { direction, setDirection, isFullscreen, setFullscreen, role, charCount, wordCount } = useEditorStore()
  const linkUrlRef = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const canUseAI = role === 'admin' || role === 'editor' || role === 'author'
  const canUseLayoutBuilder = role === 'admin' || role === 'editor' || role === 'author'

  const handleDirectionChange = useCallback(
    (dir: TextDirection) => {
      setDirection(dir)
      editor.chain().focus().updateAttributes('heading', { dir }).run()
      editor.chain().focus().updateAttributes('paragraph', { dir }).run()
    },
    [editor, setDirection]
  )

  const handleSetLink = useCallback(() => {
    const url = linkUrlRef.current?.value
    if (!url) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: url, target: '_blank' })
        .run()
    }
    setLinkOpen(false)
  }, [editor])

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      const validation = validateImageFile(file)
      if (!validation.valid) {
        toast.error(validation.error)
        return
      }
      try {
        const result = await uploadImage(file)
        editor.chain().focus().setImage({ src: result.url, alt: file.name }).run()
        toast.success('تصویر با موفقیت آپلود شد')
      } catch {
        toast.error('خطا در آپلود تصویر')
      }
    },
    [editor]
  )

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
      } else {
        toast.error('ابتدا متنی را انتخاب کنید')
      }
    },
    [editor, aiSettings.provider]
  )

  const { aiSettings, setAISettingsOpen } = useEditorStore()

  const aiActionIcons: Record<string, React.ReactNode> = {
    rewrite: <RefreshCw className="h-4 w-4 ml-2" />,
    summarize: <FileText className="h-4 w-4 ml-2" />,
    translate: <Languages className="h-4 w-4 ml-2" />,
    expand: <Maximize2 className="h-4 w-4 ml-2" />,
    shorten: <Minimize2 className="h-4 w-4 ml-2" />,
    'improve-tone': <MessageCircle className="h-4 w-4 ml-2" />,
    'fix-grammar': <CheckCircle className="h-4 w-4 ml-2" />,
    'make-formal': <Briefcase className="h-4 w-4 ml-2" />,
    'make-casual': <Smile className="h-4 w-4 ml-2" />,
    explain: <HelpCircle className="h-4 w-4 ml-2" />,
    'continue-writing': <PenLine className="h-4 w-4 ml-2" />,
    'generate-headline': <Heading className="h-4 w-4 ml-2" />,
  }

  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="flex items-center gap-0.5 px-2 py-1.5 flex-wrap" dir="rtl">
        {/* Undo / Redo */}
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} tip="بازگشت">
          <Undo2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} tip="دوباره">
          <Redo2 className="h-4 w-4" />
        </ToolBtn>

        <Sep />

        {/* Heading */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs">
              <Type className="h-4 w-4" />
              <span>عنوان</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" dir="rtl">
            <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()}>
              <Pilcrow className="h-4 w-4 ml-2" /> پاراگراف
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
              <Heading1 className="h-4 w-4 ml-2" /> عنوان ۱
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              <Heading2 className="h-4 w-4 ml-2" /> عنوان ۲
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
              <Heading3 className="h-4 w-4 ml-2" /> عنوان ۳
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
              <Heading4 className="h-4 w-4 ml-2" /> عنوان ۴
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}>
              <Heading5 className="h-4 w-4 ml-2" /> عنوان ۵
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}>
              <Heading6 className="h-4 w-4 ml-2" /> عنوان ۶
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Sep />

        {/* Text Formatting */}
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} tip="درشت">
          <Bold className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} tip="کج">
          <Italic className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} tip="زیرخط">
          <Underline className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} tip="خط‌خورده">
          <Strikethrough className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} tip="کد">
          <Code className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive('subscript')} tip="زیرنویس">
          <Subscript className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive('superscript')} tip="بالانویس">
          <Superscript className="h-4 w-4" />
        </ToolBtn>

        <Sep />

        {/* Text Color */}
        <ColorPicker
          type="text"
          currentColor={editor.getAttributes('textStyle').color || undefined}
          onColorSelect={(color) => editor.chain().focus().setColor(color).run()}
          onRemoveColor={() => editor.chain().focus().unsetColor().run()}
          trigger={
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <div className="relative">
                <Palette className="h-4 w-4" />
                <div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-3 rounded-full"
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
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <div className="relative">
                <Highlighter className="h-4 w-4" />
                <div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-3 rounded-full"
                  style={{ backgroundColor: editor.getAttributes('highlight').color || '#fef08a' }}
                />
              </div>
            </Button>
          }
        />

        <Sep />

        {/* Alignment & Direction */}
        <ToolBtn onClick={() => handleDirectionChange('rtl')} active={direction === 'rtl'} tip="راست‌چین">
          <AlignRight className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => handleDirectionChange('ltr')} active={direction === 'ltr'} tip="چپ‌چین">
          <AlignLeft className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} tip="وسط‌چین">
          <AlignCenter className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} tip="هم‌تراز">
          <AlignJustify className="h-4 w-4" />
        </ToolBtn>

        <Sep />

        {/* Lists */}
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} tip="لیست نقطه‌ای">
          <List className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} tip="لیست شماره‌ای">
          <ListOrdered className="h-4 w-4" />
        </ToolBtn>

        {/* Quote */}
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} tip="نقل قول">
          <Quote className="h-4 w-4" />
        </ToolBtn>

        {/* HR */}
        <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} tip="خط افقی">
          <Minus className="h-4 w-4" />
        </ToolBtn>

        <Sep />

        {/* Link */}
        <Popover open={linkOpen} onOpenChange={setLinkOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Link className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" dir="rtl" align="start">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">آدرس لینک</label>
              <Input
                ref={linkUrlRef}
                placeholder="https://example.com"
                defaultValue={editor.getAttributes('link').href || ''}
                onKeyDown={(e) => e.key === 'Enter' && handleSetLink()}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSetLink}>ثبت</Button>
                <Button size="sm" variant="outline" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkOpen(false) }}>
                  حذف لینک
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Image */}
        <ToolBtn onClick={() => imageInputRef.current?.click()} tip="تصویر">
          <Image className="h-4 w-4" alt="" />
        </ToolBtn>
        <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

        {/* Video */}
        <ToolBtn
          onClick={() => {
            const url = window.prompt('آدرس ویدئو (YouTube):')
            if (url) editor.chain().focus().setYoutubeVideo({ src: url }).run()
          }}
          tip="ویدئو"
        >
          <Video className="h-4 w-4" />
        </ToolBtn>

        <Sep />

        {/* Code Block */}
        <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} tip="بلوک کد">
          <CodeSquare className="h-4 w-4" />
        </ToolBtn>

        {/* Callout */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MessageSquareWarning className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" dir="rtl">
            <DropdownMenuLabel className="text-xs">نوع کال‌اوت</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => editor.chain().focus().setCallout('info' as CalloutType).run()}>اطلاعات</DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().setCallout('warning' as CalloutType).run()}>هشدار</DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().setCallout('success' as CalloutType).run()}>موفقیت</DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().setCallout('error' as CalloutType).run()}>خطا</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Columns */}
        {canUseLayoutBuilder && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Columns2 className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" dir="rtl">
              <DropdownMenuLabel className="text-xs">تعداد ستون</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => editor.chain().focus().setColumns(2).run()}>
                <Columns2 className="h-4 w-4 ml-2" /> ۲ ستون
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().setColumns(3).run()}>
                <Columns3 className="h-4 w-4 ml-2" /> ۳ ستون
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().setColumns(4).run()}>
                <Columns4 className="h-4 w-4 ml-2" /> ۴ ستون
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* AI */}
        {canUseAI && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-purple-600">
                <Sparkles className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" dir="rtl" className="w-56">
              <DropdownMenuLabel className="text-xs flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                عملیات هوش مصنوعی
              </DropdownMenuLabel>
              <DropdownMenuGroup>
                {Object.entries(AI_ACTION_LABELS).map(([key, val]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => handleAIAction(key)}
                    className="flex items-center gap-1"
                  >
                    {aiActionIcons[key] || <Sparkles className="h-4 w-4 ml-2" />}
                    <div className="flex flex-col">
                      <span>{val.label}</span>
                      <span className="text-[10px] text-muted-foreground">{val.description}</span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-[10px] text-muted-foreground">
                مدل: {aiSettings.provider === 'zai' ? 'ZAI (پیش‌فرض)' : aiSettings.model}
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setAISettingsOpen(true)}>
                <Settings2 className="h-4 w-4 ml-2" />
                تنظیمات هوش مصنوعی
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div className="flex-1" />

        {/* Stats */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground" dir="ltr">
          <span>{wordCount} کلمه</span>
          <span className="mx-1">|</span>
          <span>{charCount} حرف</span>
        </div>

        <Sep />

        {/* Fullscreen */}
        <ToolBtn onClick={() => setFullscreen(!isFullscreen)} tip={isFullscreen ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'}>
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Fullscreen className="h-4 w-4" />}
        </ToolBtn>

        {/* Save */}
        <ToolBtn
          onClick={() => {
            const json = editor.getJSON()
            const html = editor.getHTML()
            console.log('Document saved:', { json, html })
            toast.success('سند ذخیره شد')
          }}
          tip="ذخیره"
        >
          <HardDrive className="h-4 w-4" />
        </ToolBtn>
      </div>
    </div>
  )
}

// Helper components
function ToolBtn({ onClick, active, disabled, tip, children }: {
  onClick: () => void
  active?: boolean
  disabled?: boolean
  tip: string
  children: React.ReactNode
}) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={active ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={onClick}
            disabled={disabled}
          >
            {children}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          {tip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function Sep() {
  return <Separator orientation="vertical" className="h-6 mx-1" />
}
