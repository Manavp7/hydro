'use client';

import React, { useState } from 'react';
import { GeneratorInput, CostEstimationResult } from '@/lib/types';
import { Zap, Activity, Settings, IndianRupee, Package, Truck, Hammer, PenTool } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

// Initial Defaults (Adjusted for INR)
const INITIAL_INPUT: GeneratorInput = {
  rating_mw: 0,
  rpm: 0,
  voltage_kv: 0,
  efficiency_percent: 0,
  weight_kg: 0,

  // Material Ratios
  steel_percent: 0,
  copper_percent: 0,
  insulation_percent: 0,

  // Material Costs
  steel_cost_per_kg: 0,
  copper_cost_per_kg: 0,
  insulation_cost_per_kg: 0,

  // Mfg
  manufacturing_hours: 0,
  labor_rate_per_hour: 0,

  // Engineering
  design_hours: 0,
  design_rate_per_hour: 0,
  quality_hours: 0,
  quality_rate_per_hour: 0,

  // Others
  special_tools_cost: 0,
  spare_parts_cost: 0,
  packing_cost: 0,

  transport_distance_km: 0,
  transport_mode: 'weight',
  transport_cost_per_ton_km: 0,
  volume_m3: 0,
  transport_cost_per_m3_km: 0,

  insurance_cost: 0,

  factory_overhead_percent: 0,
  admin_utility_cost: 0,

  profit_margin_percent: 0,
  tax_percent: 0,
  order_quantity: 1 // Keep qty 1 to avoid div by zero issues if user forgets
};

export default function Home() {
  // Use a relaxed type for the form state to allow empty strings
  const [input, setInput] = useState<Record<string, any>>(INITIAL_INPUT);
  const [result, setResult] = useState<CostEstimationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    // Sanitize input: Convert empty strings to 0 for the API
    const payload = Object.fromEntries(
      Object.entries(input).map(([k, v]) => [k, v === '' ? 0 : v])
    );

    try {
      const res = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ breakdown: data.detailed_breakdown, inputs: input as GeneratorInput });
      } else {
        alert(data.error || 'Calculation failed');
      }
    } catch (error) {
      console.error(error);
      alert('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof GeneratorInput, value: number | '') => {
    setInput(prev => ({ ...prev, [field]: value }));
  };

  // Prepare Chart Data
  const chartData = result ? [
    { name: 'Materials', value: result.breakdown.materials.total_material_cost, color: '#10B981' },
    { name: 'Manufacturing', value: result.breakdown.manufacturing.total_manufacturing_cost, color: '#F59E0B' },
    {
      name: 'Engineering', value: (
        result.breakdown.engineering.design_cost +
        result.breakdown.engineering.quality_cost +
        result.breakdown.engineering.special_tools_cost +
        result.breakdown.engineering.spare_parts_cost
      ), color: '#8B5CF6'
    }, // Violet
    { name: 'Overhead', value: result.breakdown.overhead_cost, color: '#EC4899' },
    { name: 'Profit', value: result.breakdown.profit, color: '#10B981' }, // Greenish
    { name: 'Tax', value: result.breakdown.tax, color: '#EF4444' },
    { name: 'Transport', value: result.breakdown.transportation.total_transport_cost, color: '#3B82F6' },
  ] : [];

  const formatCurrency = (val: number | undefined) => (val ?? 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-indigo-500/10 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                HydroEstimate Pro
              </h1>
              <p className="text-xs text-slate-400 font-medium tracking-wide">GENERATOR COSTING SYSTEM (INR)</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">

        {/* Left Col: Inputs */}
        <div className="lg:col-span-5 space-y-8">
          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-indigo-400">
              <Activity className="w-5 h-5" /> Generator Specifications
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Rating (MW)" value={input.rating_mw} onChange={(v) => handleInputChange('rating_mw', v)} />
              <InputGroup label="RPM" value={input.rpm} onChange={(v) => handleInputChange('rpm', v)} />
              <InputGroup label="Voltage (kV)" value={input.voltage_kv} onChange={(v) => handleInputChange('voltage_kv', v)} />
              <InputGroup label="Weight (kg)" value={input.weight_kg} onChange={(v) => handleInputChange('weight_kg', v)} />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-emerald-400">
              <Package className="w-5 h-5" /> Material Costs (INR/kg)
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <InputGroup label="Steel" value={input.steel_cost_per_kg} onChange={(v) => handleInputChange('steel_cost_per_kg', v)} />
              <InputGroup label="Copper" value={input.copper_cost_per_kg} onChange={(v) => handleInputChange('copper_cost_per_kg', v)} />
              <InputGroup label="Insul." value={input.insulation_cost_per_kg} onChange={(v) => handleInputChange('insulation_cost_per_kg', v)} />
            </div>
            {/* Percentage Inputs */}
            <div className="grid grid-cols-3 gap-4 mt-4">
              <InputGroup label="Steel %" value={input.steel_percent} onChange={(v) => handleInputChange('steel_percent', v)} />
              <InputGroup label="Copper %" value={input.copper_percent} onChange={(v) => handleInputChange('copper_percent', v)} />
              <InputGroup label="Insul. %" value={input.insulation_percent} onChange={(v) => handleInputChange('insulation_percent', v)} />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-violet-400">
              <PenTool className="w-5 h-5" /> Engineering & Quality
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Design Hrs" value={input.design_hours} onChange={(v) => handleInputChange('design_hours', v)} />
              <InputGroup label="Design Rate/hr" value={input.design_rate_per_hour} onChange={(v) => handleInputChange('design_rate_per_hour', v)} />
              <InputGroup label="Quality Hrs" value={input.quality_hours} onChange={(v) => handleInputChange('quality_hours', v)} />
              <InputGroup label="Quality Rate/hr" value={input.quality_rate_per_hour} onChange={(v) => handleInputChange('quality_rate_per_hour', v)} />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-amber-400">
              <Settings className="w-5 h-5" /> Manufacturing Cost
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Mfg Hours" value={input.manufacturing_hours} onChange={(v) => handleInputChange('manufacturing_hours', v)} />
              <InputGroup label="Labor Rate/hr" value={input.labor_rate_per_hour} onChange={(v) => handleInputChange('labor_rate_per_hour', v)} />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-orange-400">
              <Hammer className="w-5 h-5" /> Special Tools & Spares
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Special Tools" value={input.special_tools_cost} onChange={(v) => handleInputChange('special_tools_cost', v)} />
              <InputGroup label="Spare Parts" value={input.spare_parts_cost} onChange={(v) => handleInputChange('spare_parts_cost', v)} />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-blue-400">
              <Truck className="w-5 h-5" /> Logistics & Order
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Transport Dist (km)" value={input.transport_distance_km} onChange={(v) => handleInputChange('transport_distance_km', v)} />
              <InputGroup label="Order Qty" value={input.order_quantity} onChange={(v) => handleInputChange('order_quantity', v)} />
            </div>

            <div className="mt-6 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3 block">Transport Mode</label>
              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => setInput(p => ({ ...p, transport_mode: 'weight' }))}
                  className={clsx("px-4 py-2 rounded-lg text-sm font-bold transition-all", input.transport_mode === 'weight' ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700")}
                >
                  By Weight (Ton)
                </button>
                <button
                  onClick={() => setInput(p => ({ ...p, transport_mode: 'volume' }))}
                  className={clsx("px-4 py-2 rounded-lg text-sm font-bold transition-all", input.transport_mode === 'volume' ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700")}
                >
                  By Volume (m³)
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {input.transport_mode === 'weight' ? (
                  <InputGroup label="Rate (INR/Ton-km)" value={input.transport_cost_per_ton_km ?? 0} onChange={(v) => handleInputChange('transport_cost_per_ton_km', v)} />
                ) : (
                  <>
                    <InputGroup label="Volume (m³)" value={input.volume_m3 ?? 0} onChange={(v) => handleInputChange('volume_m3', v)} />
                    <InputGroup label="Rate (INR/m³-km)" value={input.transport_cost_per_m3_km ?? 0} onChange={(v) => handleInputChange('transport_cost_per_m3_km', v)} />
                  </>
                )}
              </div>
            </div>
          </section>

          <button
            onClick={handleCalculate}
            disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {loading ? 'Calculate Cost (INR)' : 'Estimate Cost Now'}
            <IndianRupee className="w-5 h-5" />
          </button>
        </div>

        {/* Right Col: Results */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm sticky top-24 min-h-[600px] flex flex-col">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 opacity-60">
                <Settings className="w-16 h-16 mb-4 animate-spin-slow" />
                <p>Enter parameters and calculate to see analysis</p>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">

                {/* Hero Cost */}
                <div className="text-center pb-8 border-b border-slate-800">
                  <p className="text-slate-400 mb-2 uppercase tracking-widest text-xs font-bold">Final Unit Cost</p>
                  <h2 className="text-5xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-indigo-200">
                    {formatCurrency(result.breakdown.final_unit_cost)}
                  </h2>
                  <p className="mt-2 text-indigo-400 font-medium">
                    Total Project: {formatCurrency(result.breakdown.total_project_cost)}
                  </p>
                  <p className="mt-1 text-slate-500 text-sm font-medium">
                    Cost/Kg: {formatCurrency(result.breakdown.final_cost_per_kg)}
                  </p>
                  <p className="text-slate-500 text-sm font-medium">
                    Cost/MW: {formatCurrency(result.breakdown.final_cost_per_mw)}
                  </p>
                </div>

                {/* Grid Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                  <StatCard label="Materials" value={formatCurrency(result.breakdown.materials.total_material_cost)} color="text-emerald-400" isCurrency={false} />
                  <StatCard label="Manufacturing" value={formatCurrency(result.breakdown.manufacturing.total_manufacturing_cost)} color="text-amber-400" isCurrency={false} />
                  <StatCard label="Complexity Factor" value={result.breakdown.complexity_factor.toFixed(2)} isCurrency={false} color="text-blue-400" />
                  <StatCard label="Overhead" value={formatCurrency(result.breakdown.overhead_cost)} color="text-pink-400" isCurrency={false} />
                  <StatCard label="Profit" value={formatCurrency(result.breakdown.profit)} color="text-green-400" isCurrency={false} />
                  <StatCard label="Tax" value={formatCurrency(result.breakdown.tax)} color="text-red-400" isCurrency={false} />
                </div>

                {/* Chart Section */}
                <div className="h-64 w-full mt-6">
                  <h3 className="text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wider text-center">Cost Distribution</h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                        formatter={(value: number | undefined) => formatCurrency(value)}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Detailed Breakup */}
                <div className="bg-slate-950/50 rounded-xl p-6 border border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Detailed Breakdown</h3>
                  <div className="space-y-3 text-sm">
                    <Row label="Steel Cost" value={formatCurrency(result.breakdown.materials.steel_cost)} isRaw={false} />
                    <Row label="Copper Cost" value={formatCurrency(result.breakdown.materials.copper_cost)} isRaw={false} />
                    <Row label="Insulation Cost" value={formatCurrency(result.breakdown.materials.insulation_cost)} isRaw={false} />

                    <div className="border-t border-slate-800/50 my-2"></div>

                    <Row label="Manufacturing Labor" value={formatCurrency(result.breakdown.manufacturing.labor_cost)} isRaw={false} />

                    <div className="border-t border-slate-800/50 my-2"></div>

                    <Row label="Design Cost" value={formatCurrency(result.breakdown.engineering.design_cost)} isRaw={false} />
                    <Row label="Quality Cost" value={formatCurrency(result.breakdown.engineering.quality_cost)} isRaw={false} />
                    <Row label="Special Tools" value={formatCurrency(result.breakdown.engineering.special_tools_cost)} isRaw={false} />
                    <Row label="Spare Parts" value={formatCurrency(result.breakdown.engineering.spare_parts_cost)} isRaw={false} />

                    <div className="border-t border-slate-800/50 my-2"></div>

                    <Row label="Packing" value={formatCurrency(result.breakdown.others.packing_cost)} isRaw={false} />
                    <Row label="Transport" value={formatCurrency(result.breakdown.transportation.total_transport_cost)} isRaw={false} />
                    <Row label="Insurance" value={formatCurrency(result.breakdown.others.insurance_cost)} isRaw={false} />
                    <Row label="Admin & Util" value={formatCurrency(result.breakdown.others.admin_utility_cost)} isRaw={false} />

                    <div className="border-t border-slate-800/50 my-2"></div>

                    <Row label="Factory Overhead" value={formatCurrency(result.breakdown.overhead_cost)} isRaw={false} />
                  </div>
                </div>

              </motion.div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

// Custom Input Component to handle empty states better
function InputGroup({ label, value, onChange }: { label: string, value: number | undefined | '', onChange: (v: number | '') => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</label>
      <input
        type="number"
        value={value === 0 ? '' : value} // Show empty if 0, or just let users clear it
        placeholder="0"
        onWheel={(e) => e.currentTarget.blur()} // Prevent scroll change
        onChange={(e) => {
          const val = e.target.value;
          onChange(val === '' ? '' : Number(val));
        }}
        className="bg-slate-900 border border-slate-700/50 rounded-lg px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all text-slate-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
    </div>
  );
}

function StatCard({ label, value, color, isCurrency = true }: { label: string, value: string | number, color?: string, isCurrency?: boolean }) {
  return (
    <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all text-center">
      <p className="text-slate-400 text-xs font-bold uppercase mb-1">{label}</p>
      <p className={clsx("text-lg lg:text-xl font-bold truncate", color)}>
        {value}
      </p>
    </div>
  );
}

function Row({ label, value, isRaw = true }: { label: string, value: number | string, isRaw?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-800/50 last:border-0">
      <span className="text-slate-400">{label}</span>
      <span className="font-mono text-slate-200">
        {isRaw && typeof value === 'number' ? value.toLocaleString() : value}
      </span>
    </div>
  );
}
