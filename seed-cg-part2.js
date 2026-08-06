const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SOURCE_FILE = 'Crompton Greaves (CG Power) Electric Motor Price List - January 2021.pdf';
const VOLTAGE = '415V';
const FREQUENCY = '50Hz';
const EFFICIENCY_CLASS = 'IE3';
const PAINT_SHADE = 'RAL5021 (Water Blue)';
const MOTOR_CATEGORY = 'TEFC SCR';
const SERIES_NAME = 'CG-IE3-CI';

const motors = [
  // 2 Pole / 3000 RPM - Page 15
  { poleCount: 2, rpm: 3000, powerKw: 0.55, powerHp: 0.75, frameSize: 'NG80', listPrice: 11300, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 0.75, powerHp: 1.00, frameSize: 'NG80', listPrice: 11675, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 1.10, powerHp: 1.50, frameSize: 'NG80', listPrice: 12725, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 1.50, powerHp: 2.00, frameSize: 'NG90S', listPrice: 14575, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 2.20, powerHp: 3.00, frameSize: 'NG90L', listPrice: 18725, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 3.70, powerHp: 5.00, frameSize: 'NG100L', listPrice: 24000, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 5.50, powerHp: 7.50, frameSize: 'NG132S', listPrice: 37900, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 7.50, powerHp: 10.00, frameSize: 'NG132S', listPrice: 39225, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND160M', listPrice: 66100, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 11, powerHp: 15, frameSize: 'ND160M', listPrice: 68525, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 15, powerHp: 20, frameSize: 'ND160M', listPrice: 80300, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 18.5, powerHp: 25, frameSize: 'ND160L', listPrice: 103150, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 22, powerHp: 30, frameSize: 'ND180M', listPrice: 114475, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 30, powerHp: 40, frameSize: 'ND200L', listPrice: 170175, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 37, powerHp: 50, frameSize: 'ND200L', listPrice: 206650, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 45, powerHp: 60, frameSize: 'ND225M', listPrice: 265950, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 55, powerHp: 75, frameSize: 'ND250MX', listPrice: 357975, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 75, powerHp: 100, frameSize: 'ND280S', listPrice: 447075, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 90, powerHp: 120, frameSize: 'ND280M', listPrice: 515725, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 110, powerHp: 150, frameSize: 'ND315S', listPrice: 651425, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 125, powerHp: 170, frameSize: 'ND315M', listPrice: 764325, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 132, powerHp: 180, frameSize: 'ND315M', listPrice: 800625, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 877000, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 923225, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 200, powerHp: 270, frameSize: 'ND315LX', listPrice: 1023875, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1083475, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1146875, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1214150, sourcePage: 15 },
  { poleCount: 2, rpm: 3000, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1243350, sourcePage: 15 },

  // 4 Pole / 1500 RPM - Page 15
  { poleCount: 4, rpm: 1500, powerKw: 0.55, powerHp: 0.75, frameSize: 'NG80', listPrice: 11700, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 0.75, powerHp: 1.00, frameSize: 'NG80', listPrice: 11875, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 1.10, powerHp: 1.50, frameSize: 'NG90S', listPrice: 14625, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 1.50, powerHp: 2.00, frameSize: 'NG90L', listPrice: 17800, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 2.20, powerHp: 3.00, frameSize: 'NG100L', listPrice: 21200, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 3.70, powerHp: 5.00, frameSize: 'NG112M', listPrice: 26850, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 5.50, powerHp: 7.50, frameSize: 'NG132S', listPrice: 37250, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 7.50, powerHp: 10.00, frameSize: 'NG132M', listPrice: 44025, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND160M', listPrice: 68675, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 11, powerHp: 15, frameSize: 'ND160M', listPrice: 71050, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 15, powerHp: 20, frameSize: 'ND160L', listPrice: 86625, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 18.5, powerHp: 25, frameSize: 'ND180M', listPrice: 110850, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 22, powerHp: 30, frameSize: 'ND180L', listPrice: 121400, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 30, powerHp: 40, frameSize: 'ND200L', listPrice: 167475, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 37, powerHp: 50, frameSize: 'ND225S', listPrice: 195825, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 45, powerHp: 60, frameSize: 'ND225M', listPrice: 237375, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 55, powerHp: 75, frameSize: 'ND250MX', listPrice: 326200, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 75, powerHp: 100, frameSize: 'ND280S', listPrice: 397000, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 90, powerHp: 120, frameSize: 'ND280M', listPrice: 462425, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 110, powerHp: 150, frameSize: 'ND315S', listPrice: 560075, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 125, powerHp: 170, frameSize: 'ND315M', listPrice: 638025, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 132, powerHp: 180, frameSize: 'ND315M', listPrice: 656275, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 830050, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 897225, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 200, powerHp: 270, frameSize: 'ND315LX', listPrice: 934725, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1153925, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1177000, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1246850, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1338325, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 355, powerHp: 473, frameSize: 'ND355LX', listPrice: 1625900, sourcePage: 15 },
  { poleCount: 4, rpm: 1500, powerKw: 375, powerHp: 500, frameSize: 'ND355LX', listPrice: 1857875, sourcePage: 15 },

  // 6 Pole / 1000 RPM - Page 16
  { poleCount: 6, rpm: 1000, powerKw: 0.37, powerHp: 0.50, frameSize: 'NG80', listPrice: 12700, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 0.55, powerHp: 0.75, frameSize: 'NG80', listPrice: 13050, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 0.75, powerHp: 1.00, frameSize: 'NG90S', listPrice: 14725, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 1.10, powerHp: 1.50, frameSize: 'NG90L', listPrice: 16100, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 1.50, powerHp: 2.00, frameSize: 'NG100L', listPrice: 24725, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 2.20, powerHp: 3.00, frameSize: 'NG112M', listPrice: 26100, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 3.70, powerHp: 5.00, frameSize: 'NG132S', listPrice: 38475, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 5.50, powerHp: 7.50, frameSize: 'NG132M', listPrice: 47275, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND160M', listPrice: 70500, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND160L', listPrice: 76825, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 11, powerHp: 15, frameSize: 'ND160L', listPrice: 86800, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 15, powerHp: 20, frameSize: 'ND180L', listPrice: 113350, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 18.5, powerHp: 25, frameSize: 'ND200L', listPrice: 161850, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 22, powerHp: 30, frameSize: 'ND200L', listPrice: 178025, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 30, powerHp: 40, frameSize: 'ND225M', listPrice: 249000, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 37, powerHp: 50, frameSize: 'ND250M', listPrice: 334875, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 45, powerHp: 60, frameSize: 'ND280S', listPrice: 401100, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 55, powerHp: 75, frameSize: 'ND280M', listPrice: 460600, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 75, powerHp: 100, frameSize: 'ND315S', listPrice: 549775, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 90, powerHp: 120, frameSize: 'ND315M', listPrice: 687900, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 110, powerHp: 150, frameSize: 'ND315M', listPrice: 767075, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 132, powerHp: 180, frameSize: 'ND315LX', listPrice: 836075, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 895450, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 932375, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 200, powerHp: 270, frameSize: 'ND355LX', listPrice: 1139025, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1195975, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1246925, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1309275, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1480100, sourcePage: 16 },
  { poleCount: 6, rpm: 1000, powerKw: 355, powerHp: 473, frameSize: 'ND355LX', listPrice: 1832275, sourcePage: 16 },

  // 8 Pole / 750 RPM - Page 16
  { poleCount: 8, rpm: 750, powerKw: 0.37, powerHp: 0.50, frameSize: 'ND90S', listPrice: 15500, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 0.55, powerHp: 0.75, frameSize: 'ND90L', listPrice: 16950, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 0.75, powerHp: 1.00, frameSize: 'ND100L', listPrice: 20825, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 1.10, powerHp: 1.50, frameSize: 'ND100L', listPrice: 25325, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 1.50, powerHp: 2.00, frameSize: 'ND112M', listPrice: 29350, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 2.20, powerHp: 3.00, frameSize: 'ND132S', listPrice: 38850, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 3.70, powerHp: 5.00, frameSize: 'ND160M', listPrice: 60475, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND160L', listPrice: 95800, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND180M', listPrice: 124575, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 11, powerHp: 15, frameSize: 'ND180L', listPrice: 131375, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 15, powerHp: 20, frameSize: 'ND200L', listPrice: 184950, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 18.5, powerHp: 25, frameSize: 'ND225S', listPrice: 237325, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 22, powerHp: 30, frameSize: 'ND225M', listPrice: 285300, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 30, powerHp: 40, frameSize: 'ND250M', listPrice: 385200, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 37, powerHp: 50, frameSize: 'ND280S', listPrice: 502350, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 45, powerHp: 60, frameSize: 'ND280M', listPrice: 539925, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 55, powerHp: 75, frameSize: 'ND315S', listPrice: 588850, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 75, powerHp: 100, frameSize: 'ND315M', listPrice: 731160, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 90, powerHp: 120, frameSize: 'ND315L', listPrice: 990050, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 110, powerHp: 150, frameSize: 'ND315LX', listPrice: 1048125, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 132, powerHp: 180, frameSize: 'ND315LX', listPrice: 1151550, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 1214325, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 180, powerHp: 240, frameSize: 'ND355LX', listPrice: 1410875, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 200, powerHp: 270, frameSize: 'ND355LX', listPrice: 1447525, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1550675, sourcePage: 16 },
  { poleCount: 8, rpm: 750, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 2203200, sourcePage: 16 },
];

async function main() {
  console.log('Waiting 10 seconds for Part 1 to create the series...');
  await new Promise(r => setTimeout(r, 10000));

  console.log(`Looking up series: ${SERIES_NAME}`);
  const series = await prisma.motorSeries.findUnique({
    where: { name: SERIES_NAME },
  });

  if (!series) {
    throw new Error(`Series '${SERIES_NAME}' not found. Make sure Part 1 has run first.`);
  }

  console.log(`Found series: ${series.name} (id: ${series.id})`);
  console.log(`Total motors to insert: ${motors.length}`);

  let insertedCount = 0;

  for (const motor of motors) {
    const modelName = `CG-IE3-CI-${motor.powerKw}kW-${motor.poleCount}P`;

    await prisma.motorModel.create({
      data: {
        seriesId: series.id,
        model: modelName,
        poleCount: motor.poleCount,
        powerKw: motor.powerKw,
        powerHp: motor.powerHp,
        rpm: motor.rpm,
        frameSize: motor.frameSize,
        voltage: VOLTAGE,
        frequency: FREQUENCY,
        efficiencyClass: EFFICIENCY_CLASS,
        paintShade: PAINT_SHADE,
        motorCategory: MOTOR_CATEGORY,
        listPrice: motor.listPrice,
        sourceFile: SOURCE_FILE,
        sourcePage: motor.sourcePage,
      },
    });

    insertedCount++;
  }

  console.log(`\nSuccessfully inserted ${insertedCount} CG-IE3-CI motor models.`);
  console.log(`  - 2 Pole (3000 RPM): 29 models`);
  console.log(`  - 4 Pole (1500 RPM): 31 models`);
  console.log(`  - 6 Pole (1000 RPM): 30 models`);
  console.log(`  - 8 Pole (750 RPM):  26 models`);
}

main()
  .catch((e) => {
    console.error('Error seeding CG-IE3-CI data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
