'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { CheckSquare, Search, Filter, Check, X, AlertCircle } from 'lucide-react';

export default function ReviewQueuePage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState('PENDING');

  useEffect(() => {
    fetchItems();
  }, [statusFilter]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/review?status=${statusFilter}`);
      const data = await res.json();
      setItems(data.items || []);
    } catch (error) {
      console.error('Failed to fetch review items', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkAction = async (action: 'approve' | 'reject') => {
    if (selectedIds.size === 0) return;
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ids: Array.from(selectedIds) }),
      });
      if (res.ok) {
        setSelectedIds(new Set());
        fetchItems();
      }
    } catch (error) {
      console.error(`Failed to bulk ${action}`, error);
    }
  };

  const handleSingleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/review/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) fetchItems();
    } catch (error) {
      console.error(`Failed to ${action} item`, error);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review Queue"
        subtitle="Verify extracted catalog data before adding to database"
        actions={
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-engineering bg-slate-800 text-sm"
            >
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="ALL">All Items</option>
            </select>
          </div>
        }
      />

      {selectedIds.size > 0 && (
        <div className="bg-slate-800 border border-blueprint p-3 flex justify-between items-center rounded-md">
          <span className="text-cyan text-sm">{selectedIds.size} items selected</span>
          <div className="flex gap-2">
            <button onClick={() => handleBulkAction('approve')} className="btn btn-primary btn-sm">
              <Check className="w-4 h-4 mr-1" /> Approve Selected
            </button>
            <button onClick={() => handleBulkAction('reject')} className="btn btn-danger btn-sm">
              <X className="w-4 h-4 mr-1" /> Reject Selected
            </button>
          </div>
        </div>
      )}

      <div className="card-engineering overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(items.map((i) => i.id)));
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                    checked={items.length > 0 && selectedIds.size === items.length}
                    className="rounded border-slate-600 bg-slate-800 text-cyan focus:ring-cyan"
                  />
                </th>
                <th>Source</th>
                <th>Model</th>
                <th>Power (kW)</th>
                <th>RPM</th>
                <th>Eff %</th>
                <th>PF</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="p-4">
                      <div className="h-6 skeleton w-full"></div>
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <CheckSquare className="w-12 h-12 mx-auto text-slate-600 mb-3" />
                    <p>No items in the review queue.</p>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        className="rounded border-slate-600 bg-slate-800 text-cyan focus:ring-cyan"
                      />
                    </td>
                    <td>
                      <div className="text-sm font-medium">{item.sourceFile}</div>
                      <div className="text-xs text-slate-400">Pg {item.sourcePage}</div>
                    </td>
                    <td className="font-mono text-cyan">{item.extractedData.model || '-'}</td>
                    <td>{item.extractedData.powerKw || '-'}</td>
                    <td>{item.extractedData.rpm || '-'}</td>
                    <td>{item.extractedData.efficiency || '-'}</td>
                    <td>{item.extractedData.powerFactor || '-'}</td>
                    <td>
                      {item.status === 'PENDING' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSingleAction(item.id, 'approve')}
                            className="text-success hover:text-success-dim transition-colors"
                            title="Approve"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleSingleAction(item.id, 'reject')}
                            className="text-danger hover:text-danger-dim transition-colors"
                            title="Reject"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <span className={`badge ${item.status === 'APPROVED' ? 'badge-success' : 'badge-danger'}`}>
                          {item.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
