export interface GeneratorInput {
  // Generator Specs
  rating_mw: number; // Changed from KW
  rpm: number;
  voltage_kv: number;
  efficiency_percent: number;
  weight_kg: number;

  // Material Ratios (Percentages)
  steel_percent: number;
  copper_percent: number;
  insulation_percent: number;

  // Material Costs (per kg)
  steel_cost_per_kg: number;
  copper_cost_per_kg: number;
  insulation_cost_per_kg: number;

  // Manufacturing & Engineering
  manufacturing_hours: number;
  labor_rate_per_hour: number;

  // New Fields
  design_hours: number;
  design_rate_per_hour: number;
  quality_hours: number;
  quality_rate_per_hour: number;

  special_tools_cost: number;
  spare_parts_cost: number;

  // manufacturing_hours logic remains for general labor?
  // User asked to remove Machine Rate/Hr and Handling/Kg.
  // We keep manufacturing_hours for "Labor Cost". 

  // Additional Costs
  // design_cost: number; // Removed in favor of hours * rate? User said "add design hrs and its hourly rate".
  // So we replace fixed `design_cost` with calculated one.
  // quality_testing_cost: number; // Replace with quality hours * rate.

  packing_cost: number;

  // Logistics
  transport_distance_km: number;
  transport_mode: 'weight' | 'volume';
  // If weight, uses cost per ton-km
  transport_cost_per_ton_km?: number;
  // If volume, uses...
  volume_m3?: number;
  transport_cost_per_m3_km?: number;

  insurance_cost: number;

  // Overheads & Financials
  factory_overhead_percent: number;
  admin_utility_cost: number;
  profit_margin_percent: number;
  tax_percent: number;

  // Order
  order_quantity: number;
}

export interface CostBreakdown {
  materials: {
    steel_cost: number;
    copper_cost: number;
    insulation_cost: number;
    total_material_cost: number;
  };
  manufacturing: {
    labor_cost: number;
    // machine_cost: number; // Removed
    // handling_cost: number; // Removed
    total_manufacturing_cost: number;
  };
  engineering: {
    design_cost: number;
    quality_cost: number; // Now calculated from hours
    special_tools_cost: number;
    spare_parts_cost: number;
    total_engineering_cost: number;
  };
  transportation: {
    transport_weight_ton: number;
    total_transport_cost: number;
  };
  others: {
    packing_cost: number;
    insurance_cost: number;
    admin_utility_cost: number;
  };
  base_cost: number;
  overhead_cost: number;
  complexity_factor: number;
  adjusted_cost: number;
  unit_cost: number;
  final_unit_cost: number;
  final_cost_per_kg: number;
  final_cost_per_mw: number;
  total_project_cost: number;
  profit: number;
  tax: number;
}

export interface CostEstimationResult {
  breakdown: CostBreakdown;
  inputs: GeneratorInput;
}
