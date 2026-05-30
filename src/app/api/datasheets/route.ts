import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import path from 'path';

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

    // Generate a placeholder PDF path and URL
    // Actual PDF rendering will be added in a future iteration
    const timestamp = Date.now();
    const fileName = `TDS-${enquiry.enquiryReference || enquiryId}-${timestamp}.pdf`;
    const pdfPath = path.join(process.cwd(), 'generated', fileName);
    const pdfUrl = `/api/datasheets/download/${fileName}`;

    // Create datasheet record
    const datasheet = await prisma.generatedDatasheet.create({
      data: {
        enquiryId,
        pdfUrl,
        pdfPath,
      },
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

    return NextResponse.json(datasheet, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate datasheet';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
