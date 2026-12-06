import { useState } from 'react';
import { Check, EyeOff, Minus, Plus, RotateCcw, Star } from 'lucide-react';
import type { ImpactLevel, OptionProsCons, ProConItem } from '../types/decision';

interface ProsConsViewProps {
  items: OptionProsCons[];
  onToggleStar: (optionId: string, kind: 'pros' | 'cons', itemId: string) => void;
  onToggleDismiss: (optionId: string, kind: 'pros' | 'cons', itemId: string) => void;
  onAddItem: (
    optionId: string,
    kind: 'pros' | 'cons',
    text: string,
    detail: string,
    impact: ImpactLevel
  ) => void;
}

type FilterMode = 'all' | 'high' | 'starred';

function impactLabel(impact: ImpactLevel): string {
  if (impact === 'high') return 'High impact';
  if (impact === 'low') return 'Low impact';
  return 'Medium impact';
}

export function ProsConsView({
  items,
  onToggleStar,
  onToggleDismiss,
  onAddItem,
}: ProsConsViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [addingFor, setAddingFor] = useState<{ optionId: string; kind: 'pros' | 'cons' } | null>(
    null
  );
  const [draftText, setDraftText] = useState('');
  const [draftDetail, setDraftDetail] = useState('');
  const [draftImpact, setDraftImpact] = useState<ImpactLevel>('medium');

  const filterList = (list: ProConItem[]) => {
    if (filter === 'high') return list.filter((i) => i.impact === 'high');
    if (filter === 'starred') return list.filter((i) => i.starred);
    return list;
  };

  const handleSubmitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingFor || !draftText.trim()) return;
    onAddItem(
      addingFor.optionId,
      addingFor.kind,
      draftText.trim(),
      draftDetail.trim() || 'Added during personal review.',
      draftImpact
    );
    setDraftText('');
    setDraftDetail('');
    setDraftImpact('medium');
    setAddingFor(null);
  };

  const gridColsClass =
    items.length === 2
      ? 'grid-cols-1 lg:grid-cols-2'
      : items.length >= 3
      ? 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3'
      : 'grid-cols-1';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Star decisive points or dismiss factors that do not apply to your situation.
        </p>

        <div
          role="group"
          aria-label="Filter pros and cons"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'All Points' },
              { id: 'high', label: 'High Impact' },
              { id: 'starred', label: 'Starred' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid ${gridColsClass} gap-5 items-stretch`}>
        {items.map((option) => {
          const visiblePros = filterList(option.pros);
          const visibleCons = filterList(option.cons);
          const activeProCount = option.pros.filter((p) => !p.dismissed).length;
          const activeConCount = option.cons.filter((c) => !c.dismissed).length;

          return (
            <article
              key={option.optionId}
              className="bg-white border border-slate-200 rounded-xl flex flex-col"
            >
              <div className="p-5 border-b border-slate-200">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {option.optionName}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {activeProCount} pro · {activeConCount} con
                  </span>
                </div>
                {option.summary && (
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{option.summary}</p>
                )}
              </div>

              <div className="p-5 space-y-6 flex-1">
                {/* Pros Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>Advantages (Pros)</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingFor(
                          addingFor?.optionId === option.optionId && addingFor.kind === 'pros'
                            ? null
                            : { optionId: option.optionId, kind: 'pros' }
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add pro</span>
                    </button>
                  </div>

                  {addingFor?.optionId === option.optionId && addingFor.kind === 'pros' && (
                    <form
                      onSubmit={handleSubmitDraft}
                      className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
                    >
                      <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder="Advantage headline..."
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        autoFocus
                      />
                      <input
                        type="text"
                        value={draftDetail}
                        onChange={(e) => setDraftDetail(e.target.value)}
                        placeholder="Brief explanation (optional)..."
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={draftImpact}
                          onChange={(e) => setDraftImpact(e.target.value as ImpactLevel)}
                          aria-label="Impact level"
                          className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-700"
                        >
                          <option value="high">High impact</option>
                          <option value="medium">Medium impact</option>
                          <option value="low">Low impact</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAddingFor(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {visiblePros.length === 0 ? (
                    <p className="text-xs text-slate-400 py-2">
                      No advantages match the current filter.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {visiblePros.map((item) => (
                        <li
                          key={item.id}
                          className={`py-3 first:pt-0 last:pb-0 transition-opacity ${
                            item.dismissed ? 'opacity-45' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-medium text-slate-900 ${
                                  item.dismissed ? 'line-through' : ''
                                }`}
                              >
                                {item.text}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                {item.detail}
                              </p>
                              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                                <span
                                  className={
                                    item.impact === 'high'
                                      ? 'font-semibold text-emerald-700'
                                      : 'text-slate-500'
                                  }
                                >
                                  {impactLabel(item.impact)}
                                </span>
                                {item.userAdded && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>Added by you</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleStar(option.optionId, 'pros', item.id)}
                                title={item.starred ? 'Remove star' : 'Mark as decisive'}
                                aria-label={item.starred ? 'Remove star' : 'Mark as decisive'}
                                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                  item.starred
                                    ? 'text-amber-600 bg-amber-50'
                                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <Star
                                  className="w-3.5 h-3.5"
                                  fill={item.starred ? 'currentColor' : 'none'}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleDismiss(option.optionId, 'pros', item.id)}
                                title={item.dismissed ? 'Restore point' : 'Dismiss point'}
                                aria-label={item.dismissed ? 'Restore point' : 'Dismiss point'}
                                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                {item.dismissed ? (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Cons Section */}
                <div className="pt-5 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                      <Minus className="w-3.5 h-3.5" />
                      <span>Drawbacks (Cons)</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingFor(
                          addingFor?.optionId === option.optionId && addingFor.kind === 'cons'
                            ? null
                            : { optionId: option.optionId, kind: 'cons' }
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add con</span>
                    </button>
                  </div>

                  {addingFor?.optionId === option.optionId && addingFor.kind === 'cons' && (
                    <form
                      onSubmit={handleSubmitDraft}
                      className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
                    >
                      <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        placeholder="Drawback or risk headline..."
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        autoFocus
                      />
                      <input
                        type="text"
                        value={draftDetail}
                        onChange={(e) => setDraftDetail(e.target.value)}
                        placeholder="Brief explanation (optional)..."
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={draftImpact}
                          onChange={(e) => setDraftImpact(e.target.value as ImpactLevel)}
                          aria-label="Impact level"
                          className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-700"
                        >
                          <option value="high">High impact</option>
                          <option value="medium">Medium impact</option>
                          <option value="low">Low impact</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAddingFor(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {visibleCons.length === 0 ? (
                    <p className="text-xs text-slate-400 py-2">
                      No drawbacks match the current filter.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {visibleCons.map((item) => (
                        <li
                          key={item.id}
                          className={`py-3 first:pt-0 last:pb-0 transition-opacity ${
                            item.dismissed ? 'opacity-45' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-medium text-slate-900 ${
                                  item.dismissed ? 'line-through' : ''
                                }`}
                              >
                                {item.text}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                {item.detail}
                              </p>
                              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                                <span
                                  className={
                                    item.impact === 'high'
                                      ? 'font-semibold text-rose-700'
                                      : 'text-slate-500'
                                  }
                                >
                                  {impactLabel(item.impact)}
                                </span>
                                {item.userAdded && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>Added by you</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleStar(option.optionId, 'cons', item.id)}
                                title={item.starred ? 'Remove star' : 'Mark as decisive'}
                                aria-label={item.starred ? 'Remove star' : 'Mark as decisive'}
                                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                  item.starred
                                    ? 'text-amber-600 bg-amber-50'
                                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <Star
                                  className="w-3.5 h-3.5"
                                  fill={item.starred ? 'currentColor' : 'none'}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleDismiss(option.optionId, 'cons', item.id)}
                                title={item.dismissed ? 'Restore point' : 'Dismiss point'}
                                aria-label={item.dismissed ? 'Restore point' : 'Dismiss point'}
                                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                {item.dismissed ? (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
