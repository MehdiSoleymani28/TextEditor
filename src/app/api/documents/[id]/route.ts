import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const document = await db.document.findUnique({
      where: { id },
      include: { revisions: { orderBy: { version: 'desc' } } },
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json(document)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch document' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, content, htmlContent, status, direction } = body

    const existing = await db.document.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const newVersion = existing.version + 1

    const document = await db.document.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        content: content ?? existing.content,
        htmlContent: htmlContent ?? existing.htmlContent,
        status: status ?? existing.status,
        direction: direction ?? existing.direction,
        version: newVersion,
      },
    })

    // Create revision
    await db.documentRevision.create({
      data: {
        documentId: id,
        content: document.content,
        htmlContent: document.htmlContent,
        version: newVersion,
        status: document.status,
      },
    })

    return NextResponse.json(document)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.document.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
  }
}
