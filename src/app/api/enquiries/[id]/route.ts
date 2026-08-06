import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toJsonField } from '@/lib/json-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get enquiry with full specs and datasheets
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
      include: {
        specs: true,
        datasheets: {
          orderBy: { generatedAt: 'desc' },
        },
        drawings: {
          orderBy: { generatedAt: 'desc' },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    return NextResponse.json(enquiry);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch enquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH - Update enquiry fields or specs
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { customerName, projectName, enquiryReference, status, specs } = body as {
      customerName?: string;
      projectName?: string;
      enquiryReference?: string;
      status?: string;
      specs?: Record<string, unknown> & { id?: string };
    };

    // Verify enquiry exists
    const existing = await prisma.enquiry.findUnique({
      where: { id },
      include: { specs: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    // Build enquiry update data
    const updateData: Record<string, unknown> = {};
    if (customerName !== undefined) updateData.customerName = customerName;
    if (projectName !== undefined) updateData.projectName = projectName;
    if (enquiryReference !== undefined) updateData.enquiryReference = enquiryReference;
    if (status !== undefined) updateData.status = status;

    // Update enquiry
    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: updateData,
    });

    // Update or create specs if provided
    if (specs) {
      const specData = {
        motorType: specs.motorType !== undefined ? (specs.motorType as string) : undefined,
        powerKw: specs.powerKw !== undefined ? (specs.powerKw != null ? Number(specs.powerKw) : null) : undefined,
        voltage: specs.voltage !== undefined ? (specs.voltage as string) : undefined,
        frequency: specs.frequency !== undefined ? (specs.frequency as string) : undefined,
        poleCount: specs.poleCount !== undefined ? (specs.poleCount != null ? Number(specs.poleCount) : null) : undefined,
        efficiencyClass: specs.efficiencyClass !== undefined ? (specs.efficiencyClass as string) : undefined,
        duty: specs.duty !== undefined ? (specs.duty as string) : undefined,
        mounting: specs.mounting !== undefined ? (specs.mounting as string) : undefined,
        cooling: specs.cooling !== undefined ? (specs.cooling as string) : undefined,
        protection: specs.protection !== undefined ? (specs.protection as string) : undefined,
        remarks: specs.remarks !== undefined ? (specs.remarks as string) : undefined,
        selectedModel: specs.selectedModel !== undefined ? (specs.selectedModel as string) : undefined,
        selectedData: specs.selectedData !== undefined ? toJsonField(specs.selectedData) : undefined,
      };

      // Remove undefined keys for a clean update
      const cleanSpecData = Object.fromEntries(
        Object.entries(specData).filter(([, v]) => v !== undefined)
      );

      if (specs.id) {
        // Update existing spec
        await prisma.enquirySpec.update({
          where: { id: specs.id },
          data: cleanSpecData,
        });
      } else if (existing.specs.length > 0) {
        // Update first spec if no specId given
        await prisma.enquirySpec.update({
          where: { id: existing.specs[0].id },
          data: cleanSpecData,
        });
      } else {
        // Create new spec
        await prisma.enquirySpec.create({
          data: {
            enquiryId: id,
            ...cleanSpecData,
          },
        });
      }
    }

    // Return updated enquiry with specs
    const result = await prisma.enquiry.findUnique({
      where: { id },
      include: {
        specs: true,
        datasheets: { orderBy: { generatedAt: 'desc' } },
        drawings: { orderBy: { generatedAt: 'desc' } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update enquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE - Delete enquiry (cascades to specs and datasheets via schema)
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
    });

    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    await prisma.enquiry.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Enquiry deleted successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete enquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
