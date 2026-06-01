'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef, use } from 'react';
import { ArrowLeft, Save, CheckCircle2, ShieldCheck, ShieldX, Loader2, Plus, Trash2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

// Friendly title mapping
const CATALOG_TITLES: Record<string, string> = {
  'CG-IE4': 'SUPER PREMIUM EFFICIENCY - IE4',
  'CG-IE3-CI': 'PREMIUM EFFICIENCY - IE3 (CAST IRON SERIES)',
  'CG-IE3-AL': 'PREMIUM EFFICIENCY - IE3 (ALUMINIUM SERIES)',
  'CG-IE2-CI': 'HIGH EFFICIENCY - IE2 (CAST IRON SERIES)',
  'CG-IE2-AL': 'HIGH EFFICIENCY - IE2 (ALUMINIUM SERIES)',
  'CG-FLP-IE3': 'FLAMEPROOF MOTORS - IE3',
  'CG-FF': 'FIRE FIGHTING MOTORS',
  'CG-COMP': 'COMPRESSOR DUTY MOTORS',
  'CG-BRAKE-CI': 'BRAKE MOTORS - KIBOSH (CAST IRON)',
  'BM': '3-PHASE TEFC MOTORS (BM SERIES)',
  'BM-S': 'SINGLE PHASE MOTORS (BM-S SERIES)',
  'BM-B': 'BRAKE MOTORS (BM-B SERIES)',
};

interface MotorModel {
  id: string;
  model: string;
  poleCount: number | null;
  powerKw: number | null;
  powerHp: number | null;
  rpm: number | null;
  efficiency: number | null;
  powerFactor: number | null;
  current: number | null;
  frameSize: string | null;
  listPrice: number | null;
  weight: number | null;
  [key: string]: any;
}

interface CellEdit {
  motorId: string;
  field: string;
  value: any;
  originalValue: any;
}

type CellKey = string; // `${motorId}:${field}`

export default function CatalogVerifyPage({ params }: { params: Promise<{ seriesId: string }> }) {
  const { seriesId } = use(params);

  const [series, setSeries] = useState<any>(null);
  const [models, setModels] = useState<MotorModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingRow, setAddingRow] = useState(false);
  const [dirtyEdits, setDirtyEdits] = useState<Map<CellKey, CellEdit>>(new Map());
  const [activeCell, setActiveCell] = useState<CellKey | null>(null);
  const [editingCell, setEditingCell] = useState<CellKey | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [invalidCells, setInvalidCells] = useState<Set<CellKey>>(new Set());
  const [validationMsg, setValidationMsg] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const refreshData = useCallback(async () => {
    const data = await fetch(`/api/catalog-verify/${seriesId}`).then(r => r.json());
    setSeries(data.series);
    setModels(data.models || []);
  }, [seriesId]);

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  }, [refreshData]);

  // Derive pole groups and pivot grid
  const { poleGroups, powerRows, grid } = useMemo(() => {
    const poleSet = new Set<number>();
    const powerMap = new Map<number, Map<number, MotorModel>>();

    for (const m of models) {
      if (m.poleCount) poleSet.add(m.poleCount);
      const kw = m.powerKw ?? -9999; // handle null/0 as a valid row
      if (m.poleCount !== null) {
        if (!powerMap.has(kw)) powerMap.set(kw, new Map());
        powerMap.get(kw)!.set(m.poleCount, m);
      }
    }

    const poleGroups = Array.from(poleSet).sort((a, b) => a - b);
    const powerRows = Array.from(powerMap.keys()).sort((a, b) => a - b);
    const grid = powerMap;

    return { poleGroups, powerRows, grid };
  }, [models]);

  const getRpm = (poleCount: number): number => {
    const sync: Record<number, number> = { 2: 3000, 4: 1500, 6: 1000, 8: 750 };
    return sync[poleCount] || Math.round(3000 / (poleCount / 2));
  };

  // Build navigable cell keys including kW and HP columns
  const allCellKeys = useMemo(() => {
    const keys: CellKey[] = [];
    for (const kw of powerRows) {
      const rowMotors = grid.get(kw)!;
      const firstMotor = Array.from(rowMotors.values())[0];
      if (firstMotor) {
        keys.push(`${firstMotor.id}:powerKw`);
        keys.push(`${firstMotor.id}:powerHp`);
      }
      for (const pole of poleGroups) {
        const motor = rowMotors.get(pole);
        if (motor) {
          keys.push(`${motor.id}:frameSize`);
          keys.push(`${motor.id}:listPrice`);
        }
      }
    }
    return keys;
  }, [powerRows, poleGroups, grid]);

  const getDisplayValue = (motor: MotorModel | undefined, field: string): string => {
    if (!motor) return '';
    const key = `${motor.id}:${field}`;
    if (dirtyEdits.has(key)) {
      const v = dirtyEdits.get(key)!.value;
      return v === null || v === undefined ? '' : String(v);
    }
    const v = motor[field];
    if (v === null || v === undefined) return '';
    if (field === 'listPrice') return Number(v).toLocaleString('en-IN');
    return String(v);
  };

  const startEditing = useCallback((key: CellKey, currentValue: string) => {
    setEditingCell(key);
    const field = key.split(':')[1];
    if (field === 'listPrice') {
      setEditValue(currentValue.replace(/,/g, ''));
    } else {
      setEditValue(currentValue);
    }
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const commitEdit = useCallback((key: CellKey) => {
    const [motorId, field] = key.split(':');
    const motor = models.find(m => m.id === motorId);
    if (!motor) return;

    const originalValue = motor[field];
    let newValue: any = editValue.trim();

    const numericFields = new Set(['listPrice', 'powerKw', 'powerHp']);
    if (numericFields.has(field)) {
      newValue = newValue === '' ? null : parseFloat(newValue);
    }

    const origStr = originalValue === null ? '' : String(originalValue);
    const newStr = newValue === null ? '' : String(newValue);
    if (origStr !== newStr) {
      setDirtyEdits(prev => {
        const next = new Map(prev);
        next.set(key, { motorId, field, value: newValue, originalValue });
        return next;
      });
      // Clear this cell from invalid if user edited it
      setInvalidCells(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }

    setEditingCell(null);
  }, [editValue, models]);

  const cancelEdit = useCallback(() => {
    setEditingCell(null);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, key: CellKey) => {
    if (editingCell === key) {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitEdit(key);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        commitEdit(key);
        const idx = allCellKeys.indexOf(key);
        const next = e.shiftKey
          ? allCellKeys[idx - 1] || allCellKeys[allCellKeys.length - 1]
          : allCellKeys[idx + 1] || allCellKeys[0];
        setActiveCell(next);
        const [mId, field] = next.split(':');
        const motor = models.find(m => m.id === mId);
        if (motor) startEditing(next, getDisplayValue(motor, field));
      }
    } else {
      const idx = allCellKeys.indexOf(key);
      if (e.key === 'Enter' || e.key === 'F2') {
        e.preventDefault();
        const [mId, field] = key.split(':');
        const motor = models.find(m => m.id === mId);
        if (motor) startEditing(key, getDisplayValue(motor, field));
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const next = e.shiftKey
          ? allCellKeys[idx - 1] || allCellKeys[allCellKeys.length - 1]
          : allCellKeys[idx + 1] || allCellKeys[0];
        setActiveCell(next);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = allCellKeys[idx + 1];
        if (next) setActiveCell(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = allCellKeys[idx - 1];
        if (prev) setActiveCell(prev);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const colsPerRow = 2 + poleGroups.length * 2; // kW + HP + (Frame+Price)*poles
        const targetIdx = e.key === 'ArrowDown' ? idx + colsPerRow : idx - colsPerRow;
        if (targetIdx >= 0 && targetIdx < allCellKeys.length) {
          setActiveCell(allCellKeys[targetIdx]);
        }
      }
    }
  }, [editingCell, allCellKeys, models, poleGroups, commitEdit, cancelEdit, startEditing]);

  // Save all dirty edits
  const handleSave = async () => {
    if (dirtyEdits.size === 0) return;
    setSaving(true);
    try {
      const edits = Array.from(dirtyEdits.values()).map(e => ({
        motorId: e.motorId,
        field: e.field,
        value: e.value,
      }));
      const res = await fetch(`/api/catalog-verify/${seriesId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edits }),
      });
      if (res.ok) {
        await refreshData();
        setDirtyEdits(new Map());
        setSaveMsg(`Saved ${edits.length} edits`);
        setTimeout(() => setSaveMsg(''), 3000);
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  // Validate all required cells
  const validate = (): boolean => {
    const invalid = new Set<CellKey>();

    for (const kw of powerRows) {
      const rowMotors = grid.get(kw)!;
      const firstMotor = Array.from(rowMotors.values())[0];

      // Validate kW and HP on the first motor of each row
      if (firstMotor) {
        const kwVal = getEffectiveValue(firstMotor, 'powerKw');
        const hpVal = getEffectiveValue(firstMotor, 'powerHp');
        if (!kwVal && kwVal !== 0) invalid.add(`${firstMotor.id}:powerKw`);
        if (!hpVal && hpVal !== 0) invalid.add(`${firstMotor.id}:powerHp`);
      }

      for (const pole of poleGroups) {
        const motor = rowMotors.get(pole);
        if (motor) {
          const frame = getEffectiveValue(motor, 'frameSize');
          const price = getEffectiveValue(motor, 'listPrice');
          if (!frame || frame === '') invalid.add(`${motor.id}:frameSize`);
          if (!price && price !== 0) invalid.add(`${motor.id}:listPrice`);
        }
      }
    }

    setInvalidCells(invalid);
    if (invalid.size > 0) {
      setValidationMsg(`Please fill all required cells before saving. ${invalid.size} cell(s) missing.`);
      // Scroll to first invalid
      const firstKey = Array.from(invalid)[0];
      setActiveCell(firstKey);
      return false;
    }
    setValidationMsg('');
    return true;
  };

  const getEffectiveValue = (motor: MotorModel, field: string) => {
    const key = `${motor.id}:${field}`;
    if (dirtyEdits.has(key)) return dirtyEdits.get(key)!.value;
    return motor[field];
  };

  // Mark as verified (with validation)
  const handleVerify = async (action: 'verify' | 'unverify') => {
    if (action === 'verify') {
      // Save pending edits first
      if (dirtyEdits.size > 0) await handleSave();
      if (!validate()) return;
    }

    try {
      await fetch(`/api/catalog-verify/${seriesId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      await refreshData();
    } catch (err) {
      console.error('Verification action failed:', err);
    }
  };

  // Add row
  const handleAddRow = async () => {
    setAddingRow(true);
    try {
      // Save pending edits first
      if (dirtyEdits.size > 0) await handleSave();

      await fetch(`/api/catalog-verify/${seriesId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-row' }),
      });
      await refreshData();
      // Scroll to bottom
      setTimeout(() => {
        if (tableRef.current) {
          tableRef.current.scrollTop = tableRef.current.scrollHeight;
        }
      }, 100);
    } catch (err) {
      console.error('Failed to add row:', err);
    } finally {
      setAddingRow(false);
    }
  };

  // Delete row
  const handleDeleteRow = async (kw: number) => {
    if (!confirm(`Delete the entire row for ${kw} kW? This cannot be undone.`)) return;
    try {
      await fetch(`/api/catalog-verify/${seriesId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-row', powerKw: kw }),
      });
      await refreshData();
    } catch (err) {
      console.error('Failed to delete row:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-cyan animate-spin" />
      </div>
    );
  }

  const catalogTitle = series
    ? (CATALOG_TITLES[series.name] || series.description?.toUpperCase() || series.name.toUpperCase())
    : '';

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/review" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-cyan transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-100">{catalogTitle}</h1>
            <p className="text-xs text-slate-500">
              {series?.name} • {models.length} records
              {series?.verified && (
                <span className="text-emerald-400 ml-2">✓ Verified</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saveMsg && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {saveMsg}
            </span>
          )}
          {dirtyEdits.size > 0 && (
            <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full border border-amber-500/20">
              {dirtyEdits.size} unsaved edit{dirtyEdits.size > 1 ? 's' : ''}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={dirtyEdits.size === 0 || saving}
            className="btn btn-primary btn-sm flex items-center gap-1.5 disabled:opacity-40"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Draft
          </button>
          {series?.verified ? (
            <button
              onClick={() => handleVerify('unverify')}
              className="btn btn-sm flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600"
            >
              <ShieldX className="w-4 h-4" /> Unverify
            </button>
          ) : (
            <button
              onClick={() => handleVerify('verify')}
              className="btn btn-sm flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border-0"
            >
              <ShieldCheck className="w-4 h-4" /> Mark As Verified
            </button>
          )}
        </div>
      </div>

      {/* Validation Message */}
      {validationMsg && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {validationMsg}
        </div>
      )}

      {/* Spreadsheet Table */}
      <div className="card-engineering overflow-hidden">
        <div ref={tableRef} className="overflow-auto" style={{ maxHeight: 'calc(100vh - 240px)' }}>
          <table className="w-full border-collapse text-sm font-mono" style={{ minWidth: `${380 + poleGroups.length * 280}px` }}>
            <thead className="sticky top-0 z-20">
              {/* Top-level grouped headers */}
              <tr className="bg-slate-800 border-b border-slate-600">
                <th colSpan={2} className="p-2 text-left text-xs text-slate-500 font-semibold border-r border-slate-600 bg-slate-800 sticky left-0 z-30">
                  POWER
                </th>
                {poleGroups.map(pole => (
                  <th
                    key={pole}
                    colSpan={2}
                    className="p-2 text-center text-xs font-bold text-cyan border-r border-slate-600 bg-slate-800"
                  >
                    {pole} Pole / {getRpm(pole)} RPM
                  </th>
                ))}
                <th className="p-2 text-center text-xs text-slate-600 bg-slate-800 w-10"></th>
              </tr>
              {/* Sub-headers */}
              <tr className="bg-slate-850 border-b border-slate-600">
                <th className="p-2 text-left text-xs text-slate-400 font-medium w-20 border-r border-slate-700 bg-slate-800 sticky left-0 z-30">
                  kW
                </th>
                <th className="p-2 text-left text-xs text-slate-400 font-medium w-20 border-r border-slate-600 bg-slate-800 sticky left-[80px] z-30">
                  HP
                </th>
                {poleGroups.map(pole => (
                  <React.Fragment key={pole}>
                    <th className="p-2 text-center text-xs text-slate-400 font-medium border-r border-slate-700 bg-slate-800 w-28">
                      Frame
                    </th>
                    <th className="p-2 text-center text-xs text-slate-400 font-medium border-r border-slate-600 bg-slate-800 w-32">
                      List Price
                    </th>
                  </React.Fragment>
                ))}
                <th className="bg-slate-800 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {powerRows.map((kw, rowIdx) => {
                const rowMotors = grid.get(kw)!;
                const firstMotor = Array.from(rowMotors.values())[0];

                return (
                  <tr
                    key={kw}
                    className={`border-b border-slate-700/50 ${rowIdx % 2 === 0 ? 'bg-slate-900/50' : 'bg-slate-900/20'} hover:bg-slate-800/60`}
                  >
                    {/* kW - editable sticky */}
                    {renderCell(firstMotor, 'powerKw', firstMotor ? `${firstMotor.id}:powerKw` : null, 'right', true)}
                    {/* HP - editable sticky */}
                    {renderCell(firstMotor, 'powerHp', firstMotor ? `${firstMotor.id}:powerHp` : null, 'right', true, 80)}
                    {/* Data cells per pole group */}
                    {poleGroups.map(pole => {
                      const motor = rowMotors.get(pole);
                      return (
                        <React.Fragment key={pole}>
                          {renderCell(motor, 'frameSize', motor ? `${motor.id}:frameSize` : null, 'center')}
                          {renderCell(motor, 'listPrice', motor ? `${motor.id}:listPrice` : null, 'right')}
                        </React.Fragment>
                      );
                    })}
                    {/* Delete row button */}
                    <td className="p-1 text-center bg-inherit">
                      <button
                        onClick={() => handleDeleteRow(kw)}
                        className="text-slate-700 hover:text-red-400 transition-colors p-1"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Row Button */}
        <button
          onClick={handleAddRow}
          disabled={addingRow}
          className="w-full flex items-center justify-center gap-2 py-3 text-sm text-slate-500 hover:text-cyan hover:bg-slate-800/50 border-t border-slate-700 transition-colors disabled:opacity-40"
        >
          {addingRow ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add Row
        </button>
      </div>
    </div>
  );

  function renderCell(
    motor: MotorModel | undefined,
    field: string,
    key: CellKey | null,
    align: 'left' | 'center' | 'right' = 'center',
    isSticky: boolean = false,
    stickyLeft: number = 0,
  ) {
    if (!motor || !key) {
      return (
        <td className={`p-2 text-center text-slate-700 border-r border-slate-700/50 bg-slate-900/30 ${isSticky ? 'sticky z-10' : ''}`}
          style={isSticky ? { left: stickyLeft } : undefined}>
          —
        </td>
      );
    }

    const isDirty = dirtyEdits.has(key);
    const isActive = activeCell === key;
    const isEditing = editingCell === key;
    const isInvalid = invalidCells.has(key);
    const displayVal = getDisplayValue(motor, field);

    return (
      <td
        className={`p-0 border-r border-slate-700/50 relative cursor-pointer transition-colors
          ${isDirty ? 'bg-amber-500/5' : ''}
          ${isActive ? 'ring-2 ring-cyan ring-inset' : ''}
          ${isInvalid ? 'ring-2 ring-red-500 ring-inset bg-red-500/10' : ''}
          ${isSticky ? 'sticky z-10 bg-inherit' : ''}
        `}
        style={isSticky ? { left: stickyLeft } : undefined}
        onClick={() => setActiveCell(key)}
        onDoubleClick={() => startEditing(key, displayVal)}
        onKeyDown={(e) => handleKeyDown(e, key)}
        tabIndex={0}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
            onBlur={() => commitEdit(key)}
            onKeyDown={(e) => handleKeyDown(e, key)}
            className="w-full h-full px-2 py-1.5 bg-cyan/10 text-slate-100 outline-none border-0 font-mono text-sm"
            style={{ textAlign: align }}
          />
        ) : (
          <div className={`px-2 py-1.5 text-sm ${isDirty ? 'text-amber-300' : isInvalid ? 'text-red-400' : 'text-slate-300'}`}
               style={{ textAlign: align }}>
            {field === 'listPrice' && displayVal ? `₹${displayVal}` : displayVal || (isInvalid ? '⚠' : '-')}
          </div>
        )}
        {isDirty && (
          <div className="absolute top-0 right-0 w-0 h-0 border-t-[6px] border-t-amber-400 border-l-[6px] border-l-transparent" />
        )}
      </td>
    );
  }
}
