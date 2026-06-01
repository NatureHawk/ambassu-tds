'use client';

import React, { useState, useEffect, use } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Download, Edit, ArrowLeft, FileText, Settings, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [enquiry, setEnquiry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchEnquiry();
  }, [id]);

  const fetchEnquiry = async () => {
    try {
      const res = await fetch(`/api/enquiries/${id}`);
      const data = await res.json();
      setEnquiry(data);
    } catch (error) {
      console.error('Failed to fetch enquiry', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = async () => {
    setGenerating(true);
    try {
      await fetch('/api/datasheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiryId: id }),
      });
      fetchEnquiry(); // Refresh to show new PDF
    } catch (error) {
      console.error('Failed to generate PDF', error);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading enquiry details...</div>;
  }

  if (!enquiry) {
    return <div className="p-8 text-center text-slate-400">Enquiry not found.</div>;
  }

  const spec = enquiry.specs?.[0] || {};
  const selectedData = spec.selectedData || {};

  return (
    <div className="space-y-6">
      <div>
        <Link href="/enquiries" className="text-slate-400 hover:text-cyan text-sm flex items-center mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Enquiries
        </Link>
        <PageHeader
          title={`${enquiry.customerName} - ${enquiry.projectName}`}
          subtitle={`Ref: ${enquiry.enquiryReference || 'N/A'} • Created ${new Date(enquiry.createdAt).toLocaleDateString()}`}
          actions={
            <div className="flex gap-2">
              <button className="btn btn-outline"><Edit className="w-4 h-4 mr-2"/> Edit Specs</button>
              <button className="btn btn-danger btn-sm"><Trash2 className="w-4 h-4" /></button>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-engineering p-6">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-3 mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2 text-cyan" /> 
              Technical Specification
            </h3>
            
            <div className="bg-slate-900 rounded-md p-4 mb-6 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-xs block uppercase tracking-wider mb-1">Selected Motor Model</span>
                <span className="text-xl font-bold text-white">{spec.selectedModel || 'Custom Specification'}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 text-xs block uppercase tracking-wider mb-1">Motor Type</span>
                <span className="text-cyan font-medium">{spec.motorType?.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
              <div>
                <label className="text-slate-500 text-xs block mb-1">Power</label>
                <div className="text-slate-200 font-medium">{spec.powerKw || selectedData.powerKw || '-'} kW</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Voltage</label>
                <div className="text-slate-200 font-medium">{spec.voltage || selectedData.voltage || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Frequency</label>
                <div className="text-slate-200 font-medium">{spec.frequency || selectedData.frequency || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Poles</label>
                <div className="text-slate-200 font-medium">{spec.poleCount || selectedData.poleCount || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Speed</label>
                <div className="text-slate-200 font-medium">{selectedData.rpm ? `${selectedData.rpm} RPM` : '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Efficiency Class</label>
                <div className="text-slate-200 font-medium">{spec.efficiencyClass || selectedData.efficiencyClass || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Efficiency</label>
                <div className="text-slate-200 font-medium">{selectedData.efficiency ? `${selectedData.efficiency}%` : '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Power Factor</label>
                <div className="text-slate-200 font-medium">{selectedData.powerFactor || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Current</label>
                <div className="text-slate-200 font-medium">{selectedData.current ? `${selectedData.current} A` : '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Duty</label>
                <div className="text-slate-200 font-medium">{spec.duty || selectedData.duty || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Mounting</label>
                <div className="text-slate-200 font-medium">{spec.mounting || selectedData.mounting || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Protection</label>
                <div className="text-slate-200 font-medium">{spec.protection || selectedData.protection || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Cooling</label>
                <div className="text-slate-200 font-medium">{spec.cooling || selectedData.cooling || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Frame Size</label>
                <div className="text-slate-200 font-medium">{selectedData.frameSize || '-'}</div>
              </div>
              <div>
                <label className="text-slate-500 text-xs block mb-1">Weight</label>
                <div className="text-slate-200 font-medium">{selectedData.weight ? `${selectedData.weight} kg` : '-'}</div>
              </div>
            </div>

            {spec.remarks && (
              <div className="mt-6 pt-6 border-t border-slate-700">
                <label className="text-slate-500 text-xs block mb-2">Remarks</label>
                <div className="text-slate-300 text-sm bg-slate-800 p-3 rounded">{spec.remarks}</div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-engineering p-6 border-blueprint">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-3 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-cyan" /> 
              Datasheets
            </h3>
            
            <button 
              className="btn btn-primary w-full mb-6 glow-cyan flex justify-center"
              onClick={handleGeneratePDF}
              disabled={generating}
            >
              {generating ? 'Generating...' : 'Generate New PDF'}
            </button>

            <div className="space-y-3">
              {enquiry.datasheets?.length === 0 ? (
                <p className="text-slate-500 text-sm text-center">No datasheets generated yet.</p>
              ) : (
                enquiry.datasheets?.map((ds: any) => (
                  <div key={ds.id} className="bg-slate-800 p-3 rounded border border-slate-700 flex justify-between items-center group hover:border-cyan transition-colors">
                    <div>
                      <div className="text-sm font-medium text-slate-200">Rev {new Date(ds.generatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                      <div className="text-xs text-slate-500">{new Date(ds.generatedAt).toLocaleDateString()}</div>
                    </div>
                    <a href={ds.pdfUrl} download className="btn btn-ghost btn-sm text-cyan group-hover:bg-cyan/10">
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
