import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const documents = await db.document.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { revisions: { orderBy: { version: 'desc' }, take: 5 } },
    })
    return NextResponse.json(documents)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, htmlContent, status, direction } = body

    const document = await db.document.create({
      data: {
        title: title || '',
        content: content || '{}',
        htmlContent: htmlContent || '',
        status: status || 'draft',
        direction: direction || 'rtl',
        version: 1,
      },
    })

    // Create initial revision
    await db.documentRevision.create({
      data: {
        documentId: document.id,
        content: document.content,
        htmlContent: document.htmlContent,
        version: 1,
        status: document.status,
      },
    })

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create document' }, { status: 500 })
  }
}
