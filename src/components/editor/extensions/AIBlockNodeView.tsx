import { NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { Sparkles, Loader2 } from 'lucide-react'

export default function AIBlockNodeView({ node }: NodeViewProps) {
  const status = node.attrs.status as string
  const action = node.attrs.action as string

  return (
    <NodeViewWrapper>
      <div
        className="rounded-lg border border-dashed border-purple-400 bg-purple-50/50 dark:bg-purple-950/20 p-4 my-4"
        data-type="ai-block"
      >
        <div className="flex items-center gap-2 mb-2 text-purple-600 dark:text-purple-400 text-sm font-medium">
          {status === 'loading' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>
            {status === 'loading'
              ? `در حال پردازش (${action})...`
              : `بلوک هوش مصنوعی - ${action}`}
          </span>
        </div>
        <NodeViewContent className="content" />
      </div>
    </NodeViewWrapper>
  )
}
