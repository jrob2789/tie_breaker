import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { DecisionAnalysis } from '../types/decision';
import { computeStandings } from '../utils/scoring';

interface ComparisonTableViewProps {
  analysis: DecisionAnalysis;
  onUpdateWeight: (criterionId: string, weight: number) => void;
  onUpdateCellScore: (criterionId: string, optionId: string, score: number) => void;
  onAddCriterion: (name: string, description: string, weight: number) => void;
}

export function ComparisonTableView({
  analysis,
  onUpdateWeight,
  onUpdateCellScore,
  onAddCriterion,
}: ComparisonTableViewProps) {
  const [showAddRow, setShowAddRow] = useState(false);
  const [newCritName, setNewCritName] = useState('');
  const [newCritDesc, setNewCritDesc] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(3);

  const standings = computeStandings(analysis);
  const standingMap = new Map(standings.map((s) => [s.option.id, s]));

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;
    onAddCriterion(
      newCritName.trim(),
      newCritDesc.trim() || 'User-defined decision criterion.',
      newCritWeight
    );
    setNewCritName('');
    setNewCritDesc('');
    setNewCritWeight(3);
    setShowAddRow(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Adjust criterion weights (<span className="font-mono text-xs">1×–5×</span>) or override
          cell scores to test which option holds up under your priorities.
        </p>

        <button
          type="button"
          onClick={() => setShowAddRow((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Criterion</span>
        </button>
      </div>

      {showAddRow && (
        <form
          onSubmit={handleAddCriterion}
          className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">Criterion Name</label>
            <input
              type="text"
              value={newCritName}
              onChange={(e) => setNewCritName(e.target.value)}
              placeholder="e.g., Commute & Flexibility"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              autoFocus
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              What it measures
            </label>
            <input
              type="text"
              value={newCritDesc}
              onChange={(e) => setNewCritDesc(e.target.value)}
              placeholder="Optional short description"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Weight</label>
            <select
              value={newCritWeight}
              onChange={(e) => setNewCritWeight(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-800"
            >
              <option value={1}>1× Low</option>
              <option value={2}>2× Moderate</option>
              <option value={3}>3× Standard</option>
              <option value={4}>4× High</option>
              <option value={5}>5× Critical</option>
            </select>
          </div>
          <div className="md:col-span-2 flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowAddRow(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              Add Row
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="py-3.5 px-5 text-xs font-semibold text-slate-700 w-64">
                  Criterion
                </th>
                <th className="py-3.5 px-4 text-xs font-semibold text-slate-700 w-40">
                  Importance Weight
                </th>
                {analysis.options.map((option) => {
                  const st = standingMap.get(option.id);
                  return (
                    <th key={option.id} className="py-3.5 px-5 text-xs font-semibold text-slate-900">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-semibold">{option.name}</span>
                        {st?.isLeader && (
                          <span className="text-[11px] font-medium text-blue-700 whitespace-nowrap">
                            Leading
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {analysis.comparison.criteria.map((crit) => {
                const row = analysis.comparison.rows.find((r) => r.criterionId === crit.id);

                return (
                  <tr key={crit.id} className="hover:bg-slate-50/70 transition-colors align-top">
                    <td className="py-4 px-5">
                      <div className="text-sm font-medium text-slate-900">{crit.name}</div>
                      {crit.description && (
                        <div className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                          {crit.description}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div
                        role="group"
                        aria-label={`Weight for ${crit.name}`}
                        className="inline-flex items-center border border-slate-200 rounded-md overflow-hidden bg-white"
                      >
                        {[1, 2, 3, 4, 5].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => onUpdateWeight(crit.id, w)}
                            className={`w-7 h-7 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                              crit.weight === w
                                ? 'bg-slate-900 text-white font-semibold'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                            title={`Set weight to ${w}×`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400 font-mono tabular-nums">
                        {crit.weight}× multiplier
                      </div>
                    </td>

                    {analysis.options.map((option) => {
                      const cell = row?.cells.find((c) => c.optionId === option.id);
                      const score = cell?.score ?? 5;
                      const summary = cell?.summary ?? '—';

                      const scoreTone =
                        score >= 8
                          ? 'text-emerald-700'
                          : score <= 4
                          ? 'text-rose-700'
                          : 'text-slate-800';

                      return (
                        <td key={option.id} className="py-4 px-5">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className={`font-mono text-sm font-semibold tabular-nums ${scoreTone}`}>
                              {score}
                              <span className="text-slate-400 font-normal text-xs">/10</span>
                            </span>

                            <div className="inline-flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCellScore(crit.id, option.id, Math.max(1, score - 1))
                                }
                                disabled={score <= 1}
                                aria-label={`Decrease ${option.name} score for ${crit.name}`}
                                className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCellScore(crit.id, option.id, Math.min(10, score + 1))
                                }
                                disabled={score >= 10}
                                aria-label={`Increase ${option.name} score for ${crit.name}`}
                                className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-600">{summary}</p>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50">
                <td className="py-4 px-5 text-xs font-semibold text-slate-700" colSpan={2}>
                  Weighted Average Score
                </td>
                {analysis.options.map((option) => {
                  const st = standingMap.get(option.id);
                  if (!st) return <td key={option.id} />;
                  return (
                    <td key={option.id} className="py-4 px-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`font-mono text-base font-semibold tabular-nums ${
                            st.isLeader ? 'text-blue-700' : 'text-slate-800'
                          }`}
                        >
                          {st.weightedAverage.toFixed(2)}
                          <span className="text-xs font-normal text-slate-400"> / 10</span>
                        </span>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          Rank #{st.rank}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
