import type { DecisionAnalysis, DecisionOption } from '../types/decision';

export interface OptionStanding {
  option: DecisionOption;
  weightedAverage: number;
  totalWeightedPoints: number;
  maxPossiblePoints: number;
  percentage: number;
  rank: number;
  isLeader: boolean;
}

export function computeStandings(analysis: DecisionAnalysis): OptionStanding[] {
  const { options, comparison } = analysis;
  const criteriaMap = new Map(comparison.criteria.map((c) => [c.id, c]));

  const totals = new Map<string, { weighted: number; maxWeightSum: number }>();
  for (const opt of options) {
    totals.set(opt.id, { weighted: 0, maxWeightSum: 0 });
  }

  for (const row of comparison.rows) {
    const crit = criteriaMap.get(row.criterionId);
    if (!crit) continue;
    const weight = Math.max(1, crit.weight);

    for (const cell of row.cells) {
      const entry = totals.get(cell.optionId);
      if (!entry) continue;
      entry.weighted += cell.score * weight;
      entry.maxWeightSum += 10 * weight;
    }
  }

  const rawList = options.map((option) => {
    const entry = totals.get(option.id) ?? { weighted: 0, maxWeightSum: 0 };
    const weightedAverage =
      entry.maxWeightSum > 0 ? (entry.weighted / entry.maxWeightSum) * 10 : 0;
    const percentage =
      entry.maxWeightSum > 0 ? Math.round((entry.weighted / entry.maxWeightSum) * 100) : 0;

    return {
      option,
      weightedAverage,
      totalWeightedPoints: entry.weighted,
      maxPossiblePoints: entry.maxWeightSum,
      percentage,
    };
  });

  const sorted = [...rawList].sort((a, b) => b.weightedAverage - a.weightedAverage);
  const topScore = sorted[0]?.weightedAverage ?? 0;

  return rawList.map((item) => {
    const rank = sorted.findIndex((s) => s.option.id === item.option.id) + 1;
    return {
      ...item,
      rank,
      isLeader: topScore > 0 && Math.abs(item.weightedAverage - topScore) < 0.001,
    };
  });
}
