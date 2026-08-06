import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Friendly name mapping for catalog series
const FRIENDLY_NAMES: Record<string, string> = {
  'CG-IE4': 'Super Premium Efficiency IE4',
  'CG-IE3-CI': 'Premium Efficiency IE3 (Cast Iron)',
  'CG-IE3-AL': 'Premium Efficiency IE3 (Aluminium)',
  'CG-IE2-CI': 'High Efficiency IE2 (Cast Iron)',
  'CG-IE2-AL': 'High Efficiency IE2 (Aluminium)',
  'CG-FLP-IE3': 'Flameproof IE3',
  'CG-FF': 'Fire Fighting Motors',
  'CG-COMP': 'Compressor Motors',
  'CG-BRAKE-CI': 'Brake Motor KIBOSH (Cast Iron)',
  'BM': '3-Phase TEFC (BM Series)',
  'BM-S': 'Single Phase (BM-S Series)',
  'BM-B': 'Brake Motor (BM-B Series)',
};

export async function GET() {
  try {
    const series = await prisma.motorSeries.findMany({
      include: {
        _count: { select: { models: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const catalogs = series.map((s) => ({
      id: s.id,
      name: s.name,
      friendlyName: FRIENDLY_NAMES[s.name] || s.description || s.name,
      motorType: s.motorType,
      recordCount: s._count.models,
      importDate: s.createdAt,
      verified: s.verified,
      verifiedBy: s.verifiedBy,
      verifiedAt: s.verifiedAt,
      catalogType: 'technical' as const,
    }));

    // Also fetch drawing catalogs
    const drawingCatalogs = await prisma.drawingCatalog.findMany({
      include: { _count: { select: { dimensions: true } } },
      orderBy: { createdAt: 'asc' },
    });

    const drawingTiles = drawingCatalogs.map((dc) => ({
      id: dc.id,
      name: dc.motorType,
      friendlyName: dc.motorTypeLabel + ' — Drawing Dimensions',
      motorType: dc.motorType,
      recordCount: dc._count.dimensions,
      importDate: dc.createdAt,
      verified: dc.verified,
      verifiedBy: dc.verifiedBy,
      verifiedAt: dc.verifiedAt,
      catalogType: 'drawing' as const,
    }));

    return NextResponse.json([...catalogs, ...drawingTiles]);
  } catch (error) {
    console.error('Failed to fetch catalog series:', error);
    return NextResponse.json({ error: 'Failed to fetch catalogs' }, { status: 500 });
  }
}

// POST - Create a new catalog series with initial empty rows
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      catalogName,
      seriesCode,
      motorType,
      efficiencyClass,
      material,
      voltage,
      frequency,
      poleGroups, // number[] e.g. [2, 4, 6, 8]
      phase,
    } = body;

    if (!catalogName || !seriesCode || !poleGroups || poleGroups.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Map motor type string to enum
    const MOTOR_TYPE_MAP: Record<string, string> = {
      'SQUIRREL_CAGE': 'SQUIRREL_CAGE',
      'THREE_PHASE': 'THREE_PHASE',
      'BRAKE_MOTOR': 'BRAKE_MOTOR',
      'SINGLE_PHASE': 'SINGLE_PHASE',
    };

    const dbMotorType = MOTOR_TYPE_MAP[motorType] || 'THREE_PHASE';

    // Create the series
    const series = await prisma.motorSeries.create({
      data: {
        name: seriesCode,
        motorType: dbMotorType as any,
        phase: phase || 'Three Phase',
        description: catalogName,
      },
    });

    // Create one empty MotorModel per selected pole group (the initial row)
    const initialModels = poleGroups.map((pole: number) => ({
      seriesId: series.id,
      model: '',
      poleCount: pole,
      powerKw: 0,
      powerHp: 0,
      frameSize: '',
      listPrice: null as number | null,
      voltage: voltage || '415',
      frequency: frequency || '50',
      efficiencyClass: efficiencyClass || 'IE2',
      rpm: getRpmForPole(pole),
    }));

    await prisma.motorModel.createMany({ data: initialModels });

    return NextResponse.json({ id: series.id, name: series.name }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create catalog:', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'A catalog with this code already exists. Choose a different code.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create catalog' }, { status: 500 });
  }
}

function getRpmForPole(pole: number): number {
  const sync: Record<number, number> = { 2: 3000, 4: 1500, 6: 1000, 8: 750 };
  return sync[pole] || Math.round(3000 / (pole / 2));
}
