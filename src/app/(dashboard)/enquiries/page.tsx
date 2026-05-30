'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Search, Filter, Plus, FileText, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/enquiries${statusFilter !== 'ALL' ? `?status=${statusFilter}` : ''}`);
      const data = await res.json();
      setEnquiries(data || []);
    } catch (error) {
      console.error('Failed to fetch enquiries', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'badge-neutral';
      case 'IN_PROGRESS': return 'badge-info';
      case 'COMPLETED': return 'badge-success';
      case 'ARCHIVED': return 'badge-warning';
      default: return 'badge-neutral';
    }
  };

  const filteredEnquiries = enquiries.filter(eq => 
    eq.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (eq.enquiryReference && eq.enquiryReference.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        subtitle="Manage customer technical enquiries and generate datasheets"
        actions={
          <Link href="/enquiries/new" className="btn btn-primary">
            <Plus className="w-4 h-4 mr-2" /> New Enquiry
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by customer, project, or ref..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-engineering pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-engineering w-40"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      <div className="card-engineering overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer / Project</th>
                <th>Status</th>
                <th>Date</th>
                <th>Creator</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="p-4">
                      <div className="h-6 skeleton w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-300">No enquiries found</h3>
                    <p className="text-slate-500 mt-1 mb-4">Get started by creating a new technical enquiry.</p>
                    <Link href="/enquiries/new" className="btn btn-outline">
                      Create First Enquiry
                    </Link>
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td className="font-mono text-cyan text-xs">
                      {enquiry.enquiryReference || `EQ-${enquiry.id.substring(0, 8).toUpperCase()}`}
                    </td>
                    <td>
                      <div className="font-medium text-slate-200">{enquiry.customerName}</div>
                      <div className="text-xs text-slate-400">{enquiry.projectName}</div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(enquiry.status)}`}>
                        {enquiry.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="text-slate-400 text-sm">
                      {new Date(enquiry.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-slate-400 text-sm">
                      {enquiry.creator?.name || 'Unknown'}
                    </td>
                    <td className="text-right">
                      <Link href={`/enquiries/${enquiry.id}`} className="btn btn-ghost btn-sm group">
                        View <ChevronRight className="w-4 h-4 ml-1 group-hover:text-cyan transition-colors" />
                      </Link>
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
