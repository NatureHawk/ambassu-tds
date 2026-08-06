'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Document, Page, pdfjs } from 'react-pdf';
import { Rnd } from 'react-rnd';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import {
  Save,
  Download,
  ArrowLeft,
  Type,
  Loader2,
  AlertCircle,
  Trash2,
  Signature,
  Image as ImageIcon,
  Stamp,
  Star,
  GripVertical,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
} from 'lucide-react';

// Configure pdf.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfAsset {
  id: string;
  label: string;
  assetType: string;
  url: string;
}

interface Annotation {
  id: string;
  type: 'TEXT' | 'IMAGE';
  pageNumber: number;
  domX: number;
  domY: number;
  domWidth: number;
  domHeight: number;
  content: string;
  assetUrl?: string;
  assetLabel?: string;
  fontSize?: number;
  fontColor?: string;
  bold?: boolean;
  italic?: boolean;
}

interface PageDimension {
  pageNumber: number;
  width: number;
  height: number;
}

const ASSET_TYPE_ICONS: Record<string, React.ReactNode> = {
  SIGNATURE: <Signature className="w-3.5 h-3.5" />,
  LOGO: <ImageIcon className="w-3.5 h-3.5" />,
  STAMP: <Stamp className="w-3.5 h-3.5" />,
  CUSTOM: <Star className="w-3.5 h-3.5" />,
};

let annotationCounter = 0;
function generateId() {
  return `ann-${Date.now()}-${++annotationCounter}`;
}

export default function PdfEditorSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [session, setSession] = useState<any>(null);
  const [assets, setAssets] = useState<PdfAsset[]>([]);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [pageDimensions, setPageDimensions] = useState<PageDimension[]>([]);
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pdfUrl = `/api/pdf-editor/${sessionId}?action=file`;

  // Load session and assets
  useEffect(() => {
    async function load() {
      try {
        const [sessionRes, assetsRes] = await Promise.all([
          fetch(`/api/pdf-editor/${sessionId}`),
          fetch('/api/pdf-editor/assets'),
        ]);

        if (!sessionRes.ok) throw new Error('Session not found');
        setSession(await sessionRes.json());

        if (assetsRes.ok) setAssets(await assetsRes.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load session');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [sessionId]);

  const onDocumentLoadSuccess = useCallback(({ numPages: n }: { numPages: number }) => {
    setNumPages(n);
  }, []);

  const onPageRenderSuccess = useCallback((page: any) => {
    const pageNum = page.pageNumber;
    const width = page.width;
    const height = page.height;

    setPageDimensions((prev) => {
      const existing = prev.find((p) => p.pageNumber === pageNum);
      if (existing) {
        return prev.map((p) =>
          p.pageNumber === pageNum ? { ...p, width, height } : p
        );
      }
      return [...prev, { pageNumber: pageNum, width, height }];
    });
  }, []);

  // Add text annotation
  const addTextAnnotation = () => {
    const ann: Annotation = {
      id: generateId(),
      type: 'TEXT',
      pageNumber: currentPage,
      domX: 50,
      domY: 50,
      domWidth: 200,
      domHeight: 40,
      content: 'Type here...',
      fontSize: 14,
      fontColor: '#000000',
      bold: false,
      italic: false,
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotation(ann.id);
  };

  // Add image annotation from asset
  const addImageAnnotation = (asset: PdfAsset) => {
    const ann: Annotation = {
      id: generateId(),
      type: 'IMAGE',
      pageNumber: currentPage,
      domX: 50,
      domY: 50,
      domWidth: 120,
      domHeight: 80,
      content: asset.id,
      assetUrl: asset.url,
      assetLabel: asset.label,
    };
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnotation(ann.id);
  };

  // Update annotation position
  const updatePosition = (id: string, x: number, y: number) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, domX: x, domY: y } : a))
    );
  };

  // Update annotation size
  const updateSize = (
    id: string,
    width: number,
    height: number,
    x: number,
    y: number
  ) => {
    setAnnotations((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, domWidth: width, domHeight: height, domX: x, domY: y } : a
      )
    );
  };

  // Update annotation content (text)
  const updateContent = (id: string, content: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, content } : a))
    );
  };

  // Update text style
  const updateStyle = (id: string, updates: Partial<Annotation>) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  // Delete annotation
  const deleteAnnotation = (id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    if (selectedAnnotation === id) setSelectedAnnotation(null);
  };

  // Save annotations
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch(`/api/pdf-editor/${sessionId}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          annotations,
          canvasDimensions: pageDimensions,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Save failed');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  // Download
  const handleDownload = () => {
    window.open(`/api/pdf-editor/${sessionId}/download`, '_blank');
  };

  const selectedAnn = annotations.find((a) => a.id === selectedAnnotation);
  const currentPageAnnotations = annotations.filter((a) => a.pageNumber === currentPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-[#00e5ff] animate-spin" />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <AlertCircle className="w-12 h-12 text-[#f87171]" />
        <p className="text-[#f87171]">{error}</p>
        <button className="btn btn-outline" onClick={() => router.push('/pdf-editor')}>
          <ArrowLeft className="w-4 h-4" />
          Back to PDF Editor
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f172a] border-b border-[#334155]/60 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => router.push('/pdf-editor')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm font-semibold text-[#e2e8f0] truncate max-w-[300px]">
              {session?.originalName || 'PDF Editor'}
            </h1>
            <p className="text-[10px] text-[#64748b]">
              Page {currentPage} of {numPages} • {annotations.length} annotation{annotations.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom */}
          <div className="flex items-center gap-1 bg-[#1e293b] rounded-lg px-1 py-0.5 border border-[#334155]/60">
            <button
              className="btn btn-ghost btn-sm px-1.5"
              onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-[#e2e8f0] font-mono w-10 text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              className="btn btn-ghost btn-sm px-1.5"
              onClick={() => setScale((s) => Math.min(2, s + 0.1))}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Page nav */}
          <div className="flex items-center gap-1 bg-[#1e293b] rounded-lg px-1 py-0.5 border border-[#334155]/60">
            <button
              className="btn btn-ghost btn-sm px-1.5"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-[#e2e8f0] font-mono w-14 text-center">
              {currentPage}/{numPages}
            </span>
            <button
              className="btn btn-ghost btn-sm px-1.5"
              disabled={currentPage >= numPages}
              onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {saveSuccess && (
            <span className="text-xs text-emerald-400 font-medium animate-pulse">
              ✓ Saved!
            </span>
          )}

          {error && (
            <span className="text-xs text-[#f87171] max-w-[200px] truncate">{error}</span>
          )}

          <button
            className="btn btn-outline btn-sm"
            onClick={handleDownload}
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleSave}
            disabled={saving || annotations.length === 0}
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save PDF
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Toolbar */}
        <div className="w-[220px] flex-shrink-0 bg-[#0f172a] border-r border-[#334155]/60 flex flex-col overflow-y-auto">
          {/* Add Text */}
          <div className="p-3 border-b border-[#334155]/40">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b] mb-2">
              Tools
            </p>
            <button
              className="btn btn-outline btn-sm w-full justify-start"
              onClick={addTextAnnotation}
            >
              <Type className="w-3.5 h-3.5" />
              Add Text Box
            </button>
          </div>

          {/* Assets */}
          <div className="p-3 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b] mb-2">
              Assets — Click to Place
            </p>
            {assets.length === 0 ? (
              <p className="text-xs text-[#475569] text-center py-4">
                No assets yet. Upload signatures, logos, and stamps on the PDF Editor page.
              </p>
            ) : (
              <div className="space-y-2">
                {assets.map((asset) => (
                  <button
                    key={asset.id}
                    className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#1e293b]/50 border border-[#334155]/40 hover:border-[#4a6fa5]/50 hover:bg-[#1e293b] transition-colors text-left group"
                    onClick={() => addImageAnnotation(asset)}
                  >
                    <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#e2e8f0] truncate">
                        {asset.label}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-[#64748b]">
                        {ASSET_TYPE_ICONS[asset.assetType]}
                        <span>{asset.assetType}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected annotation properties */}
          {selectedAnn && selectedAnn.type === 'TEXT' && (
            <div className="p-3 border-t border-[#334155]/40">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b] mb-2">
                Text Properties
              </p>
              <div className="space-y-2">
                <div>
                  <label className="text-[10px] text-[#94a3b8]">Font Size</label>
                  <input
                    type="number"
                    className="input w-full text-xs"
                    min={8}
                    max={72}
                    value={selectedAnn.fontSize || 14}
                    onChange={(e) =>
                      updateStyle(selectedAnn.id, {
                        fontSize: parseInt(e.target.value) || 14,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#94a3b8]">Color</label>
                  <input
                    type="color"
                    className="w-full h-7 rounded border border-[#334155] bg-transparent cursor-pointer"
                    value={selectedAnn.fontColor || '#000000'}
                    onChange={(e) =>
                      updateStyle(selectedAnn.id, { fontColor: e.target.value })
                    }
                  />
                </div>
                <div className="flex gap-1">
                  <button
                    className={`btn btn-ghost btn-sm flex-1 ${selectedAnn.bold ? 'bg-[#334155]' : ''}`}
                    onClick={() =>
                      updateStyle(selectedAnn.id, { bold: !selectedAnn.bold })
                    }
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className={`btn btn-ghost btn-sm flex-1 ${selectedAnn.italic ? 'bg-[#334155]' : ''}`}
                    onClick={() =>
                      updateStyle(selectedAnn.id, { italic: !selectedAnn.italic })
                    }
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PDF Canvas Area */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto bg-[#1a1a2e] flex justify-center p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.react-pdf__Page')) {
              setSelectedAnnotation(null);
            }
          }}
        >
          <div className="relative inline-block" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex items-center justify-center w-[595px] h-[842px] bg-white/5 rounded-lg">
                  <Loader2 className="w-8 h-8 text-[#00e5ff] animate-spin" />
                </div>
              }
            >
              <Page
                pageNumber={currentPage}
                scale={scale}
                onRenderSuccess={onPageRenderSuccess}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>

            {/* Annotation Overlay */}
            <div
              className="absolute top-0 left-0 w-full h-full"
              style={{ pointerEvents: 'none' }}
            >
              {currentPageAnnotations.map((ann) => (
                <Rnd
                  key={ann.id}
                  position={{ x: ann.domX, y: ann.domY }}
                  size={{ width: ann.domWidth, height: ann.domHeight }}
                  onDragStop={(_e, d) => updatePosition(ann.id, d.x, d.y)}
                  onResizeStop={(_e, _dir, ref, _delta, pos) =>
                    updateSize(
                      ann.id,
                      ref.offsetWidth,
                      ref.offsetHeight,
                      pos.x,
                      pos.y
                    )
                  }
                  bounds="parent"
                  style={{ pointerEvents: 'auto' }}
                  minWidth={40}
                  minHeight={20}
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    setSelectedAnnotation(ann.id);
                  }}
                >
                  <div
                    className={`w-full h-full relative group ${
                      selectedAnnotation === ann.id
                        ? 'ring-2 ring-[#00e5ff] ring-offset-1 ring-offset-transparent'
                        : 'hover:ring-1 hover:ring-[#4a6fa5]/50'
                    }`}
                  >
                    {/* Drag handle */}
                    <div className="absolute -top-5 left-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 bg-[#0f172a]/90 rounded px-1 py-0.5 border border-[#334155]/60">
                      <GripVertical className="w-3 h-3 text-[#94a3b8] cursor-move" />
                      <span className="text-[9px] text-[#94a3b8]">
                        {ann.type === 'TEXT' ? 'Text' : ann.assetLabel || 'Image'}
                      </span>
                      <button
                        className="ml-1 text-[#94a3b8] hover:text-[#f87171]"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAnnotation(ann.id);
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Content */}
                    {ann.type === 'TEXT' ? (
                      <textarea
                        className="w-full h-full bg-transparent resize-none outline-none p-1"
                        style={{
                          fontSize: `${ann.fontSize || 14}px`,
                          color: ann.fontColor || '#000000',
                          fontWeight: ann.bold ? 'bold' : 'normal',
                          fontStyle: ann.italic ? 'italic' : 'normal',
                          fontFamily: 'Helvetica, Arial, sans-serif',
                          lineHeight: '1.2',
                        }}
                        value={ann.content}
                        onChange={(e) => updateContent(ann.id, e.target.value)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAnnotation(ann.id);
                        }}
                      />
                    ) : (
                      <img
                        src={ann.assetUrl}
                        alt={ann.assetLabel || 'Asset'}
                        className="w-full h-full object-contain pointer-events-none"
                        draggable={false}
                      />
                    )}
                  </div>
                </Rnd>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
