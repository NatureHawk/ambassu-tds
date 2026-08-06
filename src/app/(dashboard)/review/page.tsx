'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { CheckSquare, Database, Clock, CheckCircle2, AlertCircle, ChevronRight, Plus, Ruler } from 'lucide-react';
import Link from 'next/link';

interface CatalogTile {
  id: string;
  name: string;
  friendlyName: string;
  motorType: string;
  recordCount: number;
  importDate: string;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
  catalogType: 'technical' | 'drawing';
}

export default function CatalogVerifyPage() {
  const [catalogs, setCatalogs] = useState<CatalogTile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/catalog-verify')
      .then(res => res.json())
      .then(data => {
        setCatalogs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const technicalCatalogs = catalogs.filter(c => c.catalogType !== 'drawing');
  const drawingCatalogs = catalogs.filter(c => c.catalogType === 'drawing');

  const getStatusBadge = (cat: CatalogTile) => {
    if (cat.verified) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
        <AlertCircle className="w-3.5 h-3.5" /> Unverified
      </span>
    );
  };

  const renderCatalogCard = (cat: CatalogTile) => {
    const isDrawing = cat.catalogType === 'drawing';
    const href = isDrawing ? `/review/drawings/${cat.id}` : `/review/${cat.id}`;
    const Icon = isDrawing ? Ruler : Database;
    const accentLabel = isDrawing ? 'Frame Sizes' : 'Records';

    return (
      <Link key={cat.id} href={href} className="group block">
        <div className={`card-engineering p-6 transition-all duration-200 cursor-pointer
          group-hover:border-cyan/50 group-hover:shadow-lg group-hover:shadow-cyan/5
          ${cat.verified ? 'border-emerald-500/20' : 'border-slate-700'}
        `}>
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                cat.verified ? 'bg-emerald-500/10 border-emerald-500/20' : isDrawing ? 'bg-blue-500/10 border-blue-500/20' : 'bg-cyan/10 border-cyan/20'
              } border`}>
                <Icon className={`w-5 h-5 ${cat.verified ? 'text-emerald-400' : isDrawing ? 'text-blue-400' : 'text-cyan'}`} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200 group-hover:text-cyan transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{cat.friendlyName}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-cyan transition-colors" />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{accentLabel}</p>
              <p className="text-lg font-bold text-slate-200 font-mono">{cat.recordCount}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Imported</p>
              <p className="text-sm text-slate-300">
                {new Date(cat.importDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
            {getStatusBadge(cat)}
            {cat.verified && cat.verifiedAt && (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(cat.verifiedAt).toLocaleDateString('en-GB')}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalog Verification"
        subtitle="Verify imported motor catalogs and drawing dimension data"
        actions={
          <Link href="/review/new" className="btn btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Create New Catalog
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card-engineering p-6 animate-pulse">
              <div className="h-5 skeleton w-3/4 mb-4"></div>
              <div className="h-4 skeleton w-1/2 mb-2"></div>
              <div className="h-4 skeleton w-1/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Technical Catalogs Section */}
          {technicalCatalogs.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Database className="w-4 h-4 text-cyan" />
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Technical Details</h2>
                <span className="text-xs text-slate-600 bg-slate-800 px-2 py-0.5 rounded-full">{technicalCatalogs.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {technicalCatalogs.map(renderCatalogCard)}
              </div>
            </div>
          )}

          {/* Drawing Dimensions Section */}
          {drawingCatalogs.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4 mt-8">
                <Ruler className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Drawing Dimensions</h2>
                <span className="text-xs text-slate-600 bg-slate-800 px-2 py-0.5 rounded-full">{drawingCatalogs.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {drawingCatalogs.map(renderCatalogCard)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
