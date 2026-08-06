'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/layout/PageHeader';
import {
  Upload,
  FileText,
  Trash2,
  AlertCircle,
  Loader2,
  CloudUpload,
  X,
  PenTool,
  Stamp,
  Image as ImageIcon,
  Signature,
  Star,
  ExternalLink,
  Clock,
  CheckCircle2,
} from 'lucide-react';

interface PdfAsset {
  id: string;
  label: string;
  assetType: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  url: string;
  createdAt: string;
}

interface PdfEditSession {
  id: string;
  originalName: string;
  status: string;
  createdAt: string;
}

const ASSET_TYPE_ICONS: Record<string, React.ReactNode> = {
  SIGNATURE: <Signature className="w-4 h-4" />,
  LOGO: <ImageIcon className="w-4 h-4" />,
  STAMP: <Stamp className="w-4 h-4" />,
  CUSTOM: <Star className="w-4 h-4" />,
};

const ASSET_TYPE_COLORS: Record<string, string> = {
  SIGNATURE: 'text-blue-400',
  LOGO: 'text-emerald-400',
  STAMP: 'text-amber-400',
  CUSTOM: 'text-purple-400',
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function PdfEditorPage() {
  const router = useRouter();
  const [assets, setAssets] = useState<PdfAsset[]>([]);
  const [sessions, setSessions] = useState<PdfEditSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Asset upload state
  const [showAssetUpload, setShowAssetUpload] = useState(false);
  const [assetLabel, setAssetLabel] = useState('');
  const [assetType, setAssetType] = useState('SIGNATURE');
  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const assetFileRef = useRef<HTMLInputElement>(null);

  // PDF upload state
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const pdfFileRef = useRef<HTMLInputElement>(null);
  const [deletingAssetIds, setDeletingAssetIds] = useState<Set<string>>(new Set());

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [assetsRes, sessionsRes] = await Promise.all([
        fetch('/api/pdf-editor/assets'),
        fetch('/api/pdf-editor/upload'),
      ]);

      if (assetsRes.ok) setAssets(await assetsRes.json());
      if (sessionsRes.ok) setSessions(await sessionsRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAssetUpload = async () => {
    if (!assetFile || !assetLabel.trim()) {
      setError('Please provide a label and select an image file.');
      return;
    }

    setUploadingAsset(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', assetFile);
      formData.append('label', assetLabel.trim());
      formData.append('assetType', assetType);

      const res = await fetch('/api/pdf-editor/assets', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Upload failed');
      }

      setAssetLabel('');
      setAssetType('SIGNATURE');
      setAssetFile(null);
      setShowAssetUpload(false);
      if (assetFileRef.current) assetFileRef.current.value = '';
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Asset upload failed');
    } finally {
      setUploadingAsset(false);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    setDeletingAssetIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/pdf-editor/assets?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setAssets((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingAssetIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handlePdfUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are accepted.');
      return;
    }

    setUploadingPdf(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/pdf-editor/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Upload failed');
      }

      const session = await res.json();
      router.push(`/pdf-editor/${session.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF upload failed');
    } finally {
      setUploadingPdf(false);
      if (pdfFileRef.current) pdfFileRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handlePdfUpload(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="PDF Editor"
        subtitle="Upload signatures, logos, and stamps. Then open a PDF to annotate it."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => setShowAssetUpload(!showAssetUpload)}
          >
            <Upload className="w-4 h-4" />
            Add Asset
          </button>
        }
      />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-[#f87171]">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm flex-1">{error}</p>
          <button onClick={() => setError(null)} className="btn btn-ghost btn-sm">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Asset Upload Form */}
      {showAssetUpload && (
        <div className="card-engineering p-6">
          <h3 className="text-sm font-semibold text-[#e2e8f0] mb-4">Upload New Asset</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94a3b8] mb-1.5">Label</label>
              <input
                type="text"
                className="input w-full"
                placeholder="e.g. Director Signature"
                value={assetLabel}
                onChange={(e) => setAssetLabel(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#94a3b8] mb-1.5">Type</label>
              <select
                className="input w-full"
                value={assetType}
                onChange={(e) => setAssetType(e.target.value)}
                style={{ backgroundColor: '#0f172a', color: '#e2e8f0' }}
              >
                <option value="SIGNATURE" style={{ backgroundColor: '#1e293b', color: '#e2e8f0' }}>Signature</option>
                <option value="LOGO" style={{ backgroundColor: '#1e293b', color: '#e2e8f0' }}>Logo</option>
                <option value="STAMP" style={{ backgroundColor: '#1e293b', color: '#e2e8f0' }}>Stamp / Seal</option>
                <option value="CUSTOM" style={{ backgroundColor: '#1e293b', color: '#e2e8f0' }}>Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#94a3b8] mb-1.5">Image File</label>
              <input
                ref={assetFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="input w-full text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-[#1e293b] file:text-[#e2e8f0] hover:file:bg-[#334155]"
                onChange={(e) => setAssetFile(e.target.files?.[0] || null)}
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                className="btn btn-primary"
                disabled={uploadingAsset || !assetLabel.trim() || !assetFile}
                onClick={handleAssetUpload}
              >
                {uploadingAsset ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                Upload
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowAssetUpload(false);
                  setAssetLabel('');
                  setAssetFile(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
          <p className="text-xs text-[#64748b] mt-3">
            Accepted: PNG, JPEG, WebP • Max 5MB • Use PNG with transparent background for best results
          </p>
        </div>
      )}

      {/* My Assets Grid */}
      <div className="card-engineering overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#334155]/60">
          <div className="flex items-center gap-3">
            <ImageIcon className="w-4 h-4 text-[#4a6fa5]" />
            <div>
              <h2 className="text-sm font-semibold text-[#e2e8f0]">My Assets</h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                {loading ? 'Loading...' : `${assets.length} asset${assets.length !== 1 ? 's' : ''} saved`}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-lg" />
            ))}
          </div>
        ) : assets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-[#1e293b]/80 border border-[#334155]/60 mb-4">
              <ImageIcon className="w-7 h-7 text-[#94a3b8]" />
            </div>
            <p className="text-sm font-medium text-[#e2e8f0]">No assets uploaded yet</p>
            <p className="text-xs text-[#94a3b8] mt-1 text-center max-w-xs">
              Upload your signature, company logo, or stamp to use them when editing PDFs.
            </p>
            <button className="btn btn-primary btn-sm mt-4" onClick={() => setShowAssetUpload(true)}>
              <Upload className="w-3.5 h-3.5" />
              Add First Asset
            </button>
          </div>
        ) : (
          <div className="p-5 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="group relative bg-[#0f172a] border border-[#334155]/60 rounded-lg overflow-hidden hover:border-[#4a6fa5]/50 transition-colors"
              >
                {/* Preview */}
                <div className="aspect-square p-3 flex items-center justify-center bg-white/5">
                  <img
                    src={asset.url}
                    alt={asset.label}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                {/* Info */}
                <div className="p-2.5 border-t border-[#334155]/40">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={ASSET_TYPE_COLORS[asset.assetType] || 'text-[#94a3b8]'}>
                      {ASSET_TYPE_ICONS[asset.assetType] || <Star className="w-3.5 h-3.5" />}
                    </span>
                    <p className="text-xs font-medium text-[#e2e8f0] truncate">{asset.label}</p>
                  </div>
                  <p className="text-[10px] text-[#64748b]">{formatFileSize(asset.fileSize)}</p>
                </div>
                {/* Delete button */}
                <button
                  className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-[#0f172a]/80 border border-[#334155]/60 text-[#94a3b8] hover:text-[#f87171] hover:border-[rgba(239,68,68,0.3)]"
                  title="Delete asset"
                  disabled={deletingAssetIds.has(asset.id)}
                  onClick={() => handleDeleteAsset(asset.id)}
                >
                  {deletingAssetIds.has(asset.id) ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload PDF Section */}
      <div className="card-engineering overflow-hidden">
        <div className="px-5 py-4 border-b border-[#334155]/60">
          <div className="flex items-center gap-3">
            <PenTool className="w-4 h-4 text-[#4a6fa5]" />
            <div>
              <h2 className="text-sm font-semibold text-[#e2e8f0]">Edit a PDF</h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                Upload a PDF file to open it in the editor
              </p>
            </div>
          </div>
        </div>

        <div
          className={`p-8 transition-all ${
            dragActive ? 'bg-[rgba(0,229,255,0.03)] border-[#00e5ff]' : ''
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center gap-4">
            {uploadingPdf ? (
              <>
                <Loader2 className="w-10 h-10 text-[#00e5ff] animate-spin" />
                <p className="text-sm text-[#e2e8f0]">Uploading PDF...</p>
              </>
            ) : (
              <>
                <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-[#1e293b] border border-[#334155]">
                  <CloudUpload className="w-8 h-8 text-[#4a6fa5]" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-[#e2e8f0]">
                    Drag & drop your PDF here
                  </p>
                  <p className="text-xs text-[#94a3b8] mt-1">
                    or click the button below to browse files
                  </p>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => pdfFileRef.current?.click()}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Browse Files
                </button>
                <input
                  ref={pdfFileRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => handlePdfUpload(e.target.files)}
                />
                <p className="text-xs text-[#94a3b8]">
                  Accepted: PDF • Max size: 50MB
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <div className="card-engineering overflow-hidden">
          <div className="px-5 py-4 border-b border-[#334155]/60">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#4a6fa5]" />
              <div>
                <h2 className="text-sm font-semibold text-[#e2e8f0]">Recent Sessions</h2>
                <p className="text-xs text-[#94a3b8] mt-0.5">
                  Previously uploaded PDFs
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#334155]/40">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-[#1e293b]/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-[#4a6fa5]" />
                  <div>
                    <p className="text-sm text-[#e2e8f0]">{session.originalName}</p>
                    <p className="text-xs text-[#64748b]">{formatDate(session.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {session.status === 'SAVED' && (
                    <span className="badge badge-success">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="ml-1">Saved</span>
                    </span>
                  )}
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => router.push(`/pdf-editor/${session.id}`)}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
