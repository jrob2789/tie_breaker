import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Compass, Eye } from 'lucide-react';
import type { DecisionAnalysis } from '../types/decision';
import { computeStandings } from '../utils/scoring';

interface DecisionVerdictProps {
  analysis: DecisionAnalysis;
  onJumpToComparison: () => void;
}

export function DecisionVerdict({ analysis, onJumpToComparison }: DecisionVerdictProps) {
  const [expanded, setExpanded] = useState(true);
  const standings = computeStandings(analysis);
  const sortedStandings = [...standings].sort((a, b) => a.rank - b.rank);
  const leader = sortedStandings[0];
  const runnerUp = sortedStandings[1];
  const isCloseCall =
    leader && runnerUp ? Math.abs(leader.weightedAverage - runnerUp.weightedAverage) < 0.45 : false;

  return (
    <section
      aria-label="Tiebreaker Synthesis"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-6 md:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
              <Compass className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Tiebreaker Synthesis</span>
              <span aria-hidden="true">·</span>
              <span>{isCloseCall ? 'Close margin — weights decide' : 'Clear front-runner on current weights'}</span>
            </div>

            <h2 className="font-display text-xl md:text-2xl font-semibold text-slate-900 tracking-tight text-balance">
              {analysis.verdict.headline}
            </h2>
            <p className="mt-2.5 text-sm md:text-[15px] leading-relaxed text-slate-600 max-w-3xl">
              {analysis.verdict.summary}
            </p>
          </div>

          <div className="lg:w-80 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-700">Weighted Standings</span>
              <button
                type="button"
                onClick={onJumpToComparison}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Adjust weights
              </button>
            </div>

            <div className="space-y-3">
              {sortedStandings.map((item) => (
                <div key={item.option.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm mb-1">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                        0{item.rank}
                      </span>
                      <span
                        className={`truncate ${
                          item.isLeader ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'
                        }`}
                      >
                        {item.option.name}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5 shrink-0 font-mono tabular-nums">
                      <span
                        className={`text-sm font-semibold ${
                          item.isLeader ? 'text-blue-700' : 'text-slate-700'
                        }`}
                      >
                        {item.weightedAverage.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-400">/10</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        item.isLeader ? 'bg-blue-600' : 'bg-slate-400'
                      }`}
                      style={{ width: `${Math.max(4, item.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Hide decision rules &amp; blind spots</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Show decision rules &amp; blind spots</span>
              </>
            )}
          </button>

          {analysis.verdict.nextStep && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 truncate max-w-lg">
              <ArrowRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-medium text-slate-700 shrink-0">Next step:</span>
              <span className="truncate">{analysis.verdict.nextStep}</span>
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/60 px-6 py-5 md:px-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-700 mb-3">When Each Option Wins</h3>
            <dl className="space-y-2.5">
              {analysis.verdict.chooseWhen.map((item, idx) => (
                <div key={idx} className="text-sm leading-relaxed">
                  <dt className="font-semibold text-slate-900 inline">{item.optionName}: </dt>
                  <dd className="text-slate-600 inline">{item.condition}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="md:border-l md:border-slate-200 md:pl-6 space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Blind Spots to Verify</span>
              </h3>
              <ul className="space-y-1.5">
                {analysis.verdict.blindSpots.map((spot, idx) => (
                  <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                    <span className="text-slate-400 font-mono text-xs mt-0.5 shrink-0">—</span>
                    <span>{spot}</span>
                  </li>
                ))}
              </ul>
            </div>

            {analysis.verdict.nextStep && (
              <div className="pt-3 border-t border-slate-200">
                <h4 className="text-xs font-semibold text-slate-700 mb-1">48-Hour Validation Step</h4>
                <p className="text-sm text-slate-700">{analysis.verdict.nextStep}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
