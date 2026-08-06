import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';

// GET - Get session info and serve the original PDF
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  try {
    const session = await prisma.pdfEditSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // If action=file, serve the actual PDF binary
    if (action === 'file') {
      if (!fs.existsSync(session.originalPath)) {
        return NextResponse.json({ error: 'PDF file not found on disk' }, { status: 404 });
      }

      const fileBuffer = fs.readFileSync(session.originalPath);
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Length': fileBuffer.length.toString(),
        },
      });
    }

    // Otherwise return session metadata
    return NextResponse.json(session);
  } catch (error) {
    console.error('Failed to get session:', error);
    return NextResponse.json({ error: 'Failed to get session' }, { status: 500 });
  }
}

// DELETE - Delete a session
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const session = await prisma.pdfEditSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Delete files
    try {
      if (fs.existsSync(session.originalPath)) fs.unlinkSync(session.originalPath);
      if (session.editedPath && fs.existsSync(session.editedPath)) fs.unlinkSync(session.editedPath);
    } catch { /* ignore */ }

    await prisma.pdfEditSession.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete session:', error);
    return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 });
  }
}
