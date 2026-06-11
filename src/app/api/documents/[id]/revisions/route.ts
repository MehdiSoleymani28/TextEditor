import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const revisions = await db.documentRevision.findMany({
      where: { documentId: id },
      orderBy: { version: 'desc' },
    })
    return NextResponse.json(revisions)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch revisions' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { content, htmlContent, status } = body

    const document = await db.document.findUnique({ where: { id } })
    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const newVersion = document.version + 1

    const revision = await db.documentRevision.create({
      data: {
        documentId: id,
        content: content || document.content,
        htmlContent: htmlContent || document.htmlContent,
        version: newVersion,
        status: status || document.status,
      },
    })

    await db.document.update({
      where: { id },
      data: { version: newVersion },
    })

    return NextResponse.json(revision, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create revision' }, { status: 500 })
  }
}
