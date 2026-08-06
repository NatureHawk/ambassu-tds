import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';

// GET - Download the edited PDF
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const session = await prisma.pdfEditSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const filePath = session.editedPath || session.originalPath;

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'PDF file not found' }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(filePath);
    const downloadName = session.editedPath
      ? session.originalName.replace('.pdf', '-edited.pdf')
      : session.originalName;

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${downloadName}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Failed to download PDF:', error);
    return NextResponse.json({ error: 'Failed to download PDF' }, { status: 500 });
  }
}
