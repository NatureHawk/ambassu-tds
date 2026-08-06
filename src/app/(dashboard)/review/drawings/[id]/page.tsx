'use client';

import React, { useState, useEffect, useCallback, useRef, use } from 'react';
import {
  ArrowLeft, Save, CheckCircle2, ShieldCheck, ShieldX,
  Loader2, Plus, Trash2, AlertCircle, Eye, Columns,
} from 'lucide-react';
import Link from 'next/link';

interface DimensionRow {
  id: string;
  frameSize: string;
  dimensions: Record<string, number>;
}

interface CatalogInfo {
  id: string;
  motorType: string;
  motorTypeLabel: string;
  templateFileName: string;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
}

type CellKey = string; // `${rowId}:${field}`

export default function DrawingDimensionEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [catalog, setCatalog] = useState<CatalogInfo | null>(null);
  const [rows, setRows] = useState<DimensionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingRow, setAddingRow] = useState(false);
  const [dirtyEdits, setDirtyEdits] = useState<Map<CellKey, { rowId: string; field: string; value: any; original: any }>>(new Map());
  const [activeCell, setActiveCell] = useState<CellKey | null>(null);
  const [editingCell, setEditingCell] = useState<CellKey | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // Derive dimension columns from data
  const dimColumns = React.useMemo(() => {
    const colSet = new Set<string>();
    for (const row of rows) {
      for (const key of Object.keys(row.dimensions)) {
        colSet.add(key);
      }
    }
    // Sort: single letters first, then multi-letter
    return Array.from(colSet).sort((a, b) => {
      if (a.length !== b.length) return a.length - b.length;
      return a.localeCompare(b);
    });
  }, [rows]);

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch(`/api/drawing-catalogs/${id}`);
      const data = await res.json();
      setCatalog({
        id: data.id,
        motorType: data.motorType,
        motorTypeLabel: data.motorTypeLabel,
        templateFileName: data.templateFileName,
        verified: data.verified,
        verifiedBy: data.verifiedBy,
        verifiedAt: data.verifiedAt,
      });
      setRows(
        (data.dimensions || []).map((d: any) => ({
          id: d.id,
          frameSize: d.frameSize,
          dimensions: d.dimensions || {},
        }))
      );
    } catch (err) {
      console.error('Failed to load drawing catalog:', err);
    }
  }, [id]);

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  }, [refreshData]);

  // Build navigable cell keys
  const allCellKeys = React.useMemo(() => {
    const keys: CellKey[] = [];
    for (const row of rows) {
      keys.push(`${row.id}:frameSize`);
      for (const col of dimColumns) {
        keys.push(`${row.id}:${col}`);
      }
    }
    return keys;
  }, [rows, dimColumns]);

  const getDisplayValue = (row: DimensionRow, field: string): string => {
    const key = `${row.id}:${field}`;
    if (dirtyEdits.has(key)) {
      const v = dirtyEdits.get(key)!.value;
      return v === null || v === undefined ? '' : String(v);
    }
    if (field === 'frameSize') return row.frameSize || '';
    const v = row.dimensions[field];
    return v === null || v === undefined ? '' : String(v);
  };

  const startEditing = useCallback((key: CellKey, currentValue: string) => {
    setEditingCell(key);
    setEditValue(currentValue);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const commitEdit = useCallback((key: CellKey) => {
    const [rowId, field] = key.split(':');
    const row = rows.find((r) => r.id === rowId);
    if (!row) return;

    let originalValue: any;
    let newValue: any = editValue.trim();

    if (field === 'frameSize') {
      originalValue = row.frameSize;
    } else {
      originalValue = row.dimensions[field];
      newValue = newValue === '' ? 0 : parseFloat(newValue);
      if (isNaN(newValue)) newValue = 0;
    }

    const origStr = originalValue === null || originalValue === undefined ? '' : String(originalValue);
    const newStr = newValue === null ? '' : String(newValue);

    if (origStr !== newStr) {
      setDirtyEdits((prev) => {
        const next = new Map(prev);
        next.set(key, { rowId, field, value: newValue, original: originalValue });
        return next;
      });
    }

    setEditingCell(null);
  }, [editValue, rows]);

  const cancelEdit = useCallback(() => {
    setEditingCell(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, key: CellKey) => {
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
          const [rId, f] = next.split(':');
          const r = rows.find((rr) => rr.id === rId);
          if (r) startEditing(next, getDisplayValue(r, f));
        }
      } else {
        const idx = allCellKeys.indexOf(key);
        if (e.key === 'Enter' || e.key === 'F2') {
          e.preventDefault();
          const [rId, f] = key.split(':');
          const r = rows.find((rr) => rr.id === rId);
          if (r) startEditing(key, getDisplayValue(r, f));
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
          const colsPerRow = 1 + dimColumns.length;
          const targetIdx = e.key === 'ArrowDown' ? idx + colsPerRow : idx - colsPerRow;
          if (targetIdx >= 0 && targetIdx < allCellKeys.length) {
            setActiveCell(allCellKeys[targetIdx]);
          }
        }
      }
    },
    [editingCell, allCellKeys, rows, dimColumns, commitEdit, cancelEdit, startEditing]
  );

  // Save all dirty edits
  const handleSave = async () => {
    if (dirtyEdits.size === 0) return;
    setSaving(true);
    try {
      // Build bulk update payload
      const rowUpdates = new Map<string, { frameSize: string; dimensions: Record<string, number> }>();

      // Initialize from current data
      for (const row of rows) {
        rowUpdates.set(row.id, {
          frameSize: row.frameSize,
          dimensions: { ...row.dimensions },
        });
      }

      // Apply edits
      for (const [, edit] of dirtyEdits) {
        const entry = rowUpdates.get(edit.rowId);
        if (!entry) continue;
        if (edit.field === 'frameSize') {
          entry.frameSize = String(edit.value);
        } else {
          entry.dimensions[edit.field] = edit.value;
        }
      }

      const payload = Array.from(rowUpdates.entries()).map(([rowId, data]) => ({
        id: rowId,
        frameSize: data.frameSize,
        dimensions: data.dimensions,
      }));

      const res = await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'bulk-update', rows: payload }),
      });

      if (res.ok) {
        await refreshData();
        setDirtyEdits(new Map());
        setSaveMsg(`Saved ${dirtyEdits.size} edits`);
        setTimeout(() => setSaveMsg(''), 3000);
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (action: 'verify' | 'unverify') => {
    if (action === 'verify' && dirtyEdits.size > 0) await handleSave();
    try {
      await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      await refreshData();
    } catch (err) {
      console.error('Verification failed:', err);
    }
  };

  const handleAddRow = async () => {
    setAddingRow(true);
    try {
      if (dirtyEdits.size > 0) await handleSave();
      await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-row' }),
      });
      await refreshData();
      setTimeout(() => {
        if (tableRef.current) tableRef.current.scrollTop = tableRef.current.scrollHeight;
      }, 100);
    } catch (err) {
      console.error('Failed to add row:', err);
    } finally {
      setAddingRow(false);
    }
  };

  const handleDeleteRow = async (dimensionId: string, frameSize: string) => {
    if (!confirm(`Delete dimension row for frame "${frameSize || '(empty)'}"? This cannot be undone.`)) return;
    try {
      await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-row', dimensionId }),
      });
      await refreshData();
    } catch (err) {
      console.error('Failed to delete row:', err);
    }
  };

  const handleAddColumn = async () => {
    if (!newColumnName.trim()) return;
    try {
      await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-column', columnName: newColumnName.trim().toUpperCase() }),
      });
      await refreshData();
      setNewColumnName('');
      setShowAddColumn(false);
    } catch (err) {
      console.error('Failed to add column:', err);
    }
  };

  const handleDeleteColumn = async (columnName: string) => {
    if (!confirm(`Delete dimension column "${columnName}" from all rows?`)) return;
    try {
      await fetch(`/api/drawing-catalogs/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-column', columnName }),
      });
      await refreshData();
    } catch (err) {
      console.error('Failed to delete column:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-cyan animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/review"
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-cyan transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-100">
              {catalog?.motorTypeLabel || 'Drawing Dimensions'}
            </h1>
            <p className="text-xs text-slate-500">
              {catalog?.motorType} • {catalog?.templateFileName} • {rows.length} frame sizes
              {catalog?.verified && (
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
          <a
            href={`/api/drawing-catalogs/${id}/template`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4" /> View Template
          </a>
          <button
            onClick={handleSave}
            disabled={dirtyEdits.size === 0 || saving}
            className="btn btn-primary btn-sm flex items-center gap-1.5 disabled:opacity-40"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Draft
          </button>
          {catalog?.verified ? (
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

      {/* Add Column */}
      {showAddColumn && (
        <div className="flex items-center gap-3 p-3 bg-slate-800/80 border border-slate-700 rounded-lg">
          <Columns className="w-4 h-4 text-cyan" />
          <input
            type="text"
            className="px-3 py-1.5 rounded bg-slate-900 border border-slate-600 text-slate-200 text-sm focus:border-cyan focus:outline-none w-40"
            value={newColumnName}
            onChange={(e) => setNewColumnName(e.target.value.toUpperCase())}
            placeholder="Column name (e.g. BB)"
            onKeyDown={(e) => e.key === 'Enter' && handleAddColumn()}
          />
          <button onClick={handleAddColumn} className="btn btn-primary btn-sm">
            Add
          </button>
          <button onClick={() => setShowAddColumn(false)} className="btn btn-ghost btn-sm">
            Cancel
          </button>
        </div>
      )}

      {/* Spreadsheet Table */}
      <div className="card-engineering overflow-hidden">
        <div ref={tableRef} className="overflow-auto" style={{ maxHeight: 'calc(100vh - 260px)' }}>
          <table
            className="w-full border-collapse text-sm font-mono"
            style={{ minWidth: `${200 + dimColumns.length * 100}px` }}
          >
            <thead className="sticky top-0 z-20">
              <tr className="bg-slate-800 border-b border-slate-600">
                <th className="p-2 text-left text-xs text-cyan font-bold border-r border-slate-600 bg-slate-800 sticky left-0 z-30 w-28">
                  Frame Size
                </th>
                {dimColumns.map((col) => (
                  <th
                    key={col}
                    className="p-2 text-center text-xs font-bold text-slate-300 border-r border-slate-600 bg-slate-800 w-24 group"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>{col}</span>
                      <button
                        onClick={() => handleDeleteColumn(col)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-red-400 p-0.5"
                        title={`Delete column ${col}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </th>
                ))}
                <th className="p-2 text-center text-xs text-slate-600 bg-slate-800 w-16">
                  <button
                    onClick={() => setShowAddColumn(true)}
                    className="text-slate-600 hover:text-cyan transition-colors"
                    title="Add column"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={row.id}
                  className={`border-b border-slate-700/50 ${
                    rowIdx % 2 === 0 ? 'bg-slate-900/50' : 'bg-slate-900/20'
                  } hover:bg-slate-800/60`}
                >
                  {/* Frame Size cell */}
                  {renderCell(row, 'frameSize', `${row.id}:frameSize`, 'left', true)}
                  {/* Dimension cells */}
                  {dimColumns.map((col) => (
                    <React.Fragment key={col}>
                      {renderCell(row, col, `${row.id}:${col}`, 'right')}
                    </React.Fragment>
                  ))}
                  {/* Delete row */}
                  <td className="p-1 text-center bg-inherit">
                    <button
                      onClick={() => handleDeleteRow(row.id, row.frameSize)}
                      className="text-slate-700 hover:text-red-400 transition-colors p-1"
                      title="Delete row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={dimColumns.length + 2}
                    className="p-8 text-center text-slate-500 text-sm"
                  >
                    <AlertCircle className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                    No dimension rows yet. Click "Add Row" to start.
                  </td>
                </tr>
              )}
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
    row: DimensionRow,
    field: string,
    key: CellKey,
    align: 'left' | 'center' | 'right' = 'center',
    isSticky = false
  ) {
    const isDirty = dirtyEdits.has(key);
    const isActive = activeCell === key;
    const isEditing = editingCell === key;
    const displayVal = getDisplayValue(row, field);

    return (
      <td
        className={`p-0 border-r border-slate-700/50 relative cursor-pointer transition-colors
          ${isDirty ? 'bg-amber-500/5' : ''}
          ${isActive ? 'ring-2 ring-cyan ring-inset' : ''}
          ${isSticky ? 'sticky left-0 z-10 bg-inherit' : ''}
        `}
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
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={() => commitEdit(key)}
            onKeyDown={(e) => handleKeyDown(e, key)}
            className="w-full h-full px-2 py-1.5 bg-cyan/10 text-slate-100 outline-none border-0 font-mono text-sm"
            style={{ textAlign: align }}
          />
        ) : (
          <div
            className={`px-2 py-1.5 text-sm ${isDirty ? 'text-amber-300' : 'text-slate-300'}`}
            style={{ textAlign: align }}
          >
            {displayVal || '-'}
          </div>
        )}
        {isDirty && (
          <div className="absolute top-0 right-0 w-0 h-0 border-t-[6px] border-t-amber-400 border-l-[6px] border-l-transparent" />
        )}
      </td>
    );
  }
}
