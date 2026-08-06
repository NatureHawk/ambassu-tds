const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sourceFile = 'Crompton Greaves (CG Power) Electric Motor Price List - January 2021.pdf';
  const paintShade = 'RAL1036 (Pearl Gold)';

  // ─── Create Motor Series ─────────────────────────────────────────────────────
  const seriesDefs = [
    { name: 'CG-IE4', motorType: 'THREE_PHASE', description: 'CG Power Super Premium Efficiency IE4' },
    { name: 'CG-IE3-CI', motorType: 'THREE_PHASE', description: 'CG Power Premium Efficiency IE3 Cast Iron' },
    { name: 'CG-IE3-AL', motorType: 'THREE_PHASE', description: 'CG Power Premium Efficiency IE3 Aluminium' },
    { name: 'CG-IE2-CI', motorType: 'THREE_PHASE', description: 'CG Power High Efficiency IE2 Cast Iron' },
    { name: 'CG-IE2-AL', motorType: 'THREE_PHASE', description: 'CG Power High Efficiency IE2 Aluminium' },
  ];

  const seriesMap = {};
  for (const s of seriesDefs) {
    const created = await prisma.motorSeries.upsert({
      where: { name: s.name },
      update: { motorType: s.motorType, description: s.description },
      create: { name: s.name, motorType: s.motorType, description: s.description },
    });
    seriesMap[s.name] = created.id;
    console.log(`Series: ${s.name} -> ${created.id}`);
  }

  // ─── CG-IE4 Motor Data ───────────────────────────────────────────────────────
  const ie4Id = seriesMap['CG-IE4'];

  // 2 Pole / 3000 RPM
  const ie4_2pole = [
    { kw: 0.55, hp: 0.75, frame: 'PC80', price: 14675 },
    { kw: 0.75, hp: 1.00, frame: 'PC80', price: 15175 },
    { kw: 1.10, hp: 1.50, frame: 'PC80', price: 16550 },
    { kw: 1.50, hp: 2.00, frame: 'PC90S', price: 18975 },
    { kw: 2.20, hp: 3.00, frame: 'PC90L', price: 24350 },
    { kw: 3.70, hp: 5.00, frame: 'PC100L', price: 31175 },
    { kw: 5.50, hp: 7.50, frame: 'PC132S', price: 49275 },
    { kw: 7.50, hp: 10.00, frame: 'PC132S', price: 51025 },
    { kw: 9.30, hp: 12.50, frame: 'PC160M', price: 85950 },
    { kw: 11, hp: 15, frame: 'PC160M', price: 89100 },
    { kw: 15, hp: 20, frame: 'PC160M', price: 104375 },
    { kw: 18.5, hp: 25, frame: 'PC160L', price: 134125 },
    { kw: 22, hp: 30, frame: 'PC180M', price: 148825 },
    { kw: 30, hp: 40, frame: 'PC200L', price: 221250 },
    { kw: 37, hp: 50, frame: 'PC200L', price: 268650 },
    { kw: 45, hp: 60, frame: 'PC225M', price: 345725 },
    { kw: 55, hp: 75, frame: 'PC250M', price: 465375 },
    { kw: 75, hp: 100, frame: 'PC280S', price: 558850 },
    { kw: 90, hp: 120, frame: 'PC280M', price: 644625 },
    { kw: 110, hp: 150, frame: 'PC315S', price: 814275 },
    { kw: 132, hp: 180, frame: 'PC315M', price: 1000750 },
    { kw: 160, hp: 215, frame: 'PC315L', price: 1096250 },
    { kw: 180, hp: 240, frame: 'PC315L', price: 1154025 },
    { kw: 200, hp: 270, frame: 'PC315L', price: 1279850 },
    { kw: 225, hp: 300, frame: 'PC355L', price: 1354350 },
    { kw: 250, hp: 335, frame: 'PC355L', price: 1433575 },
    { kw: 275, hp: 370, frame: 'PC355L', price: 1517700 },
    { kw: 315, hp: 425, frame: 'PC355L', price: 1554200 },
  ];

  // 4 Pole / 1500 RPM
  const ie4_4pole = [
    { kw: 0.55, hp: 0.75, frame: 'PC80', price: 15600 },
    { kw: 0.75, hp: 1.00, frame: 'PC80', price: 15800 },
    { kw: 1.10, hp: 1.50, frame: 'PC90S', price: 19500 },
    { kw: 1.50, hp: 2.00, frame: 'PC90L', price: 23700 },
    { kw: 2.20, hp: 3.00, frame: 'PC100L', price: 28200 },
    { kw: 3.70, hp: 5.00, frame: 'PC112M', price: 35750 },
    { kw: 5.50, hp: 7.50, frame: 'PC132S', price: 49600 },
    { kw: 7.50, hp: 10.00, frame: 'PC132M', price: 58625 },
    { kw: 9.30, hp: 12.50, frame: 'PC160M', price: 91425 },
    { kw: 11, hp: 15, frame: 'PC160M', price: 94575 },
    { kw: 15, hp: 20, frame: 'PC160L', price: 115300 },
    { kw: 18.5, hp: 25, frame: 'PC180M', price: 147525 },
    { kw: 22, hp: 30, frame: 'PC180L', price: 161575 },
    { kw: 30, hp: 40, frame: 'PC200L', price: 222925 },
    { kw: 37, hp: 50, frame: 'PC225S', price: 260650 },
    { kw: 45, hp: 60, frame: 'PC225M', price: 315950 },
    { kw: 55, hp: 75, frame: 'PC250M', price: 434175 },
    { kw: 75, hp: 100, frame: 'PC280S', price: 508050 },
    { kw: 90, hp: 120, frame: 'PC280M', price: 591775 },
    { kw: 110, hp: 150, frame: 'PC315S', price: 716775 },
    { kw: 132, hp: 180, frame: 'PC315M', price: 839875 },
    { kw: 160, hp: 215, frame: 'PC315L', price: 1062275 },
    { kw: 180, hp: 240, frame: 'PC315L', price: 1148250 },
    { kw: 200, hp: 270, frame: 'PC315L', price: 1196225 },
    { kw: 225, hp: 300, frame: 'PC355L', price: 1476750 },
    { kw: 250, hp: 335, frame: 'PC355L', price: 1506275 },
    { kw: 275, hp: 370, frame: 'PC355L', price: 1595650 },
    { kw: 315, hp: 425, frame: 'PC355L', price: 1712725 },
  ];

  // 6 Pole / 1000 RPM
  const ie4_6pole = [
    { kw: 0.37, hp: 0.50, frame: 'PC80', price: 16525 },
    { kw: 0.55, hp: 0.75, frame: 'PC80', price: 17000 },
    { kw: 0.75, hp: 1.00, frame: 'PC90S', price: 19125 },
    { kw: 1.10, hp: 1.50, frame: 'PC90L', price: 20975 },
    { kw: 1.50, hp: 2.00, frame: 'PC100L', price: 32150 },
    { kw: 2.20, hp: 3.00, frame: 'PC112M', price: 33950 },
    { kw: 3.70, hp: 5.00, frame: 'PC132S', price: 50025 },
    { kw: 5.50, hp: 7.50, frame: 'PC132M', price: 61475 },
    { kw: 7.50, hp: 10.00, frame: 'PC160M', price: 91650 },
    { kw: 9.30, hp: 12.50, frame: 'PC160L', price: 99875 },
    { kw: 11, hp: 15, frame: 'PC160L', price: 112800 },
    { kw: 15, hp: 20, frame: 'PC180L', price: 147350 },
    { kw: 18.5, hp: 25, frame: 'PC200L', price: 210425 },
    { kw: 22, hp: 30, frame: 'PC200L', price: 231425 },
    { kw: 30, hp: 40, frame: 'PC225M', price: 323725 },
    { kw: 37, hp: 50, frame: 'PC250M', price: 435325 },
    { kw: 45, hp: 60, frame: 'PC280S', price: 521425 },
    { kw: 55, hp: 75, frame: 'PC280M', price: 598775 },
    { kw: 75, hp: 100, frame: 'PC315S', price: 687175 },
    { kw: 90, hp: 120, frame: 'PC315M', price: 859875 },
    { kw: 110, hp: 150, frame: 'PC315M', price: 958825 },
    { kw: 132, hp: 180, frame: 'PC315L', price: 1119325 },
    { kw: 160, hp: 215, frame: 'PC315L', price: 1165475 },
    { kw: 180, hp: 240, frame: 'PC355L', price: 1423800 },
    { kw: 200, hp: 270, frame: 'PC355L', price: 1494950 },
    { kw: 225, hp: 300, frame: 'PC355L', price: 1558675 },
    { kw: 250, hp: 335, frame: 'PC355L', price: 1636625 },
    { kw: 275, hp: 370, frame: 'PC355L', price: 1850125 },
    { kw: 315, hp: 425, frame: 'PC355L', price: 2290325 },
  ];

  // ─── Helper to build MotorModel records ───────────────────────────────────────
  function buildRecords(seriesId, motors, poleCount, rpm, efficiencyClass, category) {
    return motors.map(m => ({
      seriesId,
      model: m.frame,
      poleCount,
      powerKw: m.kw,
      powerHp: m.hp,
      rpm,
      frameSize: m.frame,
      listPrice: m.price,
      efficiencyClass,
      motorCategory: category,
      voltage: '415V',
      frequency: '50Hz',
      sourceFile,
      paintShade,
    }));
  }

  // ─── Build all records ────────────────────────────────────────────────────────
  const allRecords = [
    ...buildRecords(ie4Id, ie4_2pole, 2, 3000, 'IE4', 'Super Premium Efficiency'),
    ...buildRecords(ie4Id, ie4_4pole, 4, 1500, 'IE4', 'Super Premium Efficiency'),
    ...buildRecords(ie4Id, ie4_6pole, 6, 1000, 'IE4', 'Super Premium Efficiency'),
  ];

  console.log(`\nInserting ${allRecords.length} motor models...`);

  // Insert all records using createMany
  const result = await prisma.motorModel.createMany({
    data: allRecords,
    skipDuplicates: true,
  });

  console.log(`\n✅ Successfully inserted ${result.count} CG-IE4 motor models.`);
  console.log(`   Series created: 5 (CG-IE4, CG-IE3-CI, CG-IE3-AL, CG-IE2-CI, CG-IE2-AL)`);
  console.log(`   2-Pole motors: ${ie4_2pole.length}`);
  console.log(`   4-Pole motors: ${ie4_4pole.length}`);
  console.log(`   6-Pole motors: ${ie4_6pole.length}`);
  console.log(`   Total motors inserted: ${result.count}`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
