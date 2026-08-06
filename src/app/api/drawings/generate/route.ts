import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { generateDrawingPdf } from '@/lib/services/drawing-pdf-generator';
import { parseJsonField } from '@/lib/json-helpers';

// POST - Generate drawing PDF for an enquiry
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { enquiryId } = body as { enquiryId: string };

    if (!enquiryId) {
      return NextResponse.json({ error: 'enquiryId is required' }, { status: 400 });
    }

    // Fetch enquiry with specs
    const enquiry = await prisma.enquiry.findUnique({
      where: { id: enquiryId },
      include: { specs: true },
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    if (enquiry.specs.length === 0) {
      return NextResponse.json(
        { error: 'Enquiry has no specifications.' },
        { status: 400 }
      );
    }

    const spec = enquiry.specs[0];
    const selectedData = parseJsonField<Record<string, any>>(spec.selectedData as string, {}) || {};

    // Determine frame size - extract numeric portion for matching
    const frameSize = selectedData.frameSize || spec.motorType;
    if (!frameSize) {
      return NextResponse.json(
        { error: 'No frame size found in the selected motor data. Please select a motor with a frame size first.' },
        { status: 400 }
      );
    }

    // Determine motor type for drawing catalog lookup
    const motorType = spec.motorType || 'SQUIRREL_CAGE';

    // Find drawing catalog for this motor type
    let drawingCatalog = await prisma.drawingCatalog.findUnique({
      where: { motorType },
      include: { dimensions: true },
    });

    // If not found by exact match, try SQUIRREL_CAGE as default for THREE_PHASE
    if (!drawingCatalog && (motorType === 'THREE_PHASE' || motorType === '3-Phase')) {
      drawingCatalog = await prisma.drawingCatalog.findUnique({
        where: { motorType: 'SQUIRREL_CAGE' },
        include: { dimensions: true },
      });
    }

    if (!drawingCatalog) {
      return NextResponse.json(
        { error: `No drawing catalog found for motor type: ${motorType}. Please add one in the Catalog Manager.` },
        { status: 404 }
      );
    }

    // Find matching dimension row - match by numeric frame size portion
    const frameSizeNumeric = frameSize.replace(/[^0-9]/g, '');
    let dimensionRow = drawingCatalog.dimensions.find(
      (d) => d.frameSize === frameSize
    );

    // If exact match fails, try a more robust fallback that ignores prefixes but keeps suffixes (S/M/L)
    if (!dimensionRow) {
      const strippedFrameSize = frameSize.replace(/^[A-Za-z]+/, '').trim();
      dimensionRow = drawingCatalog.dimensions.find(
        (d) => d.frameSize.replace(/^[A-Za-z]+/, '').trim() === strippedFrameSize
      );
    }
    
    // If that still fails, fall back to numeric-only match (risky, but better than nothing)
    if (!dimensionRow) {
      dimensionRow = drawingCatalog.dimensions.find(
        (d) => d.frameSize.replace(/[^0-9]/g, '') === frameSizeNumeric
      );
    }

    if (!dimensionRow) {
      return NextResponse.json(
        {
          error: `No dimension data found for frame size "${frameSize}" in ${drawingCatalog.motorTypeLabel}. Available frame sizes: ${drawingCatalog.dimensions.map((d) => d.frameSize).join(', ') || 'none'}`,
        },
        { status: 404 }
      );
    }

    // Generate the PDF
    const pdfBytes = await generateDrawingPdf({
      templateFilePath: drawingCatalog.templateFilePath,
      frameSize: dimensionRow.frameSize,
      dimensions: parseJsonField<Record<string, number>>(dimensionRow.dimensions as string, {}) as Record<string, number>,
      motorTypeLabel: drawingCatalog.motorTypeLabel,
      customerName: enquiry.customerName,
      projectName: enquiry.projectName,
      enquiryReference: enquiry.enquiryReference || undefined,
    });

    // Save to generated directory
    const generatedDir = path.join(process.cwd(), 'generated');
    await mkdir(generatedDir, { recursive: true });

    const timestamp = Date.now();
    const fileName = `DWG-${enquiry.enquiryReference || enquiryId}-${frameSize}-${timestamp}.pdf`;
    const pdfPath = path.join(generatedDir, fileName);
    await writeFile(pdfPath, Buffer.from(pdfBytes));

    // Create drawing record
    const drawing = await prisma.generatedDrawing.create({
      data: {
        enquiryId,
        pdfUrl: '',
        pdfPath,
        motorType,
        frameSize: dimensionRow.frameSize,
      },
    });

    // Update with download URL
    const finalDrawing = await prisma.generatedDrawing.update({
      where: { id: drawing.id },
      data: { pdfUrl: `/api/drawings/${drawing.id}?download=true` },
    });

    return NextResponse.json(finalDrawing, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate drawing PDF';
    console.error('Drawing generation error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
