import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { readFile, access } from 'fs/promises';
import { constants } from 'fs';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get or download datasheet
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const datasheet = await prisma.generatedDatasheet.findUnique({
      where: { id },
      include: {
        enquiry: {
          include: {
            specs: true,
            creator: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!datasheet) {
      return NextResponse.json({ error: 'Datasheet not found' }, { status: 404 });
    }

    // Check if download is requested
    const { searchParams } = new URL(req.url);
    const download = searchParams.get('download');

    if (download === 'true' && datasheet.pdfPath) {
      // Try to serve the actual PDF file
      try {
        await access(datasheet.pdfPath, constants.R_OK);
        const fileBuffer = await readFile(datasheet.pdfPath);
        const fileName = datasheet.pdfPath.split(/[/\\]/).pop() || 'datasheet.pdf';

        return new NextResponse(fileBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${fileName}"`,
            'Content-Length': fileBuffer.length.toString(),
          },
        });
      } catch {
        return NextResponse.json(
          { error: 'PDF file not found on disk. It may not have been generated yet.' },
          { status: 404 }
        );
      }
    }

    // Return datasheet metadata
    return NextResponse.json(datasheet);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch datasheet';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
