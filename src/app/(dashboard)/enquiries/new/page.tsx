'use client';

import React, { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useRouter } from 'next/navigation';
import { Save, Search, CheckCircle, FileText, ChevronRight, ChevronLeft } from 'lucide-react';

export default function NewEnquiryPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Form State
  const [enquiry, setEnquiry] = useState({
    customerName: '',
    projectName: '',
    enquiryReference: '',
  });
  
  const [specs, setSpecs] = useState({
    motorType: 'THREE_PHASE',
    powerKw: '',
    voltage: '415',
    frequency: '50',
    poleCount: '',
    efficiencyClass: 'IE2',
    duty: 'S1',
    mounting: 'B3',
    cooling: 'IC411',
    protection: 'IP55',
    remarks: '',
  });

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedMotor, setSelectedMotor] = useState<any>(null);

  const fetchRecommendations = async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...specs,
          powerKw: specs.powerKw ? parseFloat(specs.powerKw) : undefined,
          poleCount: specs.poleCount ? parseInt(specs.poleCount) : undefined,
        }),
      });
      const json = await res.json();
      setRecommendations(json.data || []);
    } catch (error) {
      console.error('Failed to get recommendations', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep === 2) {
      fetchRecommendations();
    }
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // 1. Create Enquiry
      const eqRes = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...enquiry,
          specs: {
            ...specs,
            powerKw: specs.powerKw ? parseFloat(specs.powerKw) : null,
            poleCount: specs.poleCount ? parseInt(specs.poleCount) : null,
            selectedModel: selectedMotor?.model || null,
            selectedData: selectedMotor || null,
          }
        }),
      });
      
      const newEnquiry = await eqRes.json();
      
      if (newEnquiry.id) {
        // 2. Generate PDF
        await fetch('/api/datasheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enquiryId: newEnquiry.id }),
        });
        
        router.push(`/enquiries/${newEnquiry.id}`);
      }
    } catch (error) {
      console.error('Failed to save enquiry', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader 
        title="New Technical Enquiry" 
        subtitle="Create a new motor specification and generate datasheet"
      />

      {/* Stepper */}
      <div className="card-engineering p-6 mb-8">
        <div className="flex items-center justify-between">
          {[
            { step: 1, label: 'Client Details' },
            { step: 2, label: 'Specifications' },
            { step: 3, label: 'Recommendations' },
            { step: 4, label: 'Review & Finalize' },
          ].map((s, i) => (
            <React.Fragment key={s.step}>
              <div className="flex flex-col items-center relative z-10 w-24">
                <div className={`step-dot ${
                  currentStep === s.step ? 'step-dot-active' : 
                  currentStep > s.step ? 'step-dot-completed' : ''
                }`}>
                  {currentStep > s.step ? <CheckCircle className="w-4 h-4" /> : s.step}
                </div>
                <div className="mt-2 text-xs font-medium text-slate-400 text-center">{s.label}</div>
              </div>
              {i < 3 && (
                <div className={`step-line ${currentStep > s.step ? 'step-line-completed' : ''} ${currentStep === s.step ? 'step-line-active' : ''}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="card-engineering p-6">
        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2 mb-4">Client & Project Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Customer Name *</label>
                <input 
                  type="text" 
                  className="input-engineering" 
                  value={enquiry.customerName}
                  onChange={e => setEnquiry({...enquiry, customerName: e.target.value})}
                  placeholder="e.g. Acme Corporation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Project Name *</label>
                <input 
                  type="text" 
                  className="input-engineering" 
                  value={enquiry.projectName}
                  onChange={e => setEnquiry({...enquiry, projectName: e.target.value})}
                  placeholder="e.g. Pump Station Upgrade"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-1">Enquiry Reference (Optional)</label>
                <input 
                  type="text" 
                  className="input-engineering" 
                  value={enquiry.enquiryReference}
                  onChange={e => setEnquiry({...enquiry, enquiryReference: e.target.value})}
                  placeholder="e.g. REF-2026-05"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2">Technical Specifications</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Motor Type</label>
                <select className="input-engineering" value={specs.motorType} onChange={e => setSpecs({...specs, motorType: e.target.value})}>
                  <option value="THREE_PHASE">3-Phase Induction</option>
                  <option value="BRAKE_MOTOR">Brake Motor</option>
                  <option value="SINGLE_PHASE">Single Phase</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Power (kW)</label>
                <input type="number" step="0.1" className="input-engineering" value={specs.powerKw} onChange={e => setSpecs({...specs, powerKw: e.target.value})} placeholder="e.g. 15.0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Poles</label>
                <select className="input-engineering" value={specs.poleCount} onChange={e => setSpecs({...specs, poleCount: e.target.value})}>
                  <option value="">Any</option>
                  <option value="2">2 Pole (3000 RPM)</option>
                  <option value="4">4 Pole (1500 RPM)</option>
                  <option value="6">6 Pole (1000 RPM)</option>
                  <option value="8">8 Pole (750 RPM)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Voltage</label>
                <input type="text" className="input-engineering" value={specs.voltage} onChange={e => setSpecs({...specs, voltage: e.target.value})} placeholder="e.g. 415V" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Frequency</label>
                <input type="text" className="input-engineering" value={specs.frequency} onChange={e => setSpecs({...specs, frequency: e.target.value})} placeholder="e.g. 50Hz" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Efficiency Class</label>
                <select className="input-engineering" value={specs.efficiencyClass} onChange={e => setSpecs({...specs, efficiencyClass: e.target.value})}>
                  <option value="IE2">IE2 (High)</option>
                  <option value="IE3">IE3 (Premium)</option>
                  <option value="IE4">IE4 (Super Premium)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Mounting</label>
                <select className="input-engineering" value={specs.mounting} onChange={e => setSpecs({...specs, mounting: e.target.value})}>
                  <option value="B3">B3 (Foot)</option>
                  <option value="B5">B5 (Flange)</option>
                  <option value="B35">B35 (Foot + Flange)</option>
                  <option value="V1">V1 (Vertical)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Protection</label>
                <select className="input-engineering" value={specs.protection} onChange={e => setSpecs({...specs, protection: e.target.value})}>
                  <option value="IP55">IP55</option>
                  <option value="IP56">IP56</option>
                  <option value="IP65">IP65</option>
                  <option value="IP66">IP66</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Cooling</label>
                <input type="text" className="input-engineering" value={specs.cooling} onChange={e => setSpecs({...specs, cooling: e.target.value})} placeholder="e.g. IC411" />
              </div>
              
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-400 mb-1">Special Remarks</label>
                <textarea 
                  className="input-engineering h-20" 
                  value={specs.remarks}
                  onChange={e => setSpecs({...specs, remarks: e.target.value})}
                  placeholder="Any special requirements..."
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2">Matching Catalog Motors</h3>
            
            {isSearching ? (
              <div className="py-12 text-center text-slate-400">
                <Search className="w-8 h-8 animate-pulse text-cyan mx-auto mb-4" />
                <p>Searching Ambassu motor catalog...</p>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="py-12 text-center text-slate-400 bg-slate-800 rounded-lg border border-slate-700">
                <p>No exact matches found. You can proceed with a custom specification.</p>
                <button className="btn btn-outline mt-4" onClick={() => handleNextStep()}>Proceed with Custom Spec</button>
              </div>
            ) : (
              <div className="space-y-4">
                {recommendations.map((rec, i) => (
                  <div 
                    key={rec.id} 
                    className={`p-4 rounded-lg border ${selectedMotor?.id === rec.id ? 'border-cyan bg-[#00e5ff0a]' : 'border-slate-700 bg-slate-800'} hover:border-slate-500 cursor-pointer transition-colors`}
                    onClick={() => setSelectedMotor(rec)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-lg font-bold text-slate-200">{rec.model}</h4>
                        <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded">{rec.seriesName} Series</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-xl font-mono text-cyan">{rec.matchScore}% Match</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 mt-4">
                      <div className="bg-slate-900 p-2 rounded">
                        <div className="text-xs text-slate-500">Power</div>
                        <div className="text-sm font-medium text-slate-300">{rec.powerKw} kW</div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded">
                        <div className="text-xs text-slate-500">Speed</div>
                        <div className="text-sm font-medium text-slate-300">{rec.rpm || '-'} RPM</div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded">
                        <div className="text-xs text-slate-500">Frame</div>
                        <div className="text-sm font-medium text-slate-300">{rec.frameSize || '-'}</div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded">
                        <div className="text-xs text-slate-500">Weight</div>
                        <div className="text-sm font-medium text-slate-300">{rec.weight || '-'} kg</div>
                      </div>
                    </div>
                    
                    {rec.matchReasons.length > 0 && (
                      <div className="mt-3 text-xs text-success flex gap-2 flex-wrap">
                        {rec.matchReasons.map((r: string, idx: number) => (
                          <span key={idx} className="bg-success/10 px-2 py-0.5 rounded flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" /> {r}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2">Final Review</h3>
            <p className="text-sm text-slate-400">Review the final specification. These values will be printed on the generated PDF datasheet.</p>
            
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-5">
              <div className="mb-6">
                <h4 className="text-sm font-bold text-cyan mb-3 uppercase tracking-wider">Client</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div><span className="text-slate-500 text-xs block">Customer</span>{enquiry.customerName}</div>
                  <div><span className="text-slate-500 text-xs block">Project</span>{enquiry.projectName}</div>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-bold text-cyan mb-3 uppercase tracking-wider">Motor Specification</h4>
                {selectedMotor && (
                  <div className="mb-4 bg-slate-900 p-3 rounded-md border border-slate-700">
                    Selected Model: <span className="font-bold text-white">{selectedMotor.model}</span>
                  </div>
                )}
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-2">
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Power</span>{specs.powerKw || selectedMotor?.powerKw || '-'} kW</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Voltage</span>{specs.voltage || selectedMotor?.voltage || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Frequency</span>{specs.frequency || selectedMotor?.frequency || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Poles</span>{specs.poleCount || selectedMotor?.poleCount || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Efficiency Class</span>{specs.efficiencyClass || selectedMotor?.efficiencyClass || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Duty</span>{specs.duty || selectedMotor?.duty || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Mounting</span>{specs.mounting || selectedMotor?.mounting || '-'}</div>
                  <div className="border-b border-slate-700 pb-2"><span className="text-slate-500 text-xs block">Protection</span>{specs.protection || selectedMotor?.protection || '-'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-4 border-t border-slate-700 flex justify-between">
          <button 
            className="btn btn-outline" 
            onClick={() => setCurrentStep(prev => prev - 1)}
            disabled={currentStep === 1 || isSubmitting}
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </button>
          
          {currentStep < 4 ? (
            <button 
              className="btn btn-primary" 
              onClick={handleNextStep}
              disabled={currentStep === 1 && (!enquiry.customerName || !enquiry.projectName)}
            >
              Next Step <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          ) : (
            <button 
              className="btn btn-primary glow-cyan" 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Generating...' : (
                <><Save className="w-4 h-4 mr-2" /> Save & Generate Datasheet</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
