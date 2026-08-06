import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Fetch all motors for a series, grouped by poleCount
export async function GET(
  request: Request,
  { params }: { params: Promise<{ seriesId: string }> }
) {
  const { seriesId } = await params;

  try {
    const series = await prisma.motorSeries.findUnique({
      where: { id: seriesId },
    });

    if (!series) {
      return NextResponse.json({ error: 'Series not found' }, { status: 404 });
    }

    const models = await prisma.motorModel.findMany({
      where: { seriesId },
      orderBy: [{ powerKw: 'asc' }, { poleCount: 'asc' }],
    });

    return NextResponse.json({
      series: {
        id: series.id,
        name: series.name,
        description: series.description,
        motorType: series.motorType,
        verified: series.verified,
        verifiedBy: series.verifiedBy,
        verifiedAt: series.verifiedAt,
      },
      models,
    });
  } catch (error) {
    console.error('Failed to fetch series models:', error);
    return NextResponse.json({ error: 'Failed to fetch models' }, { status: 500 });
  }
}

// PATCH - Batch update motor model fields (cell edits)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ seriesId: string }> }
) {
  const { seriesId } = await params;

  try {
    const body = await request.json();
    const edits: { motorId: string; field: string; value: any }[] = body.edits;

    if (!edits || !Array.isArray(edits) || edits.length === 0) {
      return NextResponse.json({ error: 'No edits provided' }, { status: 400 });
    }

    // Allowed editable fields
    const EDITABLE_FIELDS = new Set([
      'model', 'poleCount', 'powerKw', 'powerHp', 'rpm', 'efficiency',
      'powerFactor', 'current', 'weight', 'frameSize', 'voltage',
      'frequency', 'efficiencyClass', 'duty', 'mounting', 'cooling',
      'protection', 'listPrice', 'brakeSize', 'paintShade',
      'ambientTemp', 'insulationClass', 'tempRise', 'enclosure',
    ]);

    // Numeric fields that need parsing
    const NUMERIC_FIELDS = new Set([
      'poleCount', 'powerKw', 'powerHp', 'rpm', 'efficiency',
      'powerFactor', 'current', 'weight', 'listPrice', 'brakeSize',
    ]);

    const INT_FIELDS = new Set(['poleCount', 'rpm', 'brakeSize']);

    const updates = [];
    for (const edit of edits) {
      if (!EDITABLE_FIELDS.has(edit.field)) continue;

      let value = edit.value;
      if (NUMERIC_FIELDS.has(edit.field)) {
        if (value === '' || value === null || value === undefined) {
          value = null;
        } else {
          value = INT_FIELDS.has(edit.field) ? parseInt(value, 10) : parseFloat(value);
          if (isNaN(value)) value = null;
        }
      } else if (edit.field === 'frameSize' && typeof value === 'string') {
        value = value.replace(/^[A-Za-z]+/, '').trim();
      }

      updates.push(
        prisma.motorModel.update({
          where: { id: edit.motorId },
          data: { [edit.field]: value },
        })
      );
    }

    await prisma.$transaction(updates);

    return NextResponse.json({ success: true, editCount: updates.length });
  } catch (error) {
    console.error('Failed to update motor models:', error);
    return NextResponse.json({ error: 'Failed to save edits' }, { status: 500 });
  }
}

// POST - Actions: verify, unverify, add-row, delete-row
export async function POST(
  request: Request,
  { params }: { params: Promise<{ seriesId: string }> }
) {
  const { seriesId } = await params;

  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'verify') {
      await prisma.motorSeries.update({
        where: { id: seriesId },
        data: {
          verified: true,
          verifiedBy: 'Demo Admin',
          verifiedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true });

    } else if (action === 'unverify') {
      await prisma.motorSeries.update({
        where: { id: seriesId },
        data: {
          verified: false,
          verifiedBy: null,
          verifiedAt: null,
        },
      });
      return NextResponse.json({ success: true });

    } else if (action === 'add-row') {
      // Get the series to find its pole groups
      const existingModels = await prisma.motorModel.findMany({
        where: { seriesId },
        select: { poleCount: true, powerKw: true, voltage: true, frequency: true, efficiencyClass: true },
      });

      // Determine pole groups from existing data
      const poleSet = new Set<number>();
      for (const m of existingModels) {
        if (m.poleCount) poleSet.add(m.poleCount);
      }
      const poles = Array.from(poleSet).sort((a, b) => a - b);

      if (poles.length === 0) {
        return NextResponse.json({ error: 'No pole groups found in catalog' }, { status: 400 });
      }

      // Find the next placeholder powerKw (max existing + 0.01, or 0 if empty)
      const maxKw = existingModels.reduce((max, m) => Math.max(max, m.powerKw || 0), 0);
      const nextKw = maxKw > 0 ? Math.round((maxKw + 0.01) * 100) / 100 : 0;

      // Get defaults from existing models
      const sample = existingModels[0];
      const voltage = sample?.voltage || '415';
      const frequency = sample?.frequency || '50';
      const effClass = sample?.efficiencyClass || 'IE2';

      const getRpm = (p: number) => {
        const sync: Record<number, number> = { 2: 3000, 4: 1500, 6: 1000, 8: 750 };
        return sync[p] || Math.round(3000 / (p / 2));
      };

      const newModels = poles.map(pole => ({
        seriesId,
        model: '',
        poleCount: pole,
        powerKw: nextKw,
        powerHp: 0,
        frameSize: '',
        listPrice: null as number | null,
        voltage,
        frequency,
        efficiencyClass: effClass,
        rpm: getRpm(pole),
      }));

      await prisma.motorModel.createMany({ data: newModels });

      return NextResponse.json({ success: true, addedRows: poles.length });

    } else if (action === 'delete-row') {
      // Delete all motors for a given powerKw in this series
      const { powerKw } = body;
      if (powerKw === undefined || powerKw === null) {
        return NextResponse.json({ error: 'powerKw required' }, { status: 400 });
      }
      await prisma.motorModel.deleteMany({
        where: { seriesId, powerKw: parseFloat(powerKw) },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Failed to perform action:', error);
    return NextResponse.json({ error: 'Failed to perform action' }, { status: 500 });
  }
}
