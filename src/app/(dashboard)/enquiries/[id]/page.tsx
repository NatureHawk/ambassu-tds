'use client';

import React, { useState, useEffect, use } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Download, Edit, ArrowLeft, FileText, Settings, Trash2, Ruler, X, Eye, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [enquiry, setEnquiry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generatingDWG, setGeneratingDWG] = useState(false);
  const [drawingError, setDrawingError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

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

  const handleGenerateDrawing = async () => {
    setGeneratingDWG(true);
    setDrawingError(null);
    try {
      const res = await fetch('/api/drawings/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiryId: id }),
      });
      const data = await res.json();

      if (!res.ok) {
        setDrawingError(data.error || 'Failed to generate drawing PDF');
        return;
      }

      // Show preview
      if (data.pdfUrl) {
        setPreviewUrl(data.pdfUrl);
        setShowPreview(true);
      }

      fetchEnquiry();
    } catch (error) {
      console.error('Failed to generate drawing PDF', error);
      setDrawingError('Failed to generate drawing PDF');
    } finally {
      setGeneratingDWG(false);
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
          {/* Generate PDFs Card */}
          <div className="card-engineering p-6 border-blueprint">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-3 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-cyan" /> 
              Documents
            </h3>
            
            {/* Review Technical Datasheet */}
            <button 
              className="btn btn-primary w-full mb-3 glow-cyan flex justify-center items-center gap-2"
              onClick={() => router.push(`/enquiries/${id}/datasheet`)}
            >
              <FileText className="w-4 h-4" />
              Review Technical Datasheet
            </button>

            {/* Generate Drawing PDF */}
            <button 
              className="btn w-full mb-4 flex justify-center items-center gap-2 bg-[#1a3a5c] hover:bg-[#1e4a6e] text-cyan border border-cyan/30 hover:border-cyan/50 transition-all"
              onClick={handleGenerateDrawing}
              disabled={generatingDWG}
            >
              <Ruler className="w-4 h-4" />
              {generatingDWG ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Drawing PDF'
              )}
            </button>

            {/* Drawing Error */}
            {drawingError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2">
                <Trash2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <div>
                  <p>{drawingError}</p>
                  <button 
                    onClick={() => setDrawingError(null)} 
                    className="text-red-300 hover:text-red-200 mt-1 underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Technical Datasheets List */}
            {enquiry.datasheets?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="w-3 h-3" /> Technical Datasheets
                </p>
                <div className="space-y-2">
                  {enquiry.datasheets?.map((ds: any) => (
                    <div key={ds.id} className="bg-slate-800 p-3 rounded border border-slate-700 flex justify-between items-center group hover:border-cyan transition-colors">
                      <div>
                        <div className="text-sm font-medium text-slate-200">TDS Rev {new Date(ds.generatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        <div className="text-xs text-slate-500">{new Date(ds.generatedAt).toLocaleDateString()}</div>
                      </div>
                      <a href={ds.pdfUrl} download className="btn btn-ghost btn-sm text-cyan group-hover:bg-cyan/10">
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Drawings List */}
            {enquiry.drawings?.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Ruler className="w-3 h-3" /> Drawing PDFs
                </p>
                <div className="space-y-2">
                  {enquiry.drawings?.map((dwg: any) => (
                    <div key={dwg.id} className="bg-slate-800 p-3 rounded border border-[#1a3a5c] flex justify-between items-center group hover:border-cyan transition-colors">
                      <div>
                        <div className="text-sm font-medium text-slate-200">
                          DWG {dwg.frameSize || ''} {new Date(dwg.generatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                        <div className="text-xs text-slate-500">{new Date(dwg.generatedAt).toLocaleDateString()}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setPreviewUrl(dwg.pdfUrl);
                            setShowPreview(true);
                          }}
                          className="btn btn-ghost btn-sm text-slate-400 hover:text-cyan"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a href={dwg.pdfUrl} download className="btn btn-ghost btn-sm text-cyan group-hover:bg-cyan/10">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(!enquiry.datasheets?.length && !enquiry.drawings?.length) && (
              <p className="text-slate-500 text-sm text-center">No documents generated yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Drawing Preview Modal */}
      {showPreview && previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-[90vw] h-[90vh] max-w-5xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20">
                  <Ruler className="w-4 h-4 text-cyan" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">Drawing PDF Preview</h3>
                  <p className="text-xs text-slate-500">Verify the drawing before exporting</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewUrl}
                  download
                  className="btn btn-primary btn-sm flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button
                  onClick={() => {
                    setShowPreview(false);
                    setPreviewUrl(null);
                  }}
                  className="btn btn-ghost btn-sm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {/* PDF Embed */}
            <div className="flex-1 bg-slate-950">
              <iframe
                src={previewUrl}
                className="w-full h-full border-0"
                title="Drawing PDF Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
