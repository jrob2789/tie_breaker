import { useState } from 'react';
import { AlertCircle, ArrowUpRight, Plus, ShieldAlert, TrendingUp } from 'lucide-react';
import type { SwotMatrix } from '../types/decision';

interface SwotMatrixViewProps {
  matrices: SwotMatrix[];
  onAddSwotItem: (
    optionId: string,
    quadrant: 'strengths' | 'weaknesses' | 'opportunities' | 'threats',
    text: string
  ) => void;
}

type QuadrantKey = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

const QUADRANT_META: Array<{
  key: QuadrantKey;
  title: string;
  axis: string;
  toneClass: string;
  icon: typeof TrendingUp;
}> = [
  {
    key: 'strengths',
    title: 'Strengths',
    axis: 'Internal · Positive',
    toneClass: 'text-emerald-700',
    icon: TrendingUp,
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    axis: 'Internal · Negative',
    toneClass: 'text-rose-700',
    icon: AlertCircle,
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    axis: 'External · Upside',
    toneClass: 'text-blue-700',
    icon: ArrowUpRight,
  },
  {
    key: 'threats',
    title: 'Threats',
    axis: 'External · Risk',
    toneClass: 'text-amber-700',
    icon: ShieldAlert,
  },
];

export function SwotMatrixView({ matrices, onAddSwotItem }: SwotMatrixViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    matrices[0]?.optionId ?? 'all'
  );
  const [draftCell, setDraftCell] = useState<{ optionId: string; quadrant: QuadrantKey } | null>(
    null
  );
  const [draftValue, setDraftValue] = useState('');

  const visibleMatrices =
    selectedOptionId === 'all'
      ? matrices
      : matrices.filter((m) => m.optionId === selectedOptionId);

  const displayed = visibleMatrices.length > 0 ? visibleMatrices : matrices.slice(0, 1);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCell || !draftValue.trim()) return;
    onAddSwotItem(draftCell.optionId, draftCell.quadrant, draftValue.trim());
    setDraftValue('');
    setDraftCell(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Examine internal capabilities alongside external upside and risks for each option.
        </p>

        <div
          role="group"
          aria-label="Select option for SWOT matrix"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {matrices.map((m) => (
            <button
              key={m.optionId}
              type="button"
              onClick={() => setSelectedOptionId(m.optionId)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedOptionId === m.optionId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.optionName}
            </button>
          ))}
          {matrices.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedOptionId('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedOptionId === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Compare All
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {displayed.map((matrix) => (
          <section
            key={matrix.optionId}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {matrix.optionName}
              </h3>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {matrix.strengths.length +
                  matrix.weaknesses.length +
                  matrix.opportunities.length +
                  matrix.threats.length}{' '}
                factors mapped
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 border-collapse">
              {QUADRANT_META.map((quad, idx) => {
                const Icon = quad.icon;
                const items = matrix[quad.key];
                const borderClasses = [
                  idx % 2 === 0 ? 'md:border-r md:border-slate-200' : '',
                  idx >= 2 ? 'md:border-t md:border-slate-200' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                const isAdding =
                  draftCell?.optionId === matrix.optionId && draftCell.quadrant === quad.key;

                return (
                  <div key={quad.key} className={`p-5 md:p-6 ${borderClasses}`}>
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <div>
                        <div className={`flex items-center gap-1.5 text-sm font-semibold ${quad.toneClass}`}>
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{quad.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{quad.axis}</div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setDraftCell(
                            isAdding ? null : { optionId: matrix.optionId, quadrant: quad.key }
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    {isAdding && (
                      <form onSubmit={handleAddSubmit} className="mb-3 flex items-center gap-2">
                        <input
                          type="text"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          placeholder={`Add ${quad.title.toLowerCase()} note...`}
                          className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer shrink-0"
                        >
                          Save
                        </button>
                      </form>
                    )}

                    <ul className="space-y-2.5">
                      {items.map((point, pointIdx) => (
                        <li key={pointIdx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
                          <span className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums shrink-0">
                            0{pointIdx + 1}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
