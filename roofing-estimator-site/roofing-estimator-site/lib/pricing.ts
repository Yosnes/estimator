import type { EstimateSummary, RoofingEstimateInput, EstimateLine } from '@/types/estimate';

const DEFAULTS = {
  overheadPercent: 15,
  contingencyPercent: 10,
  targetMarginPercent: 35
};

const MATERIAL_COST_PER_SQUARE: Record<RoofingEstimateInput['roofMaterial'], number> = {
  architectural_asphalt: 185,
  premium_asphalt: 245,
  metal: 425,
  tile: 620,
  tpo: 315,
  modified_bitumen: 295
};

const UNDERLAYMENT_COST: Record<RoofingEstimateInput['underlaymentType'], number> = {
  synthetic: 22,
  felt_15: 12,
  felt_30: 18,
  ice_water: 45
};

const PITCH_MULTIPLIER: Record<RoofingEstimateInput['pitchMultiplierBand'], number> = {
  low: 1,
  medium: 1.08,
  steep: 1.18,
  very_steep: 1.32
};

const STORY_MULTIPLIER: Record<RoofingEstimateInput['stories'], number> = {
  1: 1,
  2: 1.1,
  3: 1.22
};

const ACCESS_MULTIPLIER: Record<RoofingEstimateInput['accessComplexity'], number> = {
  easy: 1,
  standard: 1.05,
  difficult: 1.15
};

function line(code: string, description: string, unit: string, quantity: number, unitCost: number, category: string): EstimateLine {
  return {
    code,
    description,
    unit,
    quantity,
    unitCost,
    totalCost: Number((quantity * unitCost).toFixed(2)),
    category
  };
}

export function buildRoofingEstimate(input: RoofingEstimateInput): EstimateSummary {
  const complexityMultiplier = PITCH_MULTIPLIER[input.pitchMultiplierBand] * STORY_MULTIPLIER[input.stories] * ACCESS_MULTIPLIER[input.accessComplexity];
  const lines: EstimateLine[] = [];

  lines.push(line('MAT-ROOF', 'Roofing material', 'square', input.squares, MATERIAL_COST_PER_SQUARE[input.roofMaterial], 'Materials'));
  lines.push(line('MAT-UNDER', 'Underlayment', 'square', input.squares, UNDERLAYMENT_COST[input.underlaymentType], 'Materials'));
  lines.push(line('LAB-INSTALL', 'Install labor', 'square', input.squares, Number((165 * complexityMultiplier).toFixed(2)), 'Labor'));

  if (input.tearOff) {
    lines.push(line('LAB-TEAR', 'Tear-off and disposal labor', 'square', input.squares, Number((58 * complexityMultiplier).toFixed(2)), 'Labor'));
  }
  if (input.deckingRepairAllowanceSheets > 0) {
    lines.push(line('MAT-DECK', 'Decking repair allowance', 'sheet', input.deckingRepairAllowanceSheets, 92, 'Allowances'));
  }
  if (input.ridgeVentLinearFeet > 0) {
    lines.push(line('MAT-RIDGE', 'Ridge vent', 'lf', input.ridgeVentLinearFeet, 9.5, 'Ventilation'));
  }
  if (input.dripEdgeLinearFeet > 0) {
    lines.push(line('MAT-DRIP', 'Drip edge', 'lf', input.dripEdgeLinearFeet, 4.25, 'Trim'));
  }
  if (input.flashingCount > 0) {
    lines.push(line('MAT-FLASH', 'Standard flashing items', 'ea', input.flashingCount, 38, 'Flashing'));
  }
  if (input.skylightCount > 0) {
    lines.push(line('MAT-SKY', 'Skylight flashing / integration', 'ea', input.skylightCount, 225, 'Flashing'));
  }
  if (input.chimneyFlashing) {
    lines.push(line('MAT-CHIM', 'Chimney flashing allowance', 'ea', 1, 325, 'Flashing'));
  }
  if (input.disposalNeeded) {
    lines.push(line('SITE-DISP', 'Dumpster / disposal', 'job', 1, 650, 'Site'));
  }

  const directCost = Number(lines.reduce((sum, item) => sum + item.totalCost, 0).toFixed(2));
  const overheadAmount = Number((directCost * (DEFAULTS.overheadPercent / 100)).toFixed(2));
  const contingencyAmount = Number((directCost * (DEFAULTS.contingencyPercent / 100)).toFixed(2));
  const loaded = directCost + overheadAmount + contingencyAmount;
  const sellPrice = Number((loaded / (1 - DEFAULTS.targetMarginPercent / 100)).toFixed(2));

  return {
    lines,
    directCost,
    overheadAmount,
    contingencyAmount,
    targetMarginPercent: DEFAULTS.targetMarginPercent,
    sellPrice,
    assumptions: [
      'Pricing assumes standard municipal permitting unless noted otherwise.',
      'Final decking replacement quantities may vary after tear-off.',
      'Estimate assumes normal workday access and no hazardous material remediation.'
    ],
    exclusions: [
      'Structural engineering or framing beyond listed decking allowance.',
      'Interior damage repair or painting.',
      'Permit fees, unless separately listed.'
    ]
  };
}
