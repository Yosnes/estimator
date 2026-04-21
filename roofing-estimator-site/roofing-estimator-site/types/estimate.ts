export type RoofingJobType = 'replacement' | 'repair' | 'inspection' | 'other';

export interface RoofingEstimateInput {
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  projectAddress: string;
  projectName: string;
  jobType: RoofingJobType;
  roofMaterial: 'architectural_asphalt' | 'premium_asphalt' | 'metal' | 'tile' | 'tpo' | 'modified_bitumen';
  squares: number;
  pitchMultiplierBand: 'low' | 'medium' | 'steep' | 'very_steep';
  stories: 1 | 2 | 3;
  tearOff: boolean;
  deckingRepairAllowanceSheets: number;
  underlaymentType: 'synthetic' | 'felt_15' | 'felt_30' | 'ice_water';
  ridgeVentLinearFeet: number;
  dripEdgeLinearFeet: number;
  flashingCount: number;
  skylightCount: number;
  chimneyFlashing: boolean;
  disposalNeeded: boolean;
  accessComplexity: 'easy' | 'standard' | 'difficult';
  freeNotes: string;
}

export interface EstimateLine {
  code: string;
  description: string;
  unit: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  category: string;
}

export interface EstimateSummary {
  lines: EstimateLine[];
  directCost: number;
  overheadAmount: number;
  contingencyAmount: number;
  targetMarginPercent: number;
  sellPrice: number;
  assumptions: string[];
  exclusions: string[];
}
