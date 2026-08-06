import { PDFDocument, StandardFonts, rgb, PageSizes } from 'pdf-lib';
import { readFile } from 'fs/promises';

interface DrawingPdfInput {
  templateFilePath: string;
  frameSize: string;
  dimensions: Record<string, number>;
  motorTypeLabel: string;
  customerName?: string;
  projectName?: string;
  enquiryReference?: string;
}

/**
 * Generates a Drawing PDF by:
 * 1. Copying the template PDF page(s) as-is (Page 1+)
 * 2. Appending a dimension table page (last page)
 *
 * Uses pdf-lib for PDF manipulation — no CAD generation.
 */
export async function generateDrawingPdf(input: DrawingPdfInput): Promise<Uint8Array> {
  const {
    templateFilePath,
    frameSize,
    dimensions,
    motorTypeLabel,
    customerName,
    projectName,
    enquiryReference,
  } = input;

  // Create output PDF
  const outputPdf = await PDFDocument.create();

  // ── Page 1+: Copy template PDF pages as-is ──────────────────────────────
  try {
    const templateBytes = await readFile(templateFilePath);
    const templatePdf = await PDFDocument.load(templateBytes);
    const templatePages = await outputPdf.copyPages(
      templatePdf,
      templatePdf.getPageIndices()
    );

    for (const page of templatePages) {
      outputPdf.addPage(page);
    }
  } catch (err) {
    // If template can't be loaded, add an error placeholder page
    const errorPage = outputPdf.addPage(PageSizes.A4);
    const font = await outputPdf.embedFont(StandardFonts.HelveticaBold);
    errorPage.drawText('Drawing Template Not Available', {
      x: 50,
      y: errorPage.getHeight() - 100,
      size: 18,
      font,
      color: rgb(0.8, 0.1, 0.1),
    });
    errorPage.drawText(`Template file could not be loaded: ${templateFilePath}`, {
      x: 50,
      y: errorPage.getHeight() - 130,
      size: 10,
      font: await outputPdf.embedFont(StandardFonts.Helvetica),
      color: rgb(0.4, 0.4, 0.4),
    });
  }

  // ── Last Page: Dimension Table ──────────────────────────────────────────
  const dimPage = outputPdf.addPage(PageSizes.A4);
  const [pageWidth, pageHeight] = [dimPage.getWidth(), dimPage.getHeight()];

  const fontBold = await outputPdf.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await outputPdf.embedFont(StandardFonts.Helvetica);

  // Colors
  const navy = rgb(0.04, 0.086, 0.157); // #0a1628
  const cyan = rgb(0, 0.898, 1); // #00e5ff
  const white = rgb(1, 1, 1);
  const gray400 = rgb(0.58, 0.64, 0.72);
  const gray200 = rgb(0.886, 0.91, 0.941);
  const gray100 = rgb(0.945, 0.961, 0.976);

  let y = pageHeight - 40;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  // ── Header Bar ──────────────────────────────────────────────────────────
  const headerHeight = 50;
  dimPage.drawRectangle({
    x: 0,
    y: y - headerHeight + 20,
    width: pageWidth,
    height: headerHeight,
    color: navy,
  });

  dimPage.drawText('AMBASSU', {
    x: margin,
    y: y - 5,
    size: 18,
    font: fontBold,
    color: white,
  });

  dimPage.drawText('MOTOR DRAWING DIMENSIONS', {
    x: pageWidth - margin - fontBold.widthOfTextAtSize('MOTOR DRAWING DIMENSIONS', 12),
    y: y - 2,
    size: 12,
    font: fontBold,
    color: cyan,
  });

  dimPage.drawText('Engineering Excellence', {
    x: margin,
    y: y - 20,
    size: 7,
    font: fontRegular,
    color: gray400,
  });

  y -= headerHeight + 15;

  // ── Cyan accent line ────────────────────────────────────────────────────
  dimPage.drawRectangle({
    x: margin,
    y: y,
    width: contentWidth,
    height: 3,
    color: cyan,
  });
  y -= 20;

  // ── Info Section ────────────────────────────────────────────────────────
  const infoItems: [string, string][] = [
    ['Motor Type', motorTypeLabel],
    ['Frame Size', frameSize],
  ];
  if (customerName) infoItems.push(['Customer', customerName]);
  if (projectName) infoItems.push(['Project', projectName]);
  if (enquiryReference) infoItems.push(['Reference', enquiryReference]);
  infoItems.push(['Date', new Date().toLocaleDateString('en-GB').replace(/\//g, '-')]);

  for (const [label, value] of infoItems) {
    dimPage.drawText(`${label}:`, {
      x: margin,
      y,
      size: 9,
      font: fontBold,
      color: gray400,
    });
    dimPage.drawText(value, {
      x: margin + 90,
      y,
      size: 9,
      font: fontRegular,
      color: navy,
    });
    y -= 16;
  }

  y -= 10;

  // ── Section Title ───────────────────────────────────────────────────────
  const sectionTitleHeight = 22;
  dimPage.drawRectangle({
    x: margin,
    y: y - sectionTitleHeight + 15,
    width: contentWidth,
    height: sectionTitleHeight,
    color: navy,
  });

  dimPage.drawText(`DIMENSION TABLE — FRAME ${frameSize}`, {
    x: margin + 10,
    y: y,
    size: 10,
    font: fontBold,
    color: white,
  });

  y -= sectionTitleHeight + 5;

  // ── Dimension Table ─────────────────────────────────────────────────────
  const dimEntries = Object.entries(dimensions).sort(([a], [b]) => {
    // Sort: single letters first (A-Z), then multi-letter (AA, AB, etc.)
    if (a.length !== b.length) return a.length - b.length;
    return a.localeCompare(b);
  });

  const rowHeight = 24;
  const colLabelWidth = contentWidth * 0.35;
  const colValueWidth = contentWidth * 0.65;

  // Table header
  dimPage.drawRectangle({
    x: margin,
    y: y - rowHeight + 15,
    width: contentWidth,
    height: rowHeight,
    color: navy,
  });

  dimPage.drawText('DIMENSION', {
    x: margin + 10,
    y: y,
    size: 8,
    font: fontBold,
    color: white,
  });

  dimPage.drawText('VALUE (mm)', {
    x: margin + colLabelWidth + 10,
    y: y,
    size: 8,
    font: fontBold,
    color: white,
  });

  y -= rowHeight;

  // Table rows
  for (let i = 0; i < dimEntries.length; i++) {
    const [key, value] = dimEntries[i];
    const isAlt = i % 2 === 0;

    // Row background
    if (isAlt) {
      dimPage.drawRectangle({
        x: margin,
        y: y - rowHeight + 15,
        width: contentWidth,
        height: rowHeight,
        color: gray100,
      });
    }

    // Row border
    dimPage.drawLine({
      start: { x: margin, y: y - rowHeight + 15 },
      end: { x: margin + contentWidth, y: y - rowHeight + 15 },
      thickness: 0.5,
      color: gray200,
    });

    // Column separator
    dimPage.drawLine({
      start: { x: margin + colLabelWidth, y: y + 15 },
      end: { x: margin + colLabelWidth, y: y - rowHeight + 15 },
      thickness: 0.5,
      color: gray200,
    });

    // Dimension label with cyan accent
    dimPage.drawRectangle({
      x: margin,
      y: y - rowHeight + 15,
      width: 3,
      height: rowHeight,
      color: cyan,
    });

    dimPage.drawText(key, {
      x: margin + 12,
      y: y,
      size: 10,
      font: fontBold,
      color: navy,
    });

    // Dimension value
    dimPage.drawText(String(value), {
      x: margin + colLabelWidth + 10,
      y: y,
      size: 10,
      font: fontRegular,
      color: navy,
    });

    y -= rowHeight;

    // Check if we need a new page
    if (y < 60 && i < dimEntries.length - 1) {
      // Add continuation on new page
      const newPage = outputPdf.addPage(PageSizes.A4);
      y = newPage.getHeight() - 40;

      // Re-draw header on continuation page
      newPage.drawRectangle({
        x: 0,
        y: y - 25,
        width: pageWidth,
        height: 30,
        color: navy,
      });
      newPage.drawText(`DIMENSION TABLE — FRAME ${frameSize} (continued)`, {
        x: margin + 10,
        y: y - 12,
        size: 10,
        font: fontBold,
        color: white,
      });
      y -= 40;
    }
  }

  // ── Footer ──────────────────────────────────────────────────────────────
  const footerY = 30;
  dimPage.drawLine({
    start: { x: margin, y: footerY + 10 },
    end: { x: margin + contentWidth, y: footerY + 10 },
    thickness: 0.5,
    color: gray200,
  });

  dimPage.drawText('AMBASSU Motors • Drawing Dimensions • Generated by TDS System', {
    x: margin,
    y: footerY,
    size: 7,
    font: fontRegular,
    color: gray400,
  });

  dimPage.drawText(
    `Frame: ${frameSize} • ${dimEntries.length} dimensions`,
    {
      x:
        pageWidth -
        margin -
        fontRegular.widthOfTextAtSize(
          `Frame: ${frameSize} • ${dimEntries.length} dimensions`,
          7
        ),
      y: footerY,
      size: 7,
      font: fontRegular,
      color: gray400,
    }
  );

  // Serialize and return
  return outputPdf.save();
}
