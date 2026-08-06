import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toJsonField } from '@/lib/json-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, reviewedData } = body;

    if (!action || !reviewedData) {
      return NextResponse.json({ error: 'Missing action or reviewedData' }, { status: 400 });
    }

    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
      include: { specs: true },
    });

    if (!enquiry || enquiry.specs.length === 0) {
      return NextResponse.json({ error: 'Enquiry or specs not found' }, { status: 404 });
    }

    const specId = enquiry.specs[0].id;

    // Determine status based on action
    const newStatus = action === 'save_draft' ? 'PENDING' : 'REVIEWED';

    await prisma.enquirySpec.update({
      where: { id: specId },
      data: {
        reviewedData: toJsonField(reviewedData),
        reviewStatus: newStatus,
      },
    });

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update review status';
    console.error('Review update error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
