'use client';

import React, { useState, useEffect, useCallback } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Calculator, Search, ChevronDown, ChevronUp, RotateCcw, IndianRupee } from 'lucide-react';

interface PricingRule {
  id: string;
  category: string;
  section: string;
  ruleName: string;
  ruleType: string;
  value: number | null;
  unit: string | null;
  applicability: string | null;
  description: string | null;
}

interface Motor {
  id: string;
  model: string;
  seriesName: string;
  powerKw: number;
  powerHp: number | null;
  poleCount: number;
  frameSize: string;
  listPrice: number;
  efficiencyClass: string;
  motorCategory: string | null;
  voltage: string;
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  ELECTRICAL: { label: 'Electrical', color: '#fbbf24' },
  MECHANICAL: { label: 'Mechanical', color: '#60a5fa' },
  ACCESSORIES: { label: 'Accessories', color: '#a78bfa' },
  SPECIAL: { label: 'Special', color: '#f472b6' },
  TESTING: { label: 'Testing', color: '#34d399' },
};

export default function PriceEstimatorPage() {
  // Motor search
  const [motorType, setMotorType] = useState('THREE_PHASE');
  const [powerKw, setPowerKw] = useState('');
  const [poleCount, setPoleCount] = useState('');
  const [efficiencyClass, setEfficiencyClass] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Motor[]>([]);
  const [selectedMotor, setSelectedMotor] = useState<Motor | null>(null);

  // Pricing
  const [pricingRules, setPricingRules] = useState<Record<string, PricingRule[]>>({});
  const [selectedRules, setSelectedRules] = useState<Record<string, PricingRule>>({});
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/pricing-rules')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setPricingRules(data);
          // Expand all categories by default
          const expanded: Record<string, boolean> = {};
          Object.keys(data).forEach(k => { expanded[k] = true; });
          setExpandedCategories(expanded);
        }
      })
      .catch(console.error);
  }, []);

  const searchMotors = useCallback(async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motorType,
          powerKw: powerKw ? parseFloat(powerKw) : undefined,
          poleCount: poleCount ? parseInt(poleCount) : undefined,
          efficiencyClass: efficiencyClass || undefined,
        }),
      });
      const json = await res.json();
      setResults(json.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  }, [motorType, powerKw, poleCount, efficiencyClass]);

  const toggleRule = (rule: PricingRule) => {
    setSelectedRules(prev => {
      const next = { ...prev };
      if (next[rule.id]) delete next[rule.id];
      else next[rule.id] = rule;
      return next;
    });
  };

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const resetAll = () => {
    setSelectedMotor(null);
    setSelectedRules({});
    setResults([]);
    setPowerKw('');
    setPoleCount('');
    setEfficiencyClass('');
  };

  // Price calculation
  const basePrice = selectedMotor?.listPrice ?? 0;
  let percentageTotal = 0;
  let fixedTotal = 0;
  Object.values(selectedRules).forEach(r => {
    if (r.ruleType === 'PERCENTAGE' && r.value) percentageTotal += r.value;
    else if (r.ruleType === 'FIXED_AMOUNT' && r.value) fixedTotal += r.value;
  });
  const percentageAdditions = basePrice * (percentageTotal / 100);
  const totalPrice = basePrice + percentageAdditions + fixedTotal;

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <PageHeader
        title="Quick Price Estimator"
        subtitle="Instantly estimate motor pricing with cash extras — no enquiry needed"
        actions={
          <button className="btn btn-outline" onClick={resetAll}>
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Motor Selection + Rules */}
        <div className="lg:col-span-8 space-y-6">

          {/* Motor Search Card */}
          <div className="card-engineering p-5">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan" /> Find Motor
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <select className="input-engineering text-sm" value={motorType} onChange={e => setMotorType(e.target.value)}>
                <option value="THREE_PHASE">3-Phase</option>
                <option value="BRAKE_MOTOR">Brake Motor</option>
                <option value="SINGLE_PHASE">Single Phase</option>
              </select>
              <input
                type="number"
                step="0.1"
                className="input-engineering text-sm"
                placeholder="kW"
                value={powerKw}
                onChange={e => setPowerKw(e.target.value)}
              />
              <select className="input-engineering text-sm" value={poleCount} onChange={e => setPoleCount(e.target.value)}>
                <option value="">Any Poles</option>
                <option value="2">2 Pole</option>
                <option value="4">4 Pole</option>
                <option value="6">6 Pole</option>
                <option value="8">8 Pole</option>
              </select>
              <select className="input-engineering text-sm" value={efficiencyClass} onChange={e => setEfficiencyClass(e.target.value)}>
                <option value="">Any Class</option>
                <option value="IE2">IE2</option>
                <option value="IE3">IE3</option>
                <option value="IE4">IE4</option>
              </select>
              <button className="btn btn-primary text-sm" onClick={searchMotors} disabled={isSearching}>
                {isSearching ? 'Searching…' : 'Search'}
              </button>
            </div>

            {/* Results */}
            {results.length > 0 && (
              <div className="mt-4 max-h-[280px] overflow-y-auto border border-slate-700 rounded-lg divide-y divide-slate-700">
                {results.map(m => (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMotor(m)}
                    className={`flex items-center justify-between p-3 cursor-pointer transition-colors ${
                      selectedMotor?.id === m.id
                        ? 'bg-cyan/5 border-l-2 border-l-cyan'
                        : 'hover:bg-slate-800/50 border-l-2 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <span className="font-semibold text-sm text-slate-200">{m.frameSize || m.model}</span>
                        <span className="text-xs text-slate-500 ml-2">{m.seriesName}</span>
                      </div>
                      <span className="text-xs bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{m.efficiencyClass}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span>{m.powerKw} kW</span>
                      <span>{m.poleCount}P</span>
                      <span className="font-mono font-bold text-cyan text-sm">
                        {m.listPrice ? formatINR(m.listPrice) : '—'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {results.length === 0 && !isSearching && powerKw && (
              <p className="text-sm text-slate-500 mt-3">No results yet. Click Search to find matching motors.</p>
            )}
          </div>

          {/* Pricing Rules */}
          {selectedMotor && (
            <div className="card-engineering p-5">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-cyan" /> Cash Extras
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Select any applicable extras below. Pricing adjusts instantly.
              </p>

              <div className="space-y-3">
                {Object.entries(pricingRules).map(([category, rules]) => {
                  const meta = CATEGORY_LABELS[category] || { label: category, color: '#94a3b8' };
                  const isExpanded = expandedCategories[category] ?? true;
                  const selectedCount = rules.filter(r => selectedRules[r.id]).length;
                  return (
                    <div key={category} className="border border-slate-700 rounded-lg overflow-hidden">
                      <button
                        onClick={() => toggleCategory(category)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-slate-800 hover:bg-slate-750 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: meta.color }} />
                          <span className="font-semibold text-sm text-slate-200">{meta.label}</span>
                          <span className="text-xs text-slate-500">{rules.length} rules</span>
                          {selectedCount > 0 && (
                            <span className="text-[10px] bg-cyan/20 text-cyan px-1.5 py-0.5 rounded-full font-medium">
                              {selectedCount} selected
                            </span>
                          )}
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                      </button>
                      {isExpanded && (
                        <div className="divide-y divide-slate-700/50">
                          {rules.map(rule => (
                            <label
                              key={rule.id}
                              className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                                selectedRules[rule.id] ? 'bg-cyan/5' : 'hover:bg-slate-800/50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="w-4 h-4 rounded border-slate-600 text-cyan focus:ring-cyan bg-slate-900 flex-shrink-0"
                                checked={!!selectedRules[rule.id]}
                                onChange={() => toggleRule(rule)}
                              />
                              <div className="flex-1 min-w-0">
                                <span className="text-sm text-slate-300">{rule.ruleName}</span>
                                {rule.description && (
                                  <span className="block text-[11px] text-slate-500 mt-0.5 truncate">{rule.description}</span>
                                )}
                              </div>
                              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded flex-shrink-0" style={{
                                color: meta.color,
                                backgroundColor: `${meta.color}15`,
                              }}>
                                {rule.ruleType === 'PERCENTAGE' ? `+${rule.value}%`
                                  : rule.ruleType === 'FIXED_AMOUNT' ? `+₹${rule.value?.toLocaleString('en-IN')}`
                                  : rule.ruleType === 'MULTIPLIER' ? `×${rule.value}`
                                  : 'On Request'}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Price Summary — sticky */}
        <div className="lg:col-span-4">
          <div className="card-engineering p-0 overflow-hidden sticky top-6 border-cyan/20 shadow-[0_0_20px_rgba(0,229,255,0.04)]">
            {/* Header */}
            <div className="bg-gradient-to-r from-cyan/10 to-transparent px-5 py-4 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-cyan" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Price Estimate</h3>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* Selected Motor Info */}
              {selectedMotor ? (
                <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                  <div className="text-xs text-slate-500 mb-1">Selected Motor</div>
                  <div className="font-semibold text-slate-200">{selectedMotor.frameSize || selectedMotor.model}</div>
                  <div className="text-xs text-slate-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    <span>{selectedMotor.seriesName}</span>
                    <span>{selectedMotor.powerKw} kW</span>
                    <span>{selectedMotor.poleCount}P</span>
                    <span>{selectedMotor.efficiencyClass}</span>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-800/50 rounded-lg p-4 border border-dashed border-slate-700 text-center">
                  <p className="text-sm text-slate-500">Search and select a motor to start estimating</p>
                </div>
              )}

              {/* Base Price */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Base List Price</span>
                <span className="text-slate-200 font-mono font-medium">{basePrice > 0 ? formatINR(basePrice) : '—'}</span>
              </div>

              {/* Applied extras breakdown */}
              {Object.keys(selectedRules).length > 0 && (
                <div className="space-y-1 pt-2 border-t border-dashed border-slate-700">
                  <div className="text-[11px] text-cyan font-semibold uppercase tracking-wider mb-1">Applied Extras</div>
                  {Object.values(selectedRules).map(r => (
                    <div key={r.id} className="flex justify-between text-xs">
                      <span className="text-slate-400 truncate pr-2">{r.ruleName}</span>
                      <span className="text-slate-300 whitespace-nowrap font-mono">
                        {r.ruleType === 'PERCENTAGE' ? `+${r.value}%` : `+₹${r.value?.toLocaleString('en-IN')}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Subtotals */}
              {(percentageAdditions > 0 || fixedTotal > 0) && (
                <div className="space-y-2 pt-2 border-t border-dashed border-slate-700 text-sm">
                  {percentageAdditions > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">% Extras ({percentageTotal}%)</span>
                      <span className="text-slate-300 font-mono">+{formatINR(percentageAdditions)}</span>
                    </div>
                  )}
                  {fixedTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fixed Extras</span>
                      <span className="text-slate-300 font-mono">+{formatINR(fixedTotal)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Total */}
              <div className="pt-4 border-t border-cyan/30">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-300">Estimated Total</span>
                  <span className={`text-2xl font-bold font-mono transition-all duration-300 ${totalPrice > 0 ? 'text-cyan glow-cyan' : 'text-slate-600'}`}>
                    {totalPrice > 0 ? formatINR(totalPrice) : '—'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-600 mt-2 text-right">
                  * Estimates based on catalog rules. Excludes taxes/shipping.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
