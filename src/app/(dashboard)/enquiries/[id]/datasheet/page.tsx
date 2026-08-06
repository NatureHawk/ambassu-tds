'use client';

import React, { useState, useEffect, useCallback, use, useRef } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { ArrowLeft, Save, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface EnquiryData {
  id: string;
  customerName: string;
  projectName: string;
  enquiryReference: string;
  specs: Array<{
    id: string;
    powerKw: number;
    voltage: string;
    frequency: string;
    poleCount: number;
    efficiencyClass: string;
    duty: string;
    mounting: string;
    protection: string;
    selectedModel: string;
    selectedData: any;
    reviewedData: any;
    reviewStatus: string;
  }>;
}

type FieldConfig = {
  key: string;
  label: string;
  required: boolean;
};

const FIELDS: FieldConfig[] = [
  { key: 'application', label: 'Application', required: false },
  { key: 'motorType', label: 'Type', required: true },
  { key: 'mounting', label: 'Mounting', required: true },
  { key: 'frameSize', label: 'Frame', required: true },
  { key: 'powerKw', label: 'Output (kw)', required: true },
  { key: 'poleSpeed', label: 'Pole/Syn. Speed (RPM)', required: true },
  { key: 'voltage', label: 'Voltage (V)', required: true },
  { key: 'frequency', label: 'Frequency (Hz)', required: true },
  { key: 'vfVariation', label: 'V&F Combined variation', required: false },
  { key: 'methodOfStarting', label: 'Method of starting', required: false },
  { key: 'cooling', label: 'Cooling', required: false },
  { key: 'protection', label: 'Protection', required: true },
  { key: 'ambientTempRise', label: 'Ambt temp(C) ; Temperature Rise', required: false },
  { key: 'torque', label: 'Full Load torque (Nm)', required: true },
  { key: 'current', label: 'Full Load Current (Amp)', required: true },
  { key: 'insulationClass', label: 'Insulation Class', required: false },
  { key: 'duty', label: 'Duty', required: true },
  { key: 'efficiency', label: '%Efficiency-Full', required: true },
  { key: 'powerFactor', label: 'Power Factor -Full', required: true },
  { key: 'stallTime', label: 'Stall Time (Cold/Hot) Secs', required: false },
  { key: 'gd2', label: 'Motor GD^2 Kg-m^2', required: false },
  { key: 'terminalBoxPos', label: 'Terminal box position', required: false },
  { key: 'shaft', label: 'Shaft', required: false },
  { key: 'connection', label: 'Connection', required: false },
  { key: 'noOfTerminals', label: 'No. of Terminals', required: false },
  { key: 'vibrationLimit', label: 'Vibration Limit', required: false },
  { key: 'noiseLimit', label: 'Noise Limit', required: false },
  { key: 'bearings', label: 'Bearings (DE) ; Bearings (NDE)', required: false },
];

export default function DatasheetReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  
  const [enquiry, setEnquiry] = useState<EnquiryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  
  const [autoData, setAutoData] = useState<Record<string, any>>({});
  const [reviewedData, setReviewedData] = useState<Record<string, any>>({});
  
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchEnquiry = useCallback(async () => {
    try {
      const res = await fetch(`/api/enquiries/${id}`);
      const data = await res.json();
      setEnquiry(data);
      
      const spec = data.specs?.[0];
      if (spec) {
        const sd = spec.selectedData || {};
        
        let eff = sd.efficiency || '';
        let pf = sd.powerFactor || '';
        
        if (!eff) {
          const effClass = (spec.efficiencyClass || sd.efficiencyClass || '').toUpperCase();
          if (effClass.includes('IE2')) { eff = '90 - 94%'; pf = '0.82 - 0.86'; }
          else if (effClass.includes('IE3')) { eff = '92 - 95%'; pf = '0.83 - 0.87'; }
          else if (effClass.includes('IE4')) { eff = '94 - 96%'; pf = '0.84 - 0.88'; }
        }

        // Compute Auto values
        const auto: Record<string, any> = {
          application: data.projectName || '-',
          motorType: spec.motorType === 'SQUIRREL_CAGE' ? 'Squirrel Cage' : spec.motorType === 'BRAKE_MOTOR' ? 'Brake Motor' : spec.motorType === 'SINGLE_PHASE' ? 'Single Phase' : spec.motorType === 'THREE_PHASE' ? 'Slip Ring' : 'Squirrel Cage',
          mounting: spec.mounting || sd.mounting || 'B3',
          frameSize: sd.frameSize || '',
          powerKw: spec.powerKw || sd.powerKw || '',
          poleSpeed: `${spec.poleCount || sd.poleCount || '-'} P / ${sd.rpm ? sd.rpm + ' RPM' : '-'}`,
          voltage: spec.voltage || sd.voltage || '415',
          frequency: spec.frequency || sd.frequency || '50',
          vfVariation: '±10%',
          methodOfStarting: '-',
          cooling: spec.cooling || sd.cooling || '-',
          protection: spec.protection || sd.protection || 'IP55',
          ambientTempRise: `${sd.ambientTemp || '50'}°C ; Temperature Rise: ${sd.tempRise || '70'}°C`,
          insulationClass: 'Class F',
          duty: spec.duty || sd.duty || 'S1',
          efficiency: eff,
          powerFactor: pf,
          stallTime: '-',
          gd2: sd.gd2 || '-',
          terminalBoxPos: sd.terminalBoxPos || 'Top',
          shaft: '-',
          connection: '-',
          noOfTerminals: sd.noOfTerminals || '6 power terminals',
          vibrationLimit: 'AS PER IS 12075',
          noiseLimit: 'AS PER IS 12065',
          bearings: sd.bearings || 'SKF/FAG',
        };

        // Compute Torque
        if (auto.powerKw && sd.rpm) {
          const power = parseFloat(auto.powerKw);
          const rpm = parseFloat(sd.rpm);
          auto.torque = Math.floor((9550 * power) / rpm);
        } else {
          auto.torque = sd.torque || '';
        }

        // Compute Current
        if (auto.powerKw && auto.voltage && auto.efficiency && auto.powerFactor) {
          const power = parseFloat(auto.powerKw);
          const v = parseFloat(auto.voltage);
          const effNum = parseFloat(auto.efficiency) / 100;
          const pfNum = parseFloat(auto.powerFactor);
          if (v && effNum && pfNum) {
            auto.current = Math.floor((power * 1000) / (Math.sqrt(3) * v * effNum * pfNum));
          } else {
            auto.current = sd.current || '';
          }
        } else {
          auto.current = sd.current || '';
        }

        setAutoData(auto);
        
        // Initialize reviewed data: if previously reviewed, use it. Otherwise start empty.
        setReviewedData(spec.reviewedData || {});
      }
    } catch (error) {
      console.error('Failed to fetch enquiry', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEnquiry();
  }, [fetchEnquiry]);

  const getValue = (key: string) => {
    if (reviewedData[key] !== undefined && reviewedData[key] !== '') {
      return reviewedData[key];
    }
    return autoData[key] || '';
  };

  const isEdited = (key: string) => {
    return reviewedData[key] !== undefined && reviewedData[key] !== '' && String(reviewedData[key]) !== String(autoData[key]);
  };

  const isMissing = (key: string, required: boolean) => {
    if (!required) return false;
    const v = getValue(key);
    return v === '' || v === null || v === undefined;
  };

  const missingFieldsCount = FIELDS.filter(f => isMissing(f.key, f.required)).length;

  const startEditing = (key: string) => {
    setEditingKey(key);
    setEditValue(String(getValue(key)));
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const commitEdit = (key: string) => {
    setReviewedData(prev => ({
      ...prev,
      [key]: editValue.trim()
    }));
    setEditingKey(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, key: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit(key);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setEditingKey(null);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      // Create a final merged object of autoData + reviewedData to send to the backend
      // so the PDF generator has a complete snapshot in reviewedData.
      const finalData: Record<string, any> = { ...autoData, ...reviewedData };
      
      const res = await fetch(`/api/enquiries/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_draft',
          reviewedData: finalData,
        }),
      });
      if (!res.ok) throw new Error('Failed to save draft');
      setSaveMsg('Draft saved successfully');
      setTimeout(() => setSaveMsg(''), 3000);
      fetchEnquiry();
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateFinal = async () => {
    if (missingFieldsCount > 0) {
      setErrorMsg('Please complete all required datasheet fields before generating the PDF.');
      return;
    }
    
    setGenerating(true);
    setErrorMsg('');
    try {
      // 1. Mark as REVIEWED and save final data
      const finalData: Record<string, any> = { ...autoData, ...reviewedData };
      const res1 = await fetch(`/api/enquiries/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mark_final',
          reviewedData: finalData,
        }),
      });
      if (!res1.ok) throw new Error('Failed to finalize review');

      // 2. Generate PDF
      const res2 = await fetch('/api/datasheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiryId: id }),
      });
      
      if (!res2.ok) {
        const d = await res2.json();
        throw new Error(d.error || 'Failed to generate PDF');
      }

      // 3. Redirect back to enquiry
      router.push(`/enquiries/${id}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to generate PDF');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-cyan" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/enquiries/${id}`} className="text-slate-400 hover:text-cyan text-sm flex items-center mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Enquiry
        </Link>
        <PageHeader
          title="Technical Datasheet Review"
          subtitle={`Verify and adjust values before final document generation for ${enquiry?.projectName}`}
          actions={
            <div className="flex gap-2">
              <button 
                onClick={handleSaveDraft} 
                disabled={saving || generating}
                className="btn btn-outline flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Draft
              </button>
              <button 
                onClick={handleGenerateFinal}
                disabled={generating || saving}
                className={`btn flex items-center gap-2 ${missingFieldsCount > 0 ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'btn-primary'}`}
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Generate Final PDF
              </button>
            </div>
          }
        />
      </div>

      <div className="card-engineering p-0 overflow-hidden">
        {errorMsg && (
          <div className="m-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}
        
        {saveMsg && (
          <div className="m-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>{saveMsg}</p>
          </div>
        )}

        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-800 border-b border-slate-700">
              <th className="p-4 font-bold text-slate-300 w-1/3">Parameter</th>
              <th className="p-4 font-bold text-slate-300 w-1/2">Value</th>
              <th className="p-4 font-bold text-slate-300 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((field) => {
              const isEdit = editingKey === field.key;
              const missing = isMissing(field.key, field.required);
              const edited = isEdited(field.key);
              
              return (
                <tr key={field.key} className={`border-b border-slate-700/50 hover:bg-slate-800/50 ${missing ? 'bg-red-500/5 border-red-500/20 hover:bg-red-500/10' : ''}`}>
                  <td className="p-4 text-slate-400 font-medium border-r border-slate-700/50">
                    {field.label} {field.required && <span className="text-red-400">*</span>}
                  </td>
                  <td 
                    className={`p-0 cursor-text group ${isEdit ? 'bg-cyan/5' : ''}`}
                    onClick={() => !isEdit && startEditing(field.key)}
                  >
                    {isEdit ? (
                      <input
                        ref={inputRef}
                        type="text"
                        className="w-full bg-transparent text-white px-4 py-3 outline-none focus:ring-2 focus:ring-inset focus:ring-cyan"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => commitEdit(field.key)}
                        onKeyDown={(e) => handleKeyDown(e, field.key)}
                      />
                    ) : (
                      <div className="w-full h-full px-4 py-3 text-slate-200">
                        {getValue(field.key) || <span className="text-slate-600 italic">Empty</span>}
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {edited ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Edited
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-700 text-slate-400">
                        Auto
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
