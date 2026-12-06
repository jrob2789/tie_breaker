export type FrameworkView = 'pros-cons' | 'comparison' | 'swot';

export type ImpactLevel = 'high' | 'medium' | 'low';

export interface DecisionOption {
  id: string;
  name: string;
}

export interface ProConItem {
  id: string;
  text: string;
  detail: string;
  impact: ImpactLevel;
  userAdded?: boolean;
  dismissed?: boolean;
  starred?: boolean;
}

export interface OptionProsCons {
  optionId: string;
  optionName: string;
  summary: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
}

export interface ComparisonCell {
  optionId: string;
  score: number;
  summary: string;
}

export interface ComparisonRow {
  criterionId: string;
  cells: ComparisonCell[];
}

export interface SwotMatrix {
  optionId: string;
  optionName: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface TiebreakerCondition {
  optionName: string;
  condition: string;
}

export interface TiebreakerVerdict {
  headline: string;
  summary: string;
  chooseWhen: TiebreakerCondition[];
  blindSpots: string[];
  nextStep: string;
}

export interface DecisionAnalysis {
  id: string;
  title: string;
  prompt: string;
  context: string;
  options: DecisionOption[];
  prosAndCons: OptionProsCons[];
  comparison: {
    criteria: ComparisonCriterion[];
    rows: ComparisonRow[];
  };
  swot: SwotMatrix[];
  verdict: TiebreakerVerdict;
  createdAt: string;
  updatedAt: string;
  refinements: string[];
}

export interface DecisionTemplate {
  id: string;
  category: string;
  title: string;
  prompt: string;
  context: string;
  options: string[];
  recommendedView: FrameworkView;
}
