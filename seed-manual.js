const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const raw = `BM 711-2 0.37 2830 69.5 0.8 0.9 5.2
BM 712-2 0.55 2815 74.1 0.8 1.34 6.2
BM 713-2 0.75 2810 77.4 0.79 1.71 7.5
BM 801-2 0.75 2840 77.4 0.81 1.66 8.9
BM 802-2 1.1 2860 79.6 0.82 2.34 10.6
BM 803-2 1.5 2860 81.3 0.81 3.17 13
BM 90S-2 1.5 2860 81.3 0.83 3.09 13.2
BM 90L1-2 2.2 2870 83.2 0.83 4.43 16.1
BM 90L2-2 3 2880 84.6 0.83 5.94 20
BM 100L1-2 3 2900 84.6 0.86 5.74 22.7
BM 100L2-2 4 2890 85.8 0.88 7.37 26
BM 112M-2 4 2910 85.8 0.87 7.46 26.4
BM 112L-2 5.5 2920 87 0.88 9.99 32.1
BM 132S1-2 5.5 2920 87 0.88 9.99 42.3
BM 132S2-2 7.5 2910 88.1 0.89 13.3 46.2
BM 712-4 0.37 1390 72.7 0.74 1.01 6.1
BM 801-4 0.55 1400 77.1 0.74 1.45 8.3
BM 802-4 0.75 1410 79.6 0.75 1.75 11.1
BM 90S-4 1.1 1420 81.4 0.71 2.65 13.9
BM 90L-4 1.5 1420 82.8 0.71 3.55 16.9
BM 100L1-4 2.2 1440 84.3 0.77 4.72 22.4
BM 100L2-4 3 1440 85.5 0.78 6.26 26.4
BM 112M-4 4 1440 86.3 0.81 7.93 32.3
BM 132S-4 5.5 1450 87.7 0.82 10.6 43
BM 132M-4 7.5 1450 88.7 0.84 14 52.6`;

  const lines = raw.split('\n');
  let series = await prisma.motorSeries.findFirst({ where: { name: 'BM' } });
  if (!series) series = await prisma.motorSeries.create({ data: { name: 'BM', motorType: 'THREE_PHASE' } });

  for (const line of lines) {
    const parts = line.split(' ');
    await prisma.motorModel.create({
      data: {
        seriesId: series.id,
        model: parts[0] + ' ' + parts[1],
        powerKw: parseFloat(parts[2]),
        rpm: parseInt(parts[3]),
        efficiency: parseFloat(parts[4]),
        powerFactor: parseFloat(parts[5]),
        current: parseFloat(parts[6]),
        weight: parseFloat(parts[7]),
        sourceFile: 'BM SERIES 3PHASE MOTOR TECHNICAL FEATURES.pdf'
      }
    });
  }
  console.log('Seeded ' + lines.length + ' motors');
}
main();
