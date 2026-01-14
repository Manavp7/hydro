const ExcelJS = require('exceljs');
const path = require('path');

async function createExcelTool() {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Antigravity Agent';
    workbook.lastModifiedBy = 'Antigravity Agent';
    workbook.created = new Date();
    workbook.modified = new Date();

    // --- SHEET 1: INPUTS (User Entry) ---
    const wsInputs = workbook.addWorksheet('HydroEstimate Pro (INR)', {
        views: [{ showGridLines: false, state: 'frozen', ySplit: 1 }]
    });

    // Styling Constants
    const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }; // Indigo
    const headerFont = { color: { argb: 'FFFFFFFF' }, bold: true, size: 12 };
    const labelFont = { bold: true, color: { argb: 'FF374151' } };
    const inputFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F4F6' } }; // Gray-100
    const outputFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } }; // Green-50
    const borderStyle = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
    };

    // Setup Columns
    wsInputs.columns = [
        { header: 'Parameter', key: 'param', width: 35 },
        { header: 'Value', key: 'val', width: 25 },
        { header: 'Unit', key: 'unit', width: 15 },
        { header: 'Description / Notes', key: 'note', width: 40 }
    ];

    // Headings
    wsInputs.getRow(1).height = 30;
    wsInputs.getRow(1).eachCell((cell) => {
        cell.fill = headerFill;
        cell.font = headerFont;
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    // Helper to add Input Row
    let currentRow = 2;
    const addInput = (label, value, unit, note = '', format = null) => {
        const row = wsInputs.getRow(currentRow);
        row.getCell(1).value = label;
        row.getCell(1).font = labelFont;

        row.getCell(2).value = value;
        row.getCell(2).fill = inputFill;
        row.getCell(2).border = borderStyle;
        if (format) row.getCell(2).numFmt = format;

        row.getCell(3).value = unit;
        row.getCell(4).value = note;

        currentRow++;
        return `B${currentRow - 1}`; // Return cell reference (e.g., "B2")
    };

    // Helper to add Section Header
    const addSection = (title) => {
        const row = wsInputs.getRow(currentRow);
        row.getCell(1).value = title.toUpperCase();
        row.getCell(1).font = { bold: true, color: { argb: 'FF4F46E5' } };
        row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E7FF' } };
        wsInputs.mergeCells(`A${currentRow}:D${currentRow}`);
        currentRow++;
    };

    // --- BUILD INPUT FORM ---

    addSection('Generator Specifications');
    const refRating = addInput('Rating', 5, 'MW'); // MW
    const refRPM = addInput('Rotational Speed', 600, 'RPM');
    const refVoltage = addInput('Voltage', 11, 'kV');
    const refWeight = addInput('Weight', 20000, 'kg');

    addSection('Material Costs (Rates INR)');
    const refSteelRate = addInput('Steel Cost', 25000, 'INR/kg', '', '#,##0');
    const refCopperRate = addInput('Copper Cost', 65000, 'INR/kg', '', '#,##0');
    const refInsulationRate = addInput('Insulation Cost', 35000, 'INR/kg', '', '#,##0');

    addSection('Material Ratios (%)');
    const refSteelPct = addInput('Steel %', 70, '%', '', '0');
    const refCopperPct = addInput('Copper %', 22, '%', '', '0');
    const refInsulPct = addInput('Insulation %', 8, '%', '', '0');

    addSection('Engineering & Quality (New)');
    const refDesignHrs = addInput('Design Hours', 200, 'Hrs', 'Batch Effort');
    const refDesignRate = addInput('Design Rate', 2000, 'INR/hr', '', '#,##0');
    const refQualHrs = addInput('Quality Hours', 100, 'Hrs', 'Per Unit Effort');
    const refQualRate = addInput('Quality Rate', 1500, 'INR/hr', '', '#,##0');

    addSection('Manufacturing Cost');
    const refMfgHours = addInput('Manufacturing Hours', 800, 'Hours');
    const refLaborRate = addInput('Labor Rate', 500, 'INR/hr', '', '#,##0');

    addSection('Special Tools & Spares');
    const refTools = addInput('Special Tools', 500000, 'INR', 'Batch Cost', '#,##0');
    const refSpares = addInput('Spare Parts', 750000, 'INR', 'Batch Cost', '#,##0');

    addSection('Logistics');
    const refDist = addInput('Transport Distance', 500, 'km');

    // Transport Mode Dropdown Substitute (Using a cell to type 'weight' or 'volume' is tricky, let's just provide both inputs and a toggle cell)
    // Actually, let's just add both rate inputs and formulas to select.
    // Simpler for Excel: "Transport Method (1=Weight, 2=Volume)"
    const refTransMode = addInput('Transport Mode (1=Wgt, 2=Vol)', 1, '1 or 2');

    const refTransRateWeight = addInput('Rate (Weight)', 1200, 'INR/t-km', '', '#,##0');
    const refVolume = addInput('Volume', 20, 'm3');
    const refTransRateVol = addInput('Rate (Volume)', 500, 'INR/m3-km', '', '#,##0');

    const refPacking = addInput('Packing Cost', 250000, 'INR', 'Per Unit', '#,##0');
    const refInsurance = addInput('Insurance', 400000, 'INR', 'Per Unit', '#,##0');

    addSection('Financials & Order');
    const refAdmin = addInput('Admin & Utility', 800000, 'INR', 'Batch Cost', '#,##0');
    const refOverhead = addInput('Factory Overhead', 15, '%', '', '0%');
    const refOrderQty = addInput('Order Quantity', 1, 'Units');
    const refProfit = addInput('Profit Margin', 20, '%', '', '0%');
    const refTax = addInput('Tax', 18, '%', '', '0%');

    currentRow++; // Spacer

    // --- OUTPUT SECTION ---
    addSection('COST ESTIMATION RESULTS (INR)');

    // Formulas
    // Ratios (Using Inputs now)

    // Material Costs
    const formulaSteelCost = `=${refWeight}*(${refSteelPct}/100)*${refSteelRate}`;
    const formulaCopperCost = `=${refWeight}*(${refCopperPct}/100)*${refCopperRate}`;
    const formulaInsulCost = `=${refWeight}*(${refInsulPct}/100)*${refInsulationRate}`;
    const formulaTotalMat = `=SUM(${currentRow + 1}:${currentRow + 3})`; // Careful with offset if I add rows

    const addOutput = (label, formula, format = '#,##0') => {
        const row = wsInputs.getRow(currentRow);
        row.getCell(1).value = label;
        row.getCell(2).value = { formula };
        row.getCell(2).numFmt = format;
        row.getCell(2).fill = outputFill;
        row.getCell(2).font = { bold: true };
        currentRow++;
        return `B${currentRow - 1}`;
    };

    const outSteel = addOutput('Steel Cost', formulaSteelCost);
    const outCopper = addOutput('Copper Cost', formulaCopperCost);
    const outInsul = addOutput('Insulation Cost', formulaInsulCost);

    const rowMat = wsInputs.getRow(currentRow);
    rowMat.getCell(1).value = 'Total Material Cost';
    rowMat.getCell(1).font = { italic: true };
    rowMat.getCell(2).value = { formula: `${outSteel}+${outCopper}+${outInsul}` }; // Explicit Sum
    rowMat.getCell(2).numFmt = '#,##0';
    const outTotalMat = `B${currentRow}`;
    currentRow++;

    // Manufacturing (Labor)
    const formulaLabor = `=${refMfgHours}*${refLaborRate}`;
    const outLabor = addOutput('Labor Cost', formulaLabor);

    // Engineering / Quality
    // Design (Batch)
    const formulaDesign = `=${refDesignHrs}*${refDesignRate}`;
    const outDesign = addOutput('Design Cost (Batch)', formulaDesign);
    // Quality (Unit)
    const formulaQual = `=${refQualHrs}*${refQualRate}`;
    const outQual = addOutput('Quality Cost (Unit)', formulaQual);

    // Transport
    // If Mode=1 (Weight): (Wt/1000)*Dist*RateW
    // If Mode=2 (Volume): Vol*Dist*RateV
    const formulaTransport = `IF(${refTransMode}=1, (${refWeight}/1000)*${refDist}*${refTransRateWeight}, ${refVolume}*${refDist}*${refTransRateVol})`;
    const outTransport = addOutput('Transportation Cost', formulaTransport);

    // Base Calculation
    // Unit Variable = Mat + Labor + Quality + Packing + Transport + Insurance
    const formulaUnitVar = `(${outTotalMat}+${outLabor}+${outQual}+${refPacking}+${outTransport}+${refInsurance})`;

    // Fixed Batch = Design + Tools + Spares + Admin
    const formulaFixed = `(${outDesign}+${refTools}+${refSpares}+${refAdmin})`;

    const formulaBaseTotal = `=${formulaUnitVar}*${refOrderQty} + ${formulaFixed}`;
    const outBaseTotal = addOutput('Base Cost (Total Batch)', formulaBaseTotal);

    // Overhead
    const formulaOverhead = `=${outBaseTotal}*${refOverhead}`;
    const outOverhead = addOutput('Overhead Cost', formulaOverhead);

    // Complexity
    // Rating R in MW. Base 5MW.
    // Factors: (0.3 * R/5) + (0.2 * 600/S) + (0.2 * V/11) + (0.3 * W/20000)
    const fRate = `(${refRating}/5)`; // MW Base
    const fSpeed = `(600/${refRPM})`;
    const fVolt = `(${refVoltage}/11)`;
    const fWeight = `(${refWeight}/20000)`;
    const formulaComplexity = `=(0.3*${fRate}) + (0.2*${fSpeed}) + (0.2*${fVolt}) + (0.3*${fWeight})`;

    const outComplexity = addOutput('Complexity Factor', formulaComplexity, '0.00');

    // Adjusted Cost
    const formulaAdjusted = `=(${outBaseTotal}+${outOverhead})*${outComplexity}`;
    const outAdjusted = addOutput('Adjusted Total Cost', formulaAdjusted);

    // Unit Cost
    const formulaUnit = `=${outAdjusted}/${refOrderQty}`;

    currentRow++; // Spacer
    const rowFinal = wsInputs.getRow(currentRow);
    rowFinal.height = 30;
    rowFinal.getCell(1).value = 'FINAL UNIT COST';
    rowFinal.getCell(1).font = { bold: true, size: 14, color: { argb: 'FF4F46E5' } };
    rowFinal.getCell(2).value = { formula: `(${formulaUnit}*(1+${refProfit}))*(1+${refTax})` };
    rowFinal.getCell(2).numFmt = '"₹"#,##0';
    rowFinal.getCell(2).font = { bold: true, size: 16, color: { argb: 'FF000000' } };
    rowFinal.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBBF7D0' } };

    currentRow++;
    const rowProject = wsInputs.getRow(currentRow);
    rowProject.getCell(1).value = 'TOTAL PROJECT COST';
    rowProject.getCell(1).font = { bold: true };
    rowProject.getCell(2).value = { formula: `=B${currentRow - 1}*${refOrderQty}` };
    rowProject.getCell(2).numFmt = '"₹"#,##0';

    currentRow++;
    const rowCostKg = wsInputs.getRow(currentRow);
    rowCostKg.getCell(1).value = 'Cost per Kg';
    rowCostKg.getCell(2).value = { formula: `=B${currentRow - 2}/${refWeight}` };
    rowCostKg.getCell(2).numFmt = '"₹"#,##0.00';

    currentRow++;
    const rowCostMW = wsInputs.getRow(currentRow);
    rowCostMW.getCell(1).value = 'Cost per MW (INR)';
    rowCostMW.getCell(2).value = { formula: `=B${currentRow - 3}/${refRating}` };
    rowCostMW.getCell(2).numFmt = '"₹"#,##0';


    const filePath = path.join(process.cwd(), 'HydroGeneratorEstimator.xlsx');
    await workbook.xlsx.writeFile(filePath);
    console.log(`Excel tool generated at: ${filePath}`);
}

createExcelTool().catch(console.error);
