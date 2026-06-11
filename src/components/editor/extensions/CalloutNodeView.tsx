import { NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { calloutStyles } from './CalloutNode'
import type { CalloutType } from '@/types/editor'

export default function CalloutNodeView({ node }: NodeViewProps) {
  const type = (node.attrs.type as CalloutType) || 'info'
  const title = (node.attrs.title as string) || ''
  const style = calloutStyles[type] || calloutStyles.info

  return (
    <NodeViewWrapper>
      <div
        className={`rounded-md border ${style.border} ${style.bg} p-4 my-4`}
        data-type="callout"
        data-callout-type={type}
      >
        <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
          <span>{style.icon}</span>
          <span>{title || style.title}</span>
        </div>
        <NodeViewContent className="content text-sm" />
      </div>
    </NodeViewWrapper>
  )
}
