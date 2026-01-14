import { GeneratorInput, CostBreakdown, CostEstimationResult } from './types';

const DEFAULT_RATIOS = {
    STEEL: 0.70,
    COPPER: 0.22,
    INSULATION: 0.08
};

const BASE_SPECS = {
    RATING_KW: 5000,
    RPM: 600,
    VOLTAGE_KV: 11,
    WEIGHT_KG: 20000
};

export function calculateGeneratorCost(input: GeneratorInput): CostEstimationResult {
    // 1. Material Cost
    const steel_weight = input.weight_kg * (input.steel_percent / 100);
    const copper_weight = input.weight_kg * (input.copper_percent / 100);
    const insulation_weight = input.weight_kg * (input.insulation_percent / 100);

    const steel_cost = steel_weight * input.steel_cost_per_kg;
    const copper_cost = copper_weight * input.copper_cost_per_kg;
    const insulation_cost = insulation_weight * input.insulation_cost_per_kg;

    const total_material_cost = steel_cost + copper_cost + insulation_cost;

    // 2. Manufacturing (Labor Only now)
    const labor_cost = input.manufacturing_hours * input.labor_rate_per_hour;
    const total_manufacturing_cost = labor_cost;

    // 3. Engineering & Quality (New Logic)
    // Assuming these are Per Unit? Or Batch? 
    // "Hourly rate" usually implies effort per unit OR batch.
    // Design is typical NRE (Batch), Quality is typical Unit.
    // However, prompts usually imply "standard costing". 
    // Let's assume Design is Batch (shared) and Quality is Per Unit (testing each machine).
    // BUT the prompt asks for "design hrs and its hourly rate".
    // If I have 1 unit vs 10 units, do I do design 10 times? No.
    // So Design Cost = (Hours * Rate) / Quantity (if calculated per batch).
    // Let's stick to the previous pattern: fixed costs are BATCH, variable are UNIT.
    // Design is definitely Batch.
    // Quality is Unit (Acceptance Testing).
    // Spares & Tools are usually Batch (Project deliverables).

    const design_cost_total = input.design_hours * input.design_rate_per_hour; // Total Batch
    const quality_cost_unit = input.quality_hours * input.quality_rate_per_hour; // Per Unit

    const special_tools_total = input.special_tools_cost; // Total Batch
    const spare_parts_total = input.spare_parts_cost; // Total Batch

    // 4. Transportation
    let total_transport_cost = 0;
    const transport_weight_ton = input.weight_kg / 1000;

    if (input.transport_mode === 'volume' && input.volume_m3 && input.transport_cost_per_m3_km) {
        total_transport_cost = input.volume_m3 * input.transport_distance_km * input.transport_cost_per_m3_km;
    } else {
        // Default to Weight
        // input.transport_cost_per_ton_km is required if mode is weight
        const rate = input.transport_cost_per_ton_km || 0;
        total_transport_cost = transport_weight_ton * input.transport_distance_km * rate;
    }

    // 5. Complexity
    // Convert MW to KW for base comparison
    const input_kw = input.rating_mw * 1000;

    const rating_factor = input_kw / BASE_SPECS.RATING_KW;
    const speed_factor = BASE_SPECS.RPM / input.rpm;
    const voltage_factor = input.voltage_kv / BASE_SPECS.VOLTAGE_KV;
    const weight_factor = input.weight_kg / BASE_SPECS.WEIGHT_KG;

    const complexity_factor =
        (0.30 * rating_factor) +
        (0.20 * speed_factor) +
        (0.20 * voltage_factor) +
        (0.30 * weight_factor);

    // 6. Base Cost Calculation (Total Batch Scope)
    // Per Unit Elements: Material, Mfg, Quality, Packing, Transport, Insurance
    const per_unit_variable =
        total_material_cost +
        total_manufacturing_cost +
        quality_cost_unit +
        input.packing_cost +
        total_transport_cost +
        input.insurance_cost;

    const total_variable_batch = per_unit_variable * input.order_quantity;

    // Fixed Batch Elements: Design, Tools, Spares, Admin
    const total_fixed_batch =
        design_cost_total +
        special_tools_total +
        spare_parts_total +
        input.admin_utility_cost; // Admin is usually period/batch cost.

    const base_cost = total_variable_batch + total_fixed_batch;

    // 7. Overhead
    const overhead_cost = (base_cost * input.factory_overhead_percent) / 100;

    // 8. Final Costing
    const cost_with_overhead = base_cost + overhead_cost;
    const adjusted_cost = cost_with_overhead * complexity_factor;

    const unit_cost = adjusted_cost / input.order_quantity;

    const profit = (unit_cost * input.profit_margin_percent) / 100;
    const taxed_unit_cost = unit_cost + profit;
    const tax = (taxed_unit_cost * input.tax_percent) / 100;

    const final_unit_cost = unit_cost + profit + tax;
    const total_project_cost = final_unit_cost * input.order_quantity;
    const final_cost_per_kg = final_unit_cost / input.weight_kg;
    const final_cost_per_mw = final_unit_cost / input.rating_mw;

    // Breakdown Construction
    // For breakdown, we will return Per Unit equivalent or Total?
    // Previous logic returned values. Let's return Total Material per unit?
    // Let's stick to returning "What makes up the unit cost" for Per Unit fields,
    // And "Allocated" for batch fields.

    return {
        breakdown: {
            materials: {
                steel_cost,
                copper_cost,
                insulation_cost,
                total_material_cost // Per Unit
            },
            manufacturing: {
                labor_cost,
                total_manufacturing_cost // Per Unit
            },
            engineering: {
                design_cost: design_cost_total / input.order_quantity,
                quality_cost: quality_cost_unit,
                special_tools_cost: special_tools_total / input.order_quantity,
                spare_parts_cost: spare_parts_total / input.order_quantity,
                total_engineering_cost: 0 // Not strictly summed in type, but good to know
            },
            transportation: {
                transport_weight_ton,
                total_transport_cost
            },
            others: {
                packing_cost: input.packing_cost,
                insurance_cost: input.insurance_cost,
                admin_utility_cost: input.admin_utility_cost / input.order_quantity
            },
            base_cost: base_cost / input.order_quantity,
            overhead_cost: overhead_cost / input.order_quantity,
            complexity_factor,
            adjusted_cost, // Batch Total
            unit_cost,
            final_unit_cost,
            final_cost_per_kg,
            final_cost_per_mw,
            total_project_cost,
            profit,
            tax
        },
        inputs: input
    };
}
