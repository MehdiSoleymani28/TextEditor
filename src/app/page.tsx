'use client'

import dynamic from 'next/dynamic'
import { useEditorStore } from '@/store/editor-store'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import type { UserRole, DocumentStatus } from '@/types/editor'

const EditorWrapper = dynamic(() => import('@/components/editor/EditorWrapper'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-64" dir="rtl">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <span className="text-muted-foreground text-sm">در حال بارگذاری...</span>
      </div>
    </div>
  ),
})

export default function Home() {
  const { title, setTitle, role, setRole, documentStatus, setDocumentStatus, direction } = useEditorStore()

  const statusLabels: Record<DocumentStatus, string> = {
    draft: 'پیش‌نویس',
    published: 'منتشر شده',
    archived: 'بایگانی',
  }

  const statusColors: Record<DocumentStatus, string> = {
    draft: 'bg-yellow-100 text-yellow-800',
    published: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
  }

  const roleLabels: Record<UserRole, string> = {
    admin: 'مدیر',
    editor: 'ویرایشگر',
    author: 'نویسنده',
    viewer: 'مشاهده‌گر',
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/20" dir={direction}>
      {/* Top Header Bar */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-4" dir="rtl">
          {/* Title */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان سند..."
            className="text-lg font-semibold border-none shadow-none focus-visible:ring-0 px-0 max-w-md"
          />

          <div className="flex-1" />

          {/* Status Badge */}
          <Badge
            variant="outline"
            className={`${statusColors[documentStatus]} border-0 cursor-pointer`}
            onClick={() => {
              const statuses: DocumentStatus[] = ['draft', 'published', 'archived']
              const currentIdx = statuses.indexOf(documentStatus)
              setDocumentStatus(statuses[(currentIdx + 1) % statuses.length])
            }}
          >
            {statusLabels[documentStatus]}
          </Badge>

          {/* Role Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">نقش:</span>
            <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
              <SelectTrigger className="w-28 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value="admin">مدیر</SelectItem>
                <SelectItem value="editor">ویرایشگر</SelectItem>
                <SelectItem value="author">نویسنده</SelectItem>
                <SelectItem value="viewer">مشاهده‌گر</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Editor */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-4">
        <EditorWrapper />
      </main>
    </div>
  )
}
