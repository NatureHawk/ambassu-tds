import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs';
import { writeFile } from 'fs/promises';
import path from 'path';

interface AnnotationPayload {
  id: string;
  type: 'TEXT' | 'IMAGE';
  pageNumber: number;
  domX: number;
  domY: number;
  domWidth: number;
  domHeight: number;
  content: string;
  fontSize?: number;
  fontColor?: string;
  bold?: boolean;
}

interface CanvasDimension {
  pageNumber: number;
  width: number;
  height: number;
}

// POST - Save/bake annotations into the PDF
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await req.json();
    const { annotations, canvasDimensions } = body as {
      annotations: AnnotationPayload[];
      canvasDimensions: CanvasDimension[];
    };

    // Get session
    const session = await prisma.pdfEditSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (!fs.existsSync(session.originalPath)) {
      return NextResponse.json({ error: 'Original PDF not found on disk' }, { status: 404 });
    }

    // Load PDF
    const pdfBytes = fs.readFileSync(session.originalPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Embed fonts
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Process annotations
    for (const ann of annotations) {
      const pageIndex = ann.pageNumber - 1;
      if (pageIndex < 0 || pageIndex >= pdfDoc.getPageCount()) continue;

      const page = pdfDoc.getPage(pageIndex);
      const { width: pdfW, height: pdfH } = page.getSize();

      const canvas = canvasDimensions.find((c) => c.pageNumber === ann.pageNumber);
      if (!canvas) continue;

      const scaleX = pdfW / canvas.width;
      const scaleY = pdfH / canvas.height;

      const pdfX = ann.domX * scaleX;
      const pdfY = pdfH - (ann.domY + ann.domHeight) * scaleY;
      const pdfWidth = ann.domWidth * scaleX;
      const pdfHeight = ann.domHeight * scaleY;

      if (ann.type === 'TEXT') {
        const fontSize = Math.max(6, (ann.fontSize || 14) * scaleY);

        // Handle text wrapping
        const lines = wrapText(ann.content, font, fontSize, pdfWidth);
        const lineHeight = fontSize * 1.2;

        for (let i = 0; i < lines.length; i++) {
          const lineY = pdfY + pdfHeight - fontSize - i * lineHeight;
          if (lineY < 0) break;

          page.drawText(lines[i], {
            x: pdfX,
            y: lineY,
            size: fontSize,
            font: ann.bold ? fontBold : font,
            color: parseColor(ann.fontColor || '#000000'),
          });
        }
      } else if (ann.type === 'IMAGE') {
        // Load the asset image
        const asset = await prisma.pdfAsset.findUnique({
          where: { id: ann.content },
        });

        if (!asset || !fs.existsSync(asset.filePath)) continue;

        const imgBytes = fs.readFileSync(asset.filePath);
        let image;

        try {
          if (asset.mimeType === 'image/png' || asset.mimeType === 'image/webp') {
            image = await pdfDoc.embedPng(imgBytes);
          } else {
            image = await pdfDoc.embedJpg(imgBytes);
          }
        } catch {
          // If PNG embedding fails (e.g., unsupported format), try JPEG
          try {
            image = await pdfDoc.embedJpg(imgBytes);
          } catch {
            console.warn(`Failed to embed image for asset ${asset.id}`);
            continue;
          }
        }

        page.drawImage(image, {
          x: pdfX,
          y: pdfY,
          width: pdfWidth,
          height: pdfHeight,
        });
      }
    }

    // Save modified PDF
    const modifiedBytes = await pdfDoc.save();
    const editedFileName = path.basename(session.originalPath, '.pdf') + '-edited.pdf';
    const editedPath = path.join(path.dirname(session.originalPath), editedFileName);

    await writeFile(editedPath, Buffer.from(modifiedBytes));

    // Update session
    await prisma.pdfEditSession.update({
      where: { id },
      data: {
        editedPath,
        status: 'SAVED',
        annotations: JSON.stringify(annotations),
      },
    });

    return NextResponse.json({
      success: true,
      downloadUrl: `/api/pdf-editor/${id}/download`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save PDF';
    console.error('PDF save error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Helper: wrap text to fit within a given width
function wrapText(
  text: string,
  font: any,
  fontSize: number,
  maxWidth: number
): string[] {
  if (!text) return [''];

  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ');
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) lines.push(currentLine);
  }

  return lines.length > 0 ? lines : [''];
}

// Helper: parse hex color to pdf-lib rgb
function parseColor(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}
