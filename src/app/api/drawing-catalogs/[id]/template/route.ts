import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { readFile, access } from 'fs/promises';
import { constants } from 'fs';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Serve the drawing template PDF file
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.drawingCatalog.findUnique({ where: { id } });

    if (!catalog) {
      return NextResponse.json({ error: 'Drawing catalog not found' }, { status: 404 });
    }

    try {
      await access(catalog.templateFilePath, constants.R_OK);
      const fileBuffer = await readFile(catalog.templateFilePath);

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="${catalog.templateFileName}"`,
          'Content-Length': fileBuffer.length.toString(),
        },
      });
    } catch {
      return NextResponse.json(
        { error: 'Template PDF file not found on disk' },
        { status: 404 }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to serve template';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
