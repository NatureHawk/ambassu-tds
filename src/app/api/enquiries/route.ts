import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import type { Prisma } from '@prisma/client';

// GET - List all enquiries with counts
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const where: Prisma.EnquiryWhereInput = {};
    if (status) {
      where.status = status as Prisma.EnumEnquiryStatusFilter;
    }

    const enquiries = await prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            specs: true,
            datasheets: true,
          },
        },
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json(enquiries);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch enquiries';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Create new enquiry with specs
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, projectName, enquiryReference, specs } = body as {
      customerName: string;
      projectName: string;
      enquiryReference?: string;
      specs?: Record<string, unknown>;
    };

    if (!customerName || !projectName) {
      return NextResponse.json(
        { error: 'customerName and projectName are required' },
        { status: 400 }
      );
    }

    // Get authenticated user
    let userId: string | undefined;
    try {
      const session = await auth();
      if (session?.user?.id) {
        // Verify user actually exists (handles stale cookies after DB resets)
        const userExists = await prisma.user.findUnique({ where: { id: session.user.id } });
        if (userExists) {
          userId = session.user.id;
        }
      }
    } catch {
      // Auth not available
    }

    if (!userId) {
      // Fallback: find first admin user or any user
      let fallbackUser = await prisma.user.findFirst({
        where: { role: 'ADMIN' },
        select: { id: true },
      });
      if (!fallbackUser) {
        fallbackUser = await prisma.user.create({
          data: {
            name: 'Demo Admin',
            email: 'admin@ambassu.com',
            passwordHash: '$2b$10$A7uUa4VALCaGOKws7HapJe1A8j9A3SVpwwgadNDVCca0m5TmnJjqG', // Hash for 'password'
            role: 'ADMIN'
          },
          select: { id: true }
        });
      }
      userId = fallbackUser.id;
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        customerName,
        projectName,
        enquiryReference: enquiryReference || null,
        createdBy: userId,
        status: 'DRAFT',
        specs: specs
          ? {
              create: {
                motorType: (specs.motorType as string) || null,
                powerKw: specs.powerKw != null ? Number(specs.powerKw) : null,
                voltage: (specs.voltage as string) || null,
                frequency: (specs.frequency as string) || null,
                poleCount: specs.poleCount != null ? Number(specs.poleCount) : null,
                efficiencyClass: (specs.efficiencyClass as string) || null,
                duty: (specs.duty as string) || null,
                mounting: (specs.mounting as string) || null,
                cooling: (specs.cooling as string) || null,
                protection: (specs.protection as string) || null,
                remarks: (specs.remarks as string) || null,
                selectedModel: (specs.selectedModel as string) || null,
                selectedData: specs.selectedData || null,
              },
            }
          : undefined,
      },
      include: {
        specs: true,
        _count: { select: { specs: true, datasheets: true } },
      },
    });

    return NextResponse.json(enquiry, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create enquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
