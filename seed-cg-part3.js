const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SOURCE_FILE = 'Crompton Greaves (CG Power) Electric Motor Price List - January 2021.pdf';
const VOLTAGE = '415V';
const FREQUENCY = '50Hz';

// ─── Series 1: CG-IE3-AL ── IE3 Aluminium Series ── Pages 16-17 ────────────
const CG_IE3_AL = {
  seriesName: 'CG-IE3-AL',
  efficiencyClass: 'IE3',
  paintShade: 'RAL5021 (Water Blue)',
  motorCategory: 'TEFC Aluminium',
  motors: [
    // 2 Pole / 3000 RPM - Page 16
    { poleCount: 2, rpm: 3000, powerKw: 0.37, powerHp: 0.50, frameSize: 'GD71', listPrice: 8275, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 0.55, powerHp: 0.75, frameSize: 'GD71', listPrice: 10750, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 0.75, powerHp: 1.00, frameSize: 'GD80', listPrice: 11100, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 1.10, powerHp: 1.50, frameSize: 'GD80', listPrice: 12125, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 1.50, powerHp: 2.00, frameSize: 'GD90S', listPrice: 13875, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 2.20, powerHp: 3.00, frameSize: 'GD90L', listPrice: 17825, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 3.00, powerHp: 4.00, frameSize: 'GD100L', listPrice: 21050, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 3.70, powerHp: 5.00, frameSize: 'GD100L', listPrice: 22850, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 4.00, powerHp: 5.50, frameSize: 'GD112M', listPrice: 28275, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 5.50, powerHp: 7.50, frameSize: 'GD132S', listPrice: 36100, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 7.50, powerHp: 10.00, frameSize: 'GD132S', listPrice: 37350, sourcePage: 16 },
    { poleCount: 2, rpm: 3000, powerKw: 9.30, powerHp: 12.50, frameSize: 'GD132M', listPrice: 56375, sourcePage: 16 },

    // 4 Pole / 1500 RPM - Page 16
    { poleCount: 4, rpm: 1500, powerKw: 0.37, powerHp: 0.50, frameSize: 'GD71', listPrice: 8500, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 0.55, powerHp: 0.75, frameSize: 'GD80', listPrice: 11150, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 0.75, powerHp: 1.00, frameSize: 'GD80', listPrice: 11300, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 1.10, powerHp: 1.50, frameSize: 'GD90S', listPrice: 13925, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 1.50, powerHp: 2.00, frameSize: 'GD90L', listPrice: 16950, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 2.20, powerHp: 3.00, frameSize: 'GD100L', listPrice: 20175, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 3.00, powerHp: 4.00, frameSize: 'GD112M', listPrice: 23150, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 3.70, powerHp: 5.00, frameSize: 'GD112M', listPrice: 25575, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 5.50, powerHp: 7.50, frameSize: 'GD132S', listPrice: 35475, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 7.50, powerHp: 10.00, frameSize: 'GD132M', listPrice: 41925, sourcePage: 16 },
    { poleCount: 4, rpm: 1500, powerKw: 9.30, powerHp: 12.50, frameSize: 'GD132M', listPrice: 58250, sourcePage: 16 },

    // 6 Pole / 1000 RPM - Page 17
    { poleCount: 6, rpm: 1000, powerKw: 0.37, powerHp: 0.50, frameSize: 'GD80', listPrice: 12100, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 0.55, powerHp: 0.75, frameSize: 'GD80', listPrice: 12400, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 0.75, powerHp: 1.00, frameSize: 'GD90S', listPrice: 13975, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 1.10, powerHp: 1.50, frameSize: 'GD90L', listPrice: 15325, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 1.50, powerHp: 2.00, frameSize: 'GD100L', listPrice: 23550, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 2.20, powerHp: 3.00, frameSize: 'GD112M', listPrice: 24875, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 3.70, powerHp: 5.00, frameSize: 'GD132S', listPrice: 36625, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 5.50, powerHp: 7.50, frameSize: 'GD132S', listPrice: 36625, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 7.50, powerHp: 10.00, frameSize: 'GD132S', listPrice: 39300, sourcePage: 17 },
    { poleCount: 6, rpm: 1000, powerKw: 9.30, powerHp: 12.50, frameSize: 'GD132M', listPrice: 45025, sourcePage: 17 },
  ],
};

// ─── Series 2: CG-IE2-CI ── IE2 Cast Iron ── Pages 17-18 ───────────────────
const CG_IE2_CI = {
  seriesName: 'CG-IE2-CI',
  efficiencyClass: 'IE2',
  paintShade: 'RAL7034 (Yellow Grey)',
  motorCategory: 'TEFC Cast Iron',
  motors: [
    // 2 Pole / 3000 RPM - Page 17
    { poleCount: 2, rpm: 3000, powerKw: 0.75, powerHp: 1.00, frameSize: 'ND80', listPrice: 10175, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 1.10, powerHp: 1.50, frameSize: 'ND80', listPrice: 11050, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 1.50, powerHp: 2.00, frameSize: 'ND90S', listPrice: 12700, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 2.20, powerHp: 3.00, frameSize: 'ND90L', listPrice: 16300, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 3.70, powerHp: 5.00, frameSize: 'ND100L', listPrice: 20225, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 5.50, powerHp: 7.50, frameSize: 'ND132S', listPrice: 34450, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND132S', listPrice: 37425, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND132M', listPrice: 54500, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND160M', listPrice: 63025, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 11, powerHp: 15, frameSize: 'ND160M', listPrice: 66525, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 15, powerHp: 20, frameSize: 'ND160M', listPrice: 71500, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 18.5, powerHp: 25, frameSize: 'ND160L', listPrice: 91875, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 22, powerHp: 30, frameSize: 'ND180M', listPrice: 103200, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 30, powerHp: 40, frameSize: 'ND200L', listPrice: 151525, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 37, powerHp: 50, frameSize: 'ND200L', listPrice: 183975, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 45, powerHp: 60, frameSize: 'ND225M', listPrice: 236750, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 55, powerHp: 75, frameSize: 'ND250MX', listPrice: 318725, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 75, powerHp: 100, frameSize: 'ND280S', listPrice: 398025, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 90, powerHp: 120, frameSize: 'ND280M', listPrice: 459150, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 110, powerHp: 150, frameSize: 'ND315S', listPrice: 593400, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 125, powerHp: 170, frameSize: 'ND315M', listPrice: 696300, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 132, powerHp: 180, frameSize: 'ND315M', listPrice: 729325, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 798900, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 841050, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 200, powerHp: 270, frameSize: 'ND315LX', listPrice: 932725, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1050250, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1075675, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1106075, sourcePage: 17 },
    { poleCount: 2, rpm: 3000, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1132650, sourcePage: 17 },

    // 4 Pole / 1500 RPM - Page 17
    { poleCount: 4, rpm: 1500, powerKw: 0.75, powerHp: 1.00, frameSize: 'ND80', listPrice: 10325, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 1.10, powerHp: 1.50, frameSize: 'ND90S', listPrice: 12750, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 1.50, powerHp: 2.00, frameSize: 'ND90L', listPrice: 15475, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 2.20, powerHp: 3.00, frameSize: 'ND100L', listPrice: 18425, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 3.70, powerHp: 5.00, frameSize: 'ND112M', listPrice: 23350, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 5.50, powerHp: 7.50, frameSize: 'ND132S', listPrice: 32425, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND132M', listPrice: 38300, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 9.30, powerHp: 12.50, frameSize: 'NG132M', listPrice: 50650, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 11, powerHp: 15, frameSize: 'ND160M', listPrice: 61900, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 15, powerHp: 20, frameSize: 'ND160L', listPrice: 77125, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 18.5, powerHp: 25, frameSize: 'ND180M', listPrice: 98675, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 22, powerHp: 30, frameSize: 'ND180L', listPrice: 108075, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 30, powerHp: 40, frameSize: 'ND200L', listPrice: 149125, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 37, powerHp: 50, frameSize: 'ND225S', listPrice: 174350, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 45, powerHp: 60, frameSize: 'ND225M', listPrice: 211325, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 55, powerHp: 75, frameSize: 'ND250MX', listPrice: 290400, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 75, powerHp: 100, frameSize: 'ND280S', listPrice: 353450, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 90, powerHp: 120, frameSize: 'ND280M', listPrice: 411675, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 110, powerHp: 150, frameSize: 'ND315S', listPrice: 510200, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 125, powerHp: 170, frameSize: 'ND315M', listPrice: 581200, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 132, powerHp: 180, frameSize: 'ND315M', listPrice: 597850, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 701425, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 746025, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 200, powerHp: 270, frameSize: 'ND315LX', listPrice: 851475, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 979300, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1039075, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1135850, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1219175, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 355, powerHp: 473, frameSize: 'ND355LX', listPrice: 1481150, sourcePage: 17 },
    { poleCount: 4, rpm: 1500, powerKw: 375, powerHp: 500, frameSize: 'ND355LX', listPrice: 1692475, sourcePage: 17 },

    // 6 Pole / 1000 RPM - Page 18
    { poleCount: 6, rpm: 1000, powerKw: 0.37, powerHp: 0.50, frameSize: 'ND80', listPrice: 11050, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 0.55, powerHp: 0.75, frameSize: 'ND80', listPrice: 11350, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 0.75, powerHp: 1.00, frameSize: 'ND90S', listPrice: 12775, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 1.10, powerHp: 1.50, frameSize: 'ND90L', listPrice: 14025, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 1.50, powerHp: 2.00, frameSize: 'ND100L', listPrice: 20175, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 2.20, powerHp: 3.00, frameSize: 'ND112M', listPrice: 21475, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 3.70, powerHp: 5.00, frameSize: 'ND132S', listPrice: 33450, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 5.50, powerHp: 7.50, frameSize: 'ND132M', listPrice: 41125, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND160M', listPrice: 62775, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND160L', listPrice: 68400, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 11, powerHp: 15, frameSize: 'ND160L', listPrice: 77250, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 15, powerHp: 20, frameSize: 'ND180L', listPrice: 100900, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 18.5, powerHp: 25, frameSize: 'ND200L', listPrice: 144050, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 22, powerHp: 30, frameSize: 'ND200L', listPrice: 155125, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 30, powerHp: 40, frameSize: 'ND225M', listPrice: 221700, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 37, powerHp: 50, frameSize: 'ND250M', listPrice: 298100, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 45, powerHp: 60, frameSize: 'ND280S', listPrice: 357075, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 55, powerHp: 75, frameSize: 'ND280M', listPrice: 410075, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 75, powerHp: 100, frameSize: 'ND315S', listPrice: 500825, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 90, powerHp: 120, frameSize: 'ND315M', listPrice: 626650, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 110, powerHp: 150, frameSize: 'ND315M', listPrice: 698750, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 132, powerHp: 180, frameSize: 'ND315LX', listPrice: 761650, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 815725, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 180, powerHp: 240, frameSize: 'ND315LX', listPrice: 849375, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 200, powerHp: 270, frameSize: 'ND355LX', listPrice: 983600, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1007275, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1037525, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 275, powerHp: 370, frameSize: 'ND355LX', listPrice: 1109325, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 315, powerHp: 425, frameSize: 'ND355LX', listPrice: 1348325, sourcePage: 18 },
    { poleCount: 6, rpm: 1000, powerKw: 355, powerHp: 473, frameSize: 'ND355LX', listPrice: 1669100, sourcePage: 18 },

    // 8 Pole / 750 RPM - Page 18
    { poleCount: 8, rpm: 750, powerKw: 0.37, powerHp: 0.50, frameSize: 'ND90S', listPrice: 13450, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 0.55, powerHp: 0.75, frameSize: 'ND90L', listPrice: 14725, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 0.75, powerHp: 1.00, frameSize: 'ND100L', listPrice: 18100, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 1.10, powerHp: 1.50, frameSize: 'ND100L', listPrice: 22025, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 1.50, powerHp: 2.00, frameSize: 'ND112M', listPrice: 25525, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 2.20, powerHp: 3.00, frameSize: 'ND132S', listPrice: 33775, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 3.70, powerHp: 5.00, frameSize: 'ND160M', listPrice: 52575, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 5.50, powerHp: 7.50, frameSize: 'ND160M', listPrice: 65700, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 7.50, powerHp: 10.00, frameSize: 'ND160L', listPrice: 83300, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 9.30, powerHp: 12.50, frameSize: 'ND180M', listPrice: 108325, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 11, powerHp: 15, frameSize: 'ND180L', listPrice: 114225, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 15, powerHp: 20, frameSize: 'ND200L', listPrice: 160800, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 18.5, powerHp: 25, frameSize: 'ND225S', listPrice: 206350, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 22, powerHp: 30, frameSize: 'ND225M', listPrice: 248100, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 30, powerHp: 40, frameSize: 'ND250M', listPrice: 334950, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 37, powerHp: 50, frameSize: 'ND280S', listPrice: 436800, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 45, powerHp: 60, frameSize: 'ND280M', listPrice: 469500, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 55, powerHp: 75, frameSize: 'ND315S', listPrice: 512010, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 75, powerHp: 100, frameSize: 'ND315M', listPrice: 635760, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 90, powerHp: 120, frameSize: 'ND315L', listPrice: 860925, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 110, powerHp: 150, frameSize: 'ND315LX', listPrice: 911400, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 132, powerHp: 180, frameSize: 'ND315LX', listPrice: 1001350, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 160, powerHp: 215, frameSize: 'ND315LX', listPrice: 1055925, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 180, powerHp: 240, frameSize: 'ND355LX', listPrice: 1226825, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 200, powerHp: 270, frameSize: 'ND355LX', listPrice: 1258700, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 225, powerHp: 300, frameSize: 'ND355LX', listPrice: 1348400, sourcePage: 18 },
    { poleCount: 8, rpm: 750, powerKw: 250, powerHp: 335, frameSize: 'ND355LX', listPrice: 1915825, sourcePage: 18 },
  ],
};

const ALL_SERIES = [CG_IE3_AL, CG_IE2_CI];

async function main() {
  let totalInserted = 0;

  for (const seriesData of ALL_SERIES) {
    console.log(`\nLooking up series: ${seriesData.seriesName}`);
    const series = await prisma.motorSeries.findUnique({
      where: { name: seriesData.seriesName },
    });

    if (!series) {
      throw new Error(`Series '${seriesData.seriesName}' not found! It should already exist in the database.`);
    }

    console.log(`Found series: ${series.name} (id: ${series.id})`);
    console.log(`Motors to insert for this series: ${seriesData.motors.length}`);

    let seriesCount = 0;
    // Track duplicate kW+pole combos by appending frame size
    const seen = {};

    for (const motor of seriesData.motors) {
      const key = `${motor.powerKw}-${motor.poleCount}P`;
      let modelName;
      if (seen[key]) {
        // Duplicate kW+pole combo (e.g. 9.3kW 2P in two frames) - append frame
        modelName = `${seriesData.seriesName}-${motor.powerKw}kW-${motor.poleCount}P-${motor.frameSize}`;
      } else {
        modelName = `${seriesData.seriesName}-${motor.powerKw}kW-${motor.poleCount}P`;
      }
      seen[key] = true;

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
          efficiencyClass: seriesData.efficiencyClass,
          paintShade: seriesData.paintShade,
          motorCategory: seriesData.motorCategory,
          listPrice: motor.listPrice,
          sourceFile: SOURCE_FILE,
          sourcePage: motor.sourcePage,
        },
      });

      seriesCount++;
    }

    console.log(`Inserted ${seriesCount} models for ${seriesData.seriesName}`);
    totalInserted += seriesCount;
  }

  console.log(`\n========================================`);
  console.log(`Total motors inserted: ${totalInserted}`);
  console.log(`========================================`);
}

main()
  .catch((e) => {
    console.error('Error seeding CG Part 3 data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
