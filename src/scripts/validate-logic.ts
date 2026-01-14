import { calculateGeneratorCost } from '../lib/cost-estimator';
import { GeneratorInput } from '../lib/types';

const testInput: GeneratorInput = {
    rating_mw: 50, // 50 MW
    rpm: 500,
    voltage_kv: 11,
    efficiency_percent: 98,
    weight_kg: 32000,

    // Percentages
    steel_percent: 70,
    copper_percent: 22,
    insulation_percent: 8,

    steel_cost_per_kg: 25000,
    copper_cost_per_kg: 65000,
    insulation_cost_per_kg: 35000,

    manufacturing_hours: 1000,
    labor_rate_per_hour: 500,

    design_hours: 200,
    design_rate_per_hour: 2000,
    quality_hours: 100,
    quality_rate_per_hour: 1500,

    special_tools_cost: 500000,
    spare_parts_cost: 750000,
    packing_cost: 250000,

    transport_distance_km: 1000,
    transport_mode: 'volume',
    volume_m3: 50,
    transport_cost_per_m3_km: 800,
    // transport_cost_per_ton_km: 1200, 

    insurance_cost: 400000,

    factory_overhead_percent: 10,
    admin_utility_cost: 800000,

    order_quantity: 1,
    profit_margin_percent: 10,
    tax_percent: 2
};

const result = calculateGeneratorCost(testInput);

console.log('--- Inputs ---');
console.log(JSON.stringify(testInput, null, 2));
console.log('\n--- Result Breakdown ---');
console.log(JSON.stringify(result.breakdown, null, 2));
console.log('\n--- Final Cost ---');
console.log('Final Unit Cost (INR):', result.breakdown.final_unit_cost.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }));
