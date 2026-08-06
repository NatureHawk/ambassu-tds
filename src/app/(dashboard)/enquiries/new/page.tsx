'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useRouter } from 'next/navigation';
import { Save, Search, CheckCircle, FileText, ChevronRight, ChevronLeft, Calculator } from 'lucide-react';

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
    motorType: 'SQUIRREL_CAGE',
    powerKw: '',
    voltage: '415',
    frequency: '50',
    poleCount: '',
    efficiencyClass: 'IE2',
    duty: 'S1',
    mounting: 'B3',
    cooling: 'IC411',
    protection: 'IP55',
    terminalBoxPos: '',
    noOfTerminals: '',
    bearings: '',
    customTorque: '',
    customCurrent: '',
    remarks: '',
  });

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedMotor, setSelectedMotor] = useState<any>(null);

  // Pricing State
  const [pricingRules, setPricingRules] = useState<Record<string, any[]>>({});
  const [selectedRules, setSelectedRules] = useState<Record<string, any>>({});
  
  useEffect(() => {
    // Fetch pricing rules once on mount
    fetch('/api/pricing-rules')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setPricingRules(data);
      })
      .catch(console.error);
  }, []);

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
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const toggleRule = (rule: any) => {
    setSelectedRules(prev => {
      const newRules = { ...prev };
      if (newRules[rule.id]) {
        delete newRules[rule.id];
      } else {
        newRules[rule.id] = rule;
      }
      return newRules;
    });
  };

  const calculatePrice = () => {
    if (!selectedMotor?.listPrice) return { base: 0, percentageAdditions: 0, fixedAdditions: 0, total: 0 };
    
    const base = selectedMotor.listPrice;
    let percentageTotal = 0;
    let fixedAdditions = 0;
    
    Object.values(selectedRules).forEach((rule: any) => {
      if (rule.ruleType === 'PERCENTAGE' && rule.value) {
        percentageTotal += rule.value;
      } else if (rule.ruleType === 'FIXED_AMOUNT' && rule.value) {
        fixedAdditions += rule.value;
      }
    });
    
    const percentageAdditions = base * (percentageTotal / 100);
    const total = base + percentageAdditions + fixedAdditions;
    
    return { base, percentageAdditions, fixedAdditions, total };
  };
  
  const priceData = calculatePrice();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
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
            selectedData: selectedMotor ? {
              ...selectedMotor,
              terminalBoxPos: specs.terminalBoxPos,
              noOfTerminals: specs.noOfTerminals,
              bearings: specs.bearings,
              customTorque: specs.customTorque,
              customCurrent: specs.customCurrent,
              pricing: {
                basePrice: priceData.base,
                finalPrice: priceData.total,
                appliedRules: Object.values(selectedRules),
              }
            } : null,
          }
        }),
      });
      
      const newEnquiry = await eqRes.json();
      
      if (!eqRes.ok) {
        throw new Error(newEnquiry.error || 'Failed to create enquiry');
      }
      
      if (newEnquiry.id) {
        // Mock datasheet generation for now
        await fetch('/api/datasheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enquiryId: newEnquiry.id }),
        });
        
        router.push(`/enquiries/${newEnquiry.id}`);
      }
    } catch (error) {
      console.error('Failed to save enquiry', error);
      alert(error instanceof Error ? error.message : 'Failed to save enquiry');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format currency
  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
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
            { step: 4, label: 'Price Estimator' },
            { step: 5, label: 'Review & Finalize' },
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
              {i < 4 && (
                <div className={`step-line ${currentStep > s.step ? 'step-line-completed' : ''} ${currentStep === s.step ? 'step-line-active' : ''}`} style={{ width: '100%' }} />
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
                  <option value="SQUIRREL_CAGE">Squirrel Cage</option>
                  <option value="BRAKE_MOTOR">Brake Motor</option>
                  <option value="SINGLE_PHASE">Single Phase</option>
                  <option value="THREE_PHASE">Slip Ring</option>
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
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Terminal Box Pos</label>
                <input type="text" className="input-engineering" value={specs.terminalBoxPos} onChange={e => setSpecs({...specs, terminalBoxPos: e.target.value})} placeholder="Default: Top" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">No. of Terminals</label>
                <input type="text" className="input-engineering" value={specs.noOfTerminals} onChange={e => setSpecs({...specs, noOfTerminals: e.target.value})} placeholder="Default: 6 power terminals" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Bearings</label>
                <input type="text" className="input-engineering" value={specs.bearings} onChange={e => setSpecs({...specs, bearings: e.target.value})} placeholder="Default: SKF/FAG" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Override Torque (Nm)</label>
                <input type="number" className="input-engineering" value={specs.customTorque} onChange={e => setSpecs({...specs, customTorque: e.target.value})} placeholder="Auto-calculated" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Override Current (A)</label>
                <input type="number" className="input-engineering" value={specs.customCurrent} onChange={e => setSpecs({...specs, customCurrent: e.target.value})} placeholder="Auto-calculated" />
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
                        <div className="text-xs text-slate-500">List Price</div>
                        <div className="text-sm font-medium text-cyan">{rec.listPrice ? formatINR(rec.listPrice) : 'N/A'}</div>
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
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan" /> 
              Price Estimator
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Rules Selection */}
              <div className="lg:col-span-2 space-y-6">
                {!selectedMotor?.listPrice && (
                  <div className="bg-warning/10 border border-warning text-warning p-4 rounded-md text-sm">
                    Warning: The selected motor does not have a base list price. Pricing rules cannot be accurately calculated.
                  </div>
                )}
                
                {Object.entries(pricingRules).map(([category, rules]) => (
                  <div key={category} className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
                    <div className="bg-slate-900 px-4 py-3 border-b border-slate-700 font-semibold text-slate-200 flex justify-between items-center">
                      {category} Extras
                      <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-1 rounded">{rules.length} rules</span>
                    </div>
                    <div className="divide-y divide-slate-700 max-h-[300px] overflow-y-auto">
                      {rules.map((rule: any) => (
                        <label key={rule.id} className="flex items-start gap-3 p-4 hover:bg-slate-750 cursor-pointer transition-colors">
                          <input 
                            type="checkbox" 
                            className="mt-1 w-4 h-4 rounded border-slate-500 text-cyan focus:ring-cyan bg-slate-900"
                            checked={!!selectedRules[rule.id]}
                            onChange={() => toggleRule(rule)}
                          />
                          <div className="flex-1">
                            <div className="font-medium text-sm text-slate-200">{rule.ruleName}</div>
                            {rule.description && <div className="text-xs text-slate-400 mt-1">{rule.description}</div>}
                          </div>
                          <div className="text-sm font-mono font-medium text-cyan bg-cyan/10 px-2 py-1 rounded">
                            {rule.ruleType === 'PERCENTAGE' ? `+${rule.value}%` : 
                             rule.ruleType === 'FIXED_AMOUNT' ? `+₹${rule.value}` : 
                             rule.ruleType === 'MULTIPLIER' ? `x${rule.value}` : 'On Request'}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Engineering Invoice Sidebar */}
              <div className="bg-slate-900 border border-cyan/30 rounded-lg p-5 sticky top-6 shadow-[0_0_15px_rgba(0,229,255,0.05)]">
                <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">Estimate Breakdown</h4>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Base Price (List)</span>
                    <span className="text-slate-200 font-medium">{formatINR(priceData.base)}</span>
                  </div>
                  
                  {Object.values(selectedRules).length > 0 && (
                    <div className="pt-2 border-t border-slate-800 border-dashed">
                      <div className="text-xs text-cyan mb-2 font-medium">Applied Extras:</div>
                      {Object.values(selectedRules).map((r: any) => (
                        <div key={r.id} className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400 truncate pr-2" title={r.ruleName}>{r.ruleName}</span>
                          <span className="text-slate-300 whitespace-nowrap">
                            {r.ruleType === 'PERCENTAGE' ? `+${r.value}%` : `+₹${r.value}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {priceData.percentageAdditions > 0 && (
                    <div className="flex justify-between text-sm text-slate-300 pt-2 border-t border-slate-800 border-dashed">
                      <span>Percentage Extras</span>
                      <span>+{formatINR(priceData.percentageAdditions)}</span>
                    </div>
                  )}
                  
                  {priceData.fixedAdditions > 0 && (
                    <div className="flex justify-between text-sm text-slate-300">
                      <span>Fixed Amount Extras</span>
                      <span>+{formatINR(priceData.fixedAdditions)}</span>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t border-cyan/30 flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-200">Total Estimate</span>
                  <span className="text-2xl font-bold text-cyan transition-all duration-300 glow-cyan">{formatINR(priceData.total)}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 text-right">
                  * Prices are estimates based on catalog rules and exclude taxes/shipping.
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 5 && (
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
              
              <div className="mb-6">
                <h4 className="text-sm font-bold text-cyan mb-3 uppercase tracking-wider">Motor Specification</h4>
                {selectedMotor && (
                  <div className="mb-4 bg-slate-900 p-3 rounded-md border border-slate-700 flex justify-between items-center">
                    <div>
                      Selected Model: <span className="font-bold text-white">{selectedMotor.model}</span>
                    </div>
                    <div className="text-sm bg-cyan/10 text-cyan px-2 py-1 rounded font-mono font-bold">
                      {formatINR(priceData.total)}
                    </div>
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
              
              {Object.values(selectedRules).length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-cyan mb-3 uppercase tracking-wider">Included Extras</h4>
                  <div className="flex gap-2 flex-wrap">
                    {Object.values(selectedRules).map((r: any) => (
                      <span key={r.id} className="text-xs bg-slate-900 border border-slate-700 text-slate-300 px-2 py-1 rounded">
                        {r.ruleName}
                      </span>
                    ))}
                  </div>
                </div>
              )}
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
          
          {currentStep < 5 ? (
            <button 
              className="btn btn-primary" 
              onClick={handleNextStep}
              disabled={currentStep === 1 && (!enquiry.customerName || !enquiry.projectName) || (currentStep === 3 && !selectedMotor)}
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
