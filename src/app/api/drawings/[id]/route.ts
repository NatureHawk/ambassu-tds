import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { readFile, access } from 'fs/promises';
import { constants } from 'fs';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Download generated drawing PDF
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const drawing = await prisma.generatedDrawing.findUnique({
      where: { id },
      include: {
        enquiry: {
          select: {
            id: true,
            customerName: true,
            projectName: true,
            enquiryReference: true,
          },
        },
      },
    });

    if (!drawing) {
      return NextResponse.json({ error: 'Drawing not found' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const download = searchParams.get('download');

    if (download === 'true' && drawing.pdfPath) {
      try {
        await access(drawing.pdfPath, constants.R_OK);
        const fileBuffer = await readFile(drawing.pdfPath);
        const fileName = drawing.pdfPath.split(/[/\\]/).pop() || 'drawing.pdf';

        return new NextResponse(fileBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${fileName}"`,
            'Content-Length': fileBuffer.length.toString(),
          },
        });
      } catch {
        return NextResponse.json(
          { error: 'PDF file not found on disk.' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(drawing);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch drawing';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
