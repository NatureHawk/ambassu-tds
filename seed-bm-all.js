const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // ── Step 1: Delete existing BM SERIES motor models ──
  const deleted = await prisma.motorModel.deleteMany({
    where: { sourceFile: { contains: 'BM SERIES' } }
  });
  console.log(`Deleted ${deleted.count} existing BM SERIES motor models`);

  let totalInserted = 0;

  // ══════════════════════════════════════════════════════════════════════
  // Series: BM (THREE_PHASE)
  // ══════════════════════════════════════════════════════════════════════
  let bmSeries = await prisma.motorSeries.findFirst({ where: { name: 'BM' } });
  if (!bmSeries) {
    bmSeries = await prisma.motorSeries.create({
      data: { name: 'BM', motorType: 'THREE_PHASE', description: 'Ambassu BM Series 3 Phase Motor' }
    });
    console.log('Created BM series');
  } else {
    console.log('Found existing BM series: ' + bmSeries.id);
  }

  const bmModels = [
    // 2 Pole / 3000 RPM
    { model: 'BM 711-2', poleCount: 2, powerKw: 0.37, rpm: 2830, efficiency: 69.5, powerFactor: 0.8, current: 0.9, weight: 5.2 },
    { model: 'BM 712-2', poleCount: 2, powerKw: 0.55, rpm: 2815, efficiency: 74.1, powerFactor: 0.8, current: 1.34, weight: 6.2 },
    { model: 'BM 713-2', poleCount: 2, powerKw: 0.75, rpm: 2810, efficiency: 77.4, powerFactor: 0.79, current: 1.71, weight: 7.5 },
    { model: 'BM 801-2', poleCount: 2, powerKw: 0.75, rpm: 2840, efficiency: 77.4, powerFactor: 0.81, current: 1.66, weight: 8.9 },
    { model: 'BM 802-2', poleCount: 2, powerKw: 1.1, rpm: 2860, efficiency: 79.6, powerFactor: 0.82, current: 2.34, weight: 10.6 },
    { model: 'BM 803-2', poleCount: 2, powerKw: 1.5, rpm: 2860, efficiency: 81.3, powerFactor: 0.81, current: 3.17, weight: 13 },
    { model: 'BM 90S-2', poleCount: 2, powerKw: 1.5, rpm: 2860, efficiency: 81.3, powerFactor: 0.83, current: 3.09, weight: 13.2 },
    { model: 'BM 90L1-2', poleCount: 2, powerKw: 2.2, rpm: 2870, efficiency: 83.2, powerFactor: 0.83, current: 4.43, weight: 16.1 },
    { model: 'BM 90L2-2', poleCount: 2, powerKw: 3, rpm: 2880, efficiency: 84.6, powerFactor: 0.83, current: 5.94, weight: 20 },
    { model: 'BM 100L1-2', poleCount: 2, powerKw: 3, rpm: 2900, efficiency: 84.6, powerFactor: 0.86, current: 5.74, weight: 22.7 },
    { model: 'BM 100L2-2', poleCount: 2, powerKw: 4, rpm: 2890, efficiency: 85.8, powerFactor: 0.88, current: 7.37, weight: 26 },
    { model: 'BM 112M-2', poleCount: 2, powerKw: 4, rpm: 2910, efficiency: 85.8, powerFactor: 0.87, current: 7.46, weight: 26.4 },
    { model: 'BM 112L-2', poleCount: 2, powerKw: 5.5, rpm: 2920, efficiency: 87, powerFactor: 0.88, current: 9.99, weight: 32.1 },
    { model: 'BM 132S1-2', poleCount: 2, powerKw: 5.5, rpm: 2920, efficiency: 87, powerFactor: 0.88, current: 9.99, weight: 42.3 },
    { model: 'BM 132S2-2', poleCount: 2, powerKw: 7.5, rpm: 2910, efficiency: 88.1, powerFactor: 0.89, current: 13.3, weight: 46.2 },
    // 4 Pole / 1500 RPM
    { model: 'BM 712-4', poleCount: 4, powerKw: 0.37, rpm: 1390, efficiency: 72.7, powerFactor: 0.74, current: 1.01, weight: 6.1 },
    { model: 'BM 801-4', poleCount: 4, powerKw: 0.55, rpm: 1400, efficiency: 77.1, powerFactor: 0.74, current: 1.45, weight: 8.3 },
    { model: 'BM 802-4', poleCount: 4, powerKw: 0.75, rpm: 1410, efficiency: 79.6, powerFactor: 0.75, current: 1.75, weight: 11.1 },
    { model: 'BM 90S-4', poleCount: 4, powerKw: 1.1, rpm: 1420, efficiency: 81.4, powerFactor: 0.71, current: 2.65, weight: 13.9 },
    { model: 'BM 90L-4', poleCount: 4, powerKw: 1.5, rpm: 1420, efficiency: 82.8, powerFactor: 0.71, current: 3.55, weight: 16.9 },
    { model: 'BM 100L1-4', poleCount: 4, powerKw: 2.2, rpm: 1440, efficiency: 84.3, powerFactor: 0.77, current: 4.72, weight: 22.4 },
    { model: 'BM 100L2-4', poleCount: 4, powerKw: 3, rpm: 1440, efficiency: 85.5, powerFactor: 0.78, current: 6.26, weight: 26.4 },
    { model: 'BM 112M-4', poleCount: 4, powerKw: 4, rpm: 1440, efficiency: 86.3, powerFactor: 0.81, current: 7.93, weight: 32.3 },
    { model: 'BM 132S-4', poleCount: 4, powerKw: 5.5, rpm: 1450, efficiency: 87.7, powerFactor: 0.82, current: 10.6, weight: 43 },
    { model: 'BM 132M-4', poleCount: 4, powerKw: 7.5, rpm: 1450, efficiency: 88.7, powerFactor: 0.84, current: 14, weight: 52.6 },
    // 6 Pole / 1000 RPM
    { model: 'BM 90S-6', poleCount: 6, powerKw: 0.55, rpm: 910, efficiency: 72.7, powerFactor: 0.7, current: 1.63, weight: 13.2 },
    { model: 'BM 90L-6', poleCount: 6, powerKw: 0.75, rpm: 920, efficiency: 77.4, powerFactor: 0.69, current: 2.02, weight: 16.5 },
    { model: 'BM 100L1-6', poleCount: 6, powerKw: 1.1, rpm: 930, efficiency: 79.6, powerFactor: 0.7, current: 2.79, weight: 21 },
    { model: 'BM 100L2-6', poleCount: 6, powerKw: 1.5, rpm: 940, efficiency: 81.3, powerFactor: 0.71, current: 3.65, weight: 26 },
    { model: 'BM 112M-6', poleCount: 6, powerKw: 2.2, rpm: 940, efficiency: 83.2, powerFactor: 0.73, current: 5.05, weight: 32 },
    { model: 'BM 132S-6', poleCount: 6, powerKw: 3, rpm: 940, efficiency: 84.6, powerFactor: 0.73, current: 6.6, weight: 42 },
    { model: 'BM 132M-6', poleCount: 6, powerKw: 4, rpm: 950, efficiency: 85.8, powerFactor: 0.76, current: 8.3, weight: 52 },
  ];

  for (const m of bmModels) {
    await prisma.motorModel.create({
      data: {
        seriesId: bmSeries.id,
        model: m.model,
        poleCount: m.poleCount,
        powerKw: m.powerKw,
        powerHp: Math.round(m.powerKw * 1.34102 * 100) / 100,
        rpm: m.rpm,
        efficiency: m.efficiency,
        powerFactor: m.powerFactor,
        current: m.current,
        weight: m.weight,
        voltage: '415V',
        frequency: '50Hz',
        efficiencyClass: 'IE2',
        motorCategory: 'TEFC 3Phase',
        sourceFile: 'BM SERIES 3PHASE MOTOR TECHNICAL FEATURES.pdf',
      }
    });
  }
  totalInserted += bmModels.length;
  console.log(`Inserted ${bmModels.length} BM 3-phase motors`);

  // ══════════════════════════════════════════════════════════════════════
  // Series: BM-S (SINGLE_PHASE)
  // ══════════════════════════════════════════════════════════════════════
  let bmsSeries = await prisma.motorSeries.findFirst({ where: { name: 'BM-S' } });
  if (!bmsSeries) {
    bmsSeries = await prisma.motorSeries.create({
      data: { name: 'BM-S', motorType: 'SINGLE_PHASE', description: 'Ambassu BM-S Series Single Phase Motor' }
    });
    console.log('Created BM-S series');
  } else {
    console.log('Found existing BM-S series: ' + bmsSeries.id);
  }

  const bmsModels = [
    // 2 Pole / 3000 RPM
    { model: 'BM-S 711-2', poleCount: 2, powerKw: 0.37, rpm: 2810, powerFactor: 0.95 },
    { model: 'BM-S 712-2', poleCount: 2, powerKw: 0.55, rpm: 2810, powerFactor: 0.95 },
    { model: 'BM-S 801-2', poleCount: 2, powerKw: 0.75, rpm: 2810, powerFactor: 0.95 },
    { model: 'BM-S 802-2', poleCount: 2, powerKw: 1.1, rpm: 2830, powerFactor: 0.95 },
    { model: 'BM-S 90S-2', poleCount: 2, powerKw: 1.5, rpm: 2830, powerFactor: 0.95 },
    { model: 'BM-S 90L-2', poleCount: 2, powerKw: 2.2, rpm: 2850, powerFactor: 0.95 },
    // 4 Pole / 1500 RPM
    { model: 'BM-S 712-4', poleCount: 4, powerKw: 0.37, rpm: 1400, powerFactor: 0.95 },
    { model: 'BM-S 801-4', poleCount: 4, powerKw: 0.55, rpm: 1400, powerFactor: 0.95 },
    { model: 'BM-S 802-4', poleCount: 4, powerKw: 0.75, rpm: 1410, powerFactor: 0.95 },
    { model: 'BM-S 90S-4', poleCount: 4, powerKw: 1.1, rpm: 1420, powerFactor: 0.95 },
    { model: 'BM-S 90L-4', poleCount: 4, powerKw: 1.5, rpm: 1420, powerFactor: 0.95 },
    { model: 'BM-S 100L-4', poleCount: 4, powerKw: 2.2, rpm: 1440, powerFactor: 0.95 },
  ];

  for (const m of bmsModels) {
    await prisma.motorModel.create({
      data: {
        seriesId: bmsSeries.id,
        model: m.model,
        poleCount: m.poleCount,
        powerKw: m.powerKw,
        powerHp: Math.round(m.powerKw * 1.34102 * 100) / 100,
        rpm: m.rpm,
        powerFactor: m.powerFactor,
        voltage: '230V',
        frequency: '50Hz',
        efficiencyClass: 'IE2',
        motorCategory: 'TEFC Single Phase',
        sourceFile: 'BM-S SERIES SINGLE PHASE MOTOR TECHNICAL FEATURES.pdf',
      }
    });
  }
  totalInserted += bmsModels.length;
  console.log(`Inserted ${bmsModels.length} BM-S single-phase motors`);

  // ══════════════════════════════════════════════════════════════════════
  // Series: BM-B (BRAKE_MOTOR)
  // ══════════════════════════════════════════════════════════════════════
  let bmbSeries = await prisma.motorSeries.findFirst({ where: { name: 'BM-B' } });
  if (!bmbSeries) {
    bmbSeries = await prisma.motorSeries.create({
      data: { name: 'BM-B', motorType: 'BRAKE_MOTOR', description: 'Ambassu BM-B Series Brake Motor' }
    });
    console.log('Created BM-B series');
  } else {
    console.log('Found existing BM-B series: ' + bmbSeries.id);
  }

  const bmbModels = [
    // 4 Pole / 1500 RPM
    { model: 'BM-B 712-4', poleCount: 4, powerKw: 0.37, rpm: 1390, powerFactor: 0.74 },
    { model: 'BM-B 801-4', poleCount: 4, powerKw: 0.55, rpm: 1400, powerFactor: 0.74 },
    { model: 'BM-B 802-4', poleCount: 4, powerKw: 0.75, rpm: 1410, powerFactor: 0.75 },
    { model: 'BM-B 90S-4', poleCount: 4, powerKw: 1.1, rpm: 1420, powerFactor: 0.71 },
    { model: 'BM-B 90L-4', poleCount: 4, powerKw: 1.5, rpm: 1420, powerFactor: 0.71 },
    { model: 'BM-B 100L1-4', poleCount: 4, powerKw: 2.2, rpm: 1440, powerFactor: 0.77 },
    { model: 'BM-B 100L2-4', poleCount: 4, powerKw: 3, rpm: 1440, powerFactor: 0.78 },
    { model: 'BM-B 112M-4', poleCount: 4, powerKw: 4, rpm: 1440, powerFactor: 0.81 },
    { model: 'BM-B 132S-4', poleCount: 4, powerKw: 5.5, rpm: 1450, powerFactor: 0.82 },
  ];

  for (const m of bmbModels) {
    await prisma.motorModel.create({
      data: {
        seriesId: bmbSeries.id,
        model: m.model,
        poleCount: m.poleCount,
        powerKw: m.powerKw,
        powerHp: Math.round(m.powerKw * 1.34102 * 100) / 100,
        rpm: m.rpm,
        powerFactor: m.powerFactor,
        voltage: '415V',
        frequency: '50Hz',
        efficiencyClass: 'IE2',
        motorCategory: 'Brake Motor',
        sourceFile: 'BM-B SERIES BRAKE MOTOR TECHNICAL FEATURES.pdf',
      }
    });
  }
  totalInserted += bmbModels.length;
  console.log(`Inserted ${bmbModels.length} BM-B brake motors`);

  console.log(`\n=== TOTAL: ${totalInserted} motors inserted ===`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
