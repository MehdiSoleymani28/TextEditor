'use client'

import { NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import {
  Sparkles,
  Loader2,
  Check,
  X,
  RotateCcw,
  Copy,
  ArrowDown,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { streamAIResponse } from '@/services/ai'
import { useEditorStore } from '@/store/editor-store'
import { AI_ACTION_LABELS } from '@/types/editor'
import type { AIAction } from '@/types/editor'
import { useCallback, useEffect, useRef, useState } from 'react'

export default function AIBlockNodeView({ node, updateAttributes, deleteNode }: NodeViewProps) {
  const status = node.attrs.status as string
  const action = node.attrs.action as AIAction
  const originalContent = node.attrs.originalContent as string
  const resultContent = node.attrs.resultContent as string
  const errorMessage = node.attrs.errorMessage as string
  const { aiSettings } = useEditorStore()
  const abortRef = useRef<AbortController | null>(null)
  const [streamingText, setStreamingText] = useState('')
  const hasAutoStarted = useRef(false)

  const actionLabel = AI_ACTION_LABELS[action]?.label || action

  // Auto-start AI request on creation
  useEffect(() => {
    if (status === 'idle' && !hasAutoStarted.current) {
      hasAutoStarted.current = true
      executeAI()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const executeAI = useCallback(async () => {
    if (!originalContent) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    updateAttributes({ status: 'loading', resultContent: '', errorMessage: '' })
    setStreamingText('')

    try {
      let accumulated = ''
      const generator = streamAIResponse(
        {
          action,
          text: originalContent,
          provider: aiSettings.provider,
          model: aiSettings.model,
          apiKey: aiSettings.apiKey,
          baseUrl: aiSettings.baseUrl,
          language: aiSettings.translateTargetLang,
        },
        controller.signal
      )

      for await (const chunk of generator) {
        accumulated += chunk
        setStreamingText(accumulated)
      }

      updateAttributes({
        status: 'done',
        resultContent: accumulated,
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        updateAttributes({ status: 'error', errorMessage: 'عملیات لغو شد' })
      } else {
        const msg = error instanceof Error ? error.message : 'خطای ناشناخته'
        updateAttributes({ status: 'error', errorMessage: msg })
      }
    }
  }, [action, originalContent, aiSettings, updateAttributes])

  const handleRetry = useCallback(() => {
    hasAutoStarted.current = true
    executeAI()
  }, [executeAI])

  const handleCancel = useCallback(() => {
    abortRef.current?.abort()
    updateAttributes({ status: 'error', errorMessage: 'عملیات لغو شد' })
  }, [updateAttributes])

  const handleAccept = useCallback(() => {
    // Replace the AI block content with the result
    const finalText = resultContent || streamingText
    if (finalText) {
      // Update node content with result text
      updateAttributes({ status: 'done' })
    }
  }, [resultContent, streamingText, updateAttributes])

  const handleCopyResult = useCallback(async () => {
    const text = resultContent || streamingText
    if (text) {
      await navigator.clipboard.writeText(text)
    }
  }, [resultContent, streamingText])

  const handleReplaceOriginal = useCallback(() => {
    // We'll just delete the block — the parent component should handle replacement
    // For now, we update the content inside the block
    deleteNode()
  }, [deleteNode])

  const displayText = status === 'loading' ? streamingText : resultContent

  return (
    <NodeViewWrapper>
      <div className="ai-block my-4 rounded-xl border-2 border-dashed overflow-hidden transition-colors" 
        style={{ 
          borderColor: status === 'loading' ? '#8b5cf6' : status === 'error' ? '#ef4444' : status === 'done' ? '#22c55e' : '#a78bfa',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 text-sm"
          style={{ 
            backgroundColor: status === 'loading' ? '#faf5ff' : status === 'error' ? '#fef2f2' : status === 'done' ? '#f0fdf4' : '#faf5ff',
          }}
        >
          <div className="flex items-center gap-2">
            {status === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                <span className="text-purple-700 font-medium">
                  در حال {actionLabel}...
                </span>
              </>
            ) : status === 'done' ? (
              <>
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-green-700 font-medium">{actionLabel}</span>
              </>
            ) : status === 'error' ? (
              <>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-red-600 font-medium">خطا در {actionLabel}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-purple-600" />
                <span className="text-purple-700 font-medium">هوش مصنوعی — {actionLabel}</span>
              </>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {status === 'loading' && (
              <Button size="sm" variant="ghost" className="h-7 text-xs text-red-600 hover:text-red-700" onClick={handleCancel}>
                <X className="h-3.5 w-3.5 ml-1" /> لغو
              </Button>
            )}
            {status === 'done' && (
              <>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={handleCopyResult}>
                  <Copy className="h-3.5 w-3.5 ml-1" /> کپی
                </Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={handleRetry}>
                  <RotateCcw className="h-3.5 w-3.5 ml-1" /> تلاش مجدد
                </Button>
              </>
            )}
            {status === 'error' && (
              <>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={handleRetry}>
                  <RotateCcw className="h-3.5 w-3.5 ml-1" /> تلاش مجدد
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={handleReplaceOriginal}>
              <X className="h-3.5 w-3.5 ml-1" /> حذف
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 py-3">
          {/* Original content */}
          {originalContent && (
            <div className="mb-3 text-xs text-muted-foreground border-r-2 border-muted pr-3 py-1">
              <span className="font-medium block mb-1">متن اصلی:</span>
              <span className="line-through opacity-60">{originalContent.slice(0, 200)}{originalContent.length > 200 ? '...' : ''}</span>
            </div>
          )}

          {/* Result / Streaming */}
          {displayText && (
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
              {displayText}
              {status === 'loading' && (
                <span className="inline-block w-1.5 h-4 bg-purple-500 animate-pulse mr-0.5 align-text-bottom" />
              )}
            </div>
          )}

          {/* Error message */}
          {status === 'error' && errorMessage && (
            <div className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
              {errorMessage}
            </div>
          )}

          {/* Empty content for editing */}
          <NodeViewContent className="content" />
        </div>

        {/* Accept / Reject footer */}
        {status === 'done' && (
          <div className="flex items-center justify-end gap-2 px-4 py-2 border-t bg-muted/30">
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleReplaceOriginal}>
              <X className="h-3.5 w-3.5 ml-1" /> رد کردن
            </Button>
            <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700" onClick={handleAccept}>
              <ArrowDown className="h-3.5 w-3.5 ml-1" /> تایید و جایگزینی
            </Button>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}
