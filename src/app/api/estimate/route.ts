import { NextResponse } from 'next/server';
import { calculateGeneratorCost } from '@/lib/cost-estimator';
import { GeneratorInput } from '@/lib/types';

export async function POST(request: Request) {
    try {
        const body: GeneratorInput = await request.json();

        // Basic Validation (Could be expanded with Zod or YUP)
        if (!body.rating_mw || !body.weight_kg) {
            return NextResponse.json(
                { error: 'Missing required fields: rating_mw and weight_kg are mandatory.' },
                { status: 400 }
            );
        }

        const result = calculateGeneratorCost(body);

        // Format response to match desired "API RESPONSE FORMAT" more closely if needed, 
        // or return the detailed object we designed.
        // The prompt requested a specific format. Let's map our internal result to that exactly.

        const responseFormat = {
            materials: {
                steel_cost: Math.round(result.breakdown.materials.steel_cost),
                copper_cost: Math.round(result.breakdown.materials.copper_cost),
                insulation_cost: Math.round(result.breakdown.materials.insulation_cost)
            },
            generator_weight_kg: body.weight_kg,
            final_unit_cost: Math.round(result.breakdown.final_unit_cost),
            total_project_cost: Math.round(result.breakdown.total_project_cost),
            cost_breakup_percent: {
                materials: `${Math.round((result.breakdown.materials.total_material_cost / result.breakdown.final_unit_cost) * 100)}%`,
                manufacturing: `${Math.round((result.breakdown.manufacturing.total_manufacturing_cost / result.breakdown.final_unit_cost) * 100)}%`,
                transportation: `${Math.round((result.breakdown.transportation.total_transport_cost / result.breakdown.final_unit_cost) * 100)}%`,
                overhead: `${Math.round((result.breakdown.overhead_cost / result.breakdown.final_unit_cost) * 100)}%`,
                profit: `${Math.round((result.breakdown.profit / result.breakdown.final_unit_cost) * 100)}%`,
                tax: `${Math.round((result.breakdown.tax / result.breakdown.final_unit_cost) * 100)}%`
            },
            // Include full detail for debugging/frontend
            detailed_breakdown: result.breakdown
        };

        return NextResponse.json(responseFormat);
    } catch (error) {
        console.error('Error processing estimate:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
