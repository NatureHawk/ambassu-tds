'use client';

import React, { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { ArrowLeft, Plus, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewCatalogPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    catalogName: '',
    seriesCode: '',
    motorType: 'SQUIRREL_CAGE',
    phase: 'Three Phase',
    efficiencyClass: 'IE2',
    material: 'Cast Iron',
    frequency: '50',
    voltage: '415',
    poles: { 2: true, 4: true, 6: true, 8: true } as Record<number, boolean>,
  });

  const togglePole = (pole: number) => {
    setForm(prev => ({
      ...prev,
      poles: { ...prev.poles, [pole]: !prev.poles[pole] },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const selectedPoles = Object.entries(form.poles)
      .filter(([, v]) => v)
      .map(([k]) => parseInt(k));

    if (!form.catalogName.trim()) {
      setError('Please enter a catalog name.');
      return;
    }
    if (!form.seriesCode.trim()) {
      setError('Please enter a unique series code.');
      return;
    }
    if (selectedPoles.length === 0) {
      setError('Please select at least one pole group.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/catalog-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          catalogName: form.catalogName.trim(),
          seriesCode: form.seriesCode.trim().toUpperCase(),
          motorType: form.motorType,
          phase: form.phase,
          efficiencyClass: form.efficiencyClass,
          material: form.material,
          voltage: form.voltage,
          frequency: form.frequency,
          poleGroups: selectedPoles,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to create catalog');
        setSubmitting(false);
        return;
      }

      const data = await res.json();
      router.push(`/review/${data.id}`);
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-2">
        <Link href="/review" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-cyan transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Catalogs
        </Link>
      </div>

      <PageHeader
        title="Create New Catalog"
        subtitle="Set up a new motor catalog table for data entry"
      />

      <form onSubmit={handleSubmit} className="card-engineering p-8 space-y-8">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {/* Catalog Identity */}
        <div>
          <h3 className="text-base font-semibold text-slate-200 mb-4 pb-2 border-b border-slate-700">
            Catalog Identity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Catalog Name *</label>
              <input
                type="text"
                className="input-engineering"
                value={form.catalogName}
                onChange={e => setForm({ ...form, catalogName: e.target.value })}
                placeholder="e.g. High Efficiency IE2 Cast Iron Motors"
              />
              <p className="text-xs text-slate-600 mt-1">Descriptive name shown on the catalog tile</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Series Code *</label>
              <input
                type="text"
                className="input-engineering font-mono"
                value={form.seriesCode}
                onChange={e => setForm({ ...form, seriesCode: e.target.value })}
                placeholder="e.g. CUSTOM-IE2-CI"
              />
              <p className="text-xs text-slate-600 mt-1">Unique internal identifier (auto-uppercased)</p>
            </div>
          </div>
        </div>

        {/* Motor Classification */}
        <div>
          <h3 className="text-base font-semibold text-slate-200 mb-4 pb-2 border-b border-slate-700">
            Motor Classification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Motor Type</label>
              <select className="input-engineering" value={form.motorType} onChange={e => setForm({ ...form, motorType: e.target.value })}>
                <option value="SQUIRREL_CAGE">Squirrel Cage</option>
                <option value="BRAKE_MOTOR">Brake Motor</option>
                <option value="SINGLE_PHASE">Single Phase</option>
                <option value="THREE_PHASE">Slip Ring / Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Phase</label>
              <select className="input-engineering" value={form.phase} onChange={e => setForm({ ...form, phase: e.target.value })}>
                <option value="Three Phase">Three Phase</option>
                <option value="Single Phase">Single Phase</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Efficiency Class</label>
              <select className="input-engineering" value={form.efficiencyClass} onChange={e => setForm({ ...form, efficiencyClass: e.target.value })}>
                <option value="IE1">IE1 (Standard)</option>
                <option value="IE2">IE2 (High Efficiency)</option>
                <option value="IE3">IE3 (Premium Efficiency)</option>
                <option value="IE4">IE4 (Super Premium)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Material</label>
              <select className="input-engineering" value={form.material} onChange={e => setForm({ ...form, material: e.target.value })}>
                <option value="Cast Iron">Cast Iron</option>
                <option value="Aluminium">Aluminium</option>
              </select>
            </div>
          </div>
        </div>

        {/* Electrical Specs */}
        <div>
          <h3 className="text-base font-semibold text-slate-200 mb-4 pb-2 border-b border-slate-700">
            Electrical Specifications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Frequency</label>
              <select className="input-engineering" value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}>
                <option value="50">50 Hz</option>
                <option value="60">60 Hz</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Voltage</label>
              <input
                type="text"
                className="input-engineering"
                value={form.voltage}
                onChange={e => setForm({ ...form, voltage: e.target.value })}
                placeholder="e.g. 415"
              />
            </div>
          </div>
        </div>

        {/* Pole Groups */}
        <div>
          <h3 className="text-base font-semibold text-slate-200 mb-4 pb-2 border-b border-slate-700">
            Pole Groups Present
          </h3>
          <p className="text-xs text-slate-500 mb-4">Select which pole configurations this catalog will contain. This determines the column layout of the spreadsheet.</p>
          <div className="flex flex-wrap gap-4">
            {[2, 4, 6, 8].map(pole => {
              const rpm: Record<number, number> = { 2: 3000, 4: 1500, 6: 1000, 8: 750 };
              const checked = form.poles[pole];
              return (
                <button
                  key={pole}
                  type="button"
                  onClick={() => togglePole(pole)}
                  className={`flex flex-col items-center px-6 py-4 rounded-xl border-2 transition-all duration-200 ${
                    checked
                      ? 'border-cyan bg-cyan/10 text-cyan shadow-lg shadow-cyan/10'
                      : 'border-slate-700 bg-slate-800/50 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  <span className="text-2xl font-bold">{pole}P</span>
                  <span className="text-xs mt-1 opacity-70">{rpm[pole]} RPM</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4 border-t border-slate-700">
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary flex items-center gap-2 px-6 py-2.5 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Create Catalog & Open Editor
          </button>
        </div>
      </form>
    </div>
  );
}
