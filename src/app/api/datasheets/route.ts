import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import path from 'path';
import { mkdir } from 'fs/promises';
import { createWriteStream } from 'fs';
import { renderToStream } from '@react-pdf/renderer';
import { DatasheetTemplate } from '@/lib/pdf/DatasheetTemplate';
import React from 'react';

// GET - List all generated datasheets
export async function GET() {
  try {
    const datasheets = await prisma.generatedDatasheet.findMany({
      orderBy: { generatedAt: 'desc' },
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

    return NextResponse.json(datasheets);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch datasheets';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Generate datasheet for an enquiry
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { enquiryId } = body as { enquiryId: string };

    if (!enquiryId) {
      return NextResponse.json(
        { error: 'enquiryId is required' },
        { status: 400 }
      );
    }

    // Verify enquiry exists and has specs
    const enquiry = await prisma.enquiry.findUnique({
      where: { id: enquiryId },
      include: {
        specs: true,
        creator: { select: { name: true } },
      },
    });

    if (!enquiry) {
      return NextResponse.json(
        { error: 'Enquiry not found' },
        { status: 404 }
      );
    }

    if (enquiry.specs.length === 0) {
      return NextResponse.json(
        { error: 'Enquiry has no specifications. Add specs before generating a datasheet.' },
        { status: 400 }
      );
    }

    if (enquiry.specs[0].reviewStatus !== 'REVIEWED') {
      return NextResponse.json(
        { error: 'Technical Datasheet must be reviewed and finalized before PDF generation.' },
        { status: 400 }
      );
    }

    // Prepare directory
    const generatedDir = path.join(process.cwd(), 'generated');
    await mkdir(generatedDir, { recursive: true });

    const timestamp = Date.now();
    const fileName = `TDS-${enquiry.enquiryReference || enquiryId}-${timestamp}.pdf`;
    const pdfPath = path.join(generatedDir, fileName);

    // Render PDF to stream and pipe to file
    const stream = await renderToStream(React.createElement(DatasheetTemplate, { enquiry }) as any);
    
    await new Promise<void>((resolve, reject) => {
      const writeStream = createWriteStream(pdfPath);
      stream.pipe(writeStream);
      writeStream.on('finish', () => resolve());
      writeStream.on('error', reject);
    });

    // Create datasheet record
    const datasheet = await prisma.generatedDatasheet.create({
      data: {
        enquiryId,
        pdfUrl: '', // Temp, will update with ID below
        pdfPath,
      },
    });

    // Update with real URL using its own ID
    const finalDatasheet = await prisma.generatedDatasheet.update({
      where: { id: datasheet.id },
      data: { pdfUrl: `/api/datasheets/${datasheet.id}?download=true` },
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

    // Update enquiry status to reflect generation
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: 'COMPLETED' },
    });

    return NextResponse.json(finalDatasheet, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate datasheet';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
