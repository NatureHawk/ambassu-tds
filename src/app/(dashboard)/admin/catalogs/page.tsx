'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import type { UploadedCatalog, CatalogStatus } from '@/types';
import {
  Upload,
  FileText,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  CloudUpload,
  X,
  HardDrive,
} from 'lucide-react';

const STATUS_BADGE: Record<CatalogStatus, string> = {
  COMPLETED: 'badge-success',
  PROCESSING: 'badge-warning',
  FAILED: 'badge-danger',
  UPLOADING: 'badge-info',
};

const STATUS_ICON: Record<CatalogStatus, React.ReactNode> = {
  COMPLETED: <CheckCircle2 className="w-3 h-3" />,
  PROCESSING: <Loader2 className="w-3 h-3 animate-spin" />,
  FAILED: <AlertCircle className="w-3 h-3" />,
  UPLOADING: <CloudUpload className="w-3 h-3" />,
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CatalogManagerPage() {
  const [catalogs, setCatalogs] = useState<UploadedCatalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showUploadArea, setShowUploadArea] = useState(false);
  const [reprocessingIds, setReprocessingIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCatalogs = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/catalogs');
      if (!res.ok) throw new Error(`Failed to fetch catalogs (${res.status})`);
      const json = await res.json();
      setCatalogs(json.data ?? json ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load catalogs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalogs();
  }, [fetchCatalogs]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are accepted.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/catalogs', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Upload failed (${res.status})`);
      }

      setShowUploadArea(false);
      await fetchCatalogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReprocess = async (id: string) => {
    setReprocessingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/catalogs/${id}`, { method: 'POST' });
      if (!res.ok) throw new Error('Reprocess failed');
      await fetchCatalogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reprocess failed');
    } finally {
      setReprocessingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/catalogs/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setCatalogs((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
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
    handleUpload(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalog Manager"
        subtitle="Upload and manage motor catalog PDF files and drawing templates."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => setShowUploadArea(!showUploadArea)}
          >
            <Upload className="w-4 h-4" />
            Upload Catalog
          </button>
        }
      />



      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-[#f87171]">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm flex-1">{error}</p>
          <button onClick={() => setError(null)} className="btn btn-ghost btn-sm">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload Area */}
      {showUploadArea && (
        <div
          className={`card-engineering p-8 transition-all ${
            dragActive
              ? 'border-[#00e5ff] glow-cyan bg-[rgba(0,229,255,0.03)]'
              : ''
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center gap-4">
            {uploading ? (
              <>
                <Loader2 className="w-10 h-10 text-[#00e5ff] animate-spin" />
                <p className="text-sm text-[#e2e8f0]">Uploading catalog...</p>
              </>
            ) : (
              <>
                <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-[#1e293b] border border-[#334155]">
                  <CloudUpload className="w-8 h-8 text-[#4a6fa5]" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-[#e2e8f0]">
                    Drag & drop your PDF catalog here
                  </p>
                  <p className="text-xs text-[#94a3b8] mt-1">
                    or click the button below to browse files
                  </p>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Browse Files
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files)}
                />
                <p className="text-xs text-[#94a3b8]">
                  Accepted format: PDF • Max size: 50MB
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Catalogs Table */}
      <div className="card-engineering overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#334155]/60">
          <div className="flex items-center gap-3">
            <HardDrive className="w-4 h-4 text-[#4a6fa5]" />
            <div>
              <h2 className="text-sm font-semibold text-[#e2e8f0]">
                Uploaded Catalogs
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                {loading ? 'Loading...' : `${catalogs.length} catalog${catalogs.length !== 1 ? 's' : ''} total`}
              </p>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setLoading(true);
              fetchCatalogs();
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="skeleton h-4 w-48" />
                  <div className="skeleton h-4 w-24" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                  <div className="skeleton h-4 w-12" />
                  <div className="skeleton h-4 w-16" />
                  <div className="skeleton h-4 w-32" />
                  <div className="skeleton h-4 w-24" />
                </div>
              ))}
            </div>
          ) : catalogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-[#1e293b]/80 border border-[#334155]/60 mb-4">
                <HardDrive className="w-7 h-7 text-[#94a3b8]" />
              </div>
              <p className="text-sm font-medium text-[#e2e8f0]">
                No catalogs uploaded
              </p>
              <p className="text-xs text-[#94a3b8] mt-1 text-center max-w-xs">
                Upload your first motor catalog PDF to start extracting motor data automatically.
              </p>
              <button
                className="btn btn-primary btn-sm mt-4"
                onClick={() => setShowUploadArea(true)}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Catalog
              </button>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="text-left">File Name</th>
                  <th className="text-left">Type</th>
                  <th className="text-left">Status</th>
                  <th className="text-right">Pages</th>
                  <th className="text-right">Extracted Rows</th>
                  <th className="text-left">Upload Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {catalogs.map((catalog) => (
                  <tr key={catalog.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#4a6fa5] flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm text-[#f8fafc] truncate max-w-[240px]">
                            {catalog.originalName}
                          </p>
                          <p className="text-xs text-[#94a3b8]">
                            {formatFileSize(catalog.fileSize)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm text-[#e2e8f0]">
                      {catalog.catalogType || '—'}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[catalog.status]}`}>
                        {STATUS_ICON[catalog.status]}
                        <span className="ml-1">{catalog.status}</span>
                      </span>
                    </td>
                    <td className="text-sm text-[#e2e8f0] text-right font-mono">
                      {catalog.pageCount ?? '—'}
                    </td>
                    <td className="text-sm text-[#e2e8f0] text-right font-mono">
                      {catalog.extractedRows ?? '—'}
                    </td>
                    <td className="text-sm text-[#94a3b8]">
                      {formatDate(catalog.createdAt)}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="btn btn-ghost btn-sm"
                          title="Reprocess"
                          disabled={reprocessingIds.has(catalog.id)}
                          onClick={() => handleReprocess(catalog.id)}
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              reprocessingIds.has(catalog.id) ? 'animate-spin' : ''
                            }`}
                          />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Delete"
                          disabled={deletingIds.has(catalog.id)}
                          onClick={() => handleDelete(catalog.id)}
                        >
                          {deletingIds.has(catalog.id) ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
}
