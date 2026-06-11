import { NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'

export default function ColumnsNodeView({ node }: NodeViewProps) {
  const count = node.attrs.count as number

  const colsClass: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  }

  const gridClass = colsClass[count] || 'grid-cols-2'

  return (
    <NodeViewWrapper>
      <div
        className={`grid ${gridClass} gap-4 my-4`}
        data-type="multi-column"
        data-count={count}
      >
        <NodeViewContent className="content" />
      </div>
    </NodeViewWrapper>
  )
}
